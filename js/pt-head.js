/* =========================================================
   Page-transition bootstrap — loaded synchronously in <head>
   so the incoming page can paint the same curtain the
   outgoing page closed on (no flash between documents).
   ========================================================= */
(function () {
  var T = (window.PT_THEMES = {
    index: {
      colors: ["#d8432c", "#0d6a85", "#15120f"], ink: "#f8f1e1",
      kicker: "TWO PLACES · ONE GROOVE", title: "MIGO", shape: "bulge", script: true,
    },
    daikanyama: {
      colors: ["#ff8c00", "#e4007c", "#1d1030"], ink: "#f5ead6",
      kicker: "SIDE A — TACOS", title: "DAIKANYAMA", shape: "zigzag",
    },
    enoshima: {
      colors: ["#e9b840", "#3a3733", "#1f1e1c"], ink: "#e6cfa0",
      kicker: "SIDE B — BEACH", title: "ENOSHIMA", shape: "wave",
    },
  });
  var d = document.documentElement, st = null;
  // safety net: never leave the page hidden (style.css hides it until common.js adds .is-shown)
  setTimeout(function () { d.classList.add("is-shown"); }, 4000);
  try {
    if (sessionStorage.getItem("migo-visited") === "1") d.classList.add("is-visited"); // loader only on the first visit
    st = JSON.parse(sessionStorage.getItem("migo-pt") || "null");
    sessionStorage.removeItem("migo-pt");
  } catch (e) {}
  if (st && Date.now() - st.t < 8000 && T[st.to]) {
    d.classList.add("pt-enter");
    window.PT_ENTER = st.to;
  }
  var SHAPES = {
    bulge: function (x) { return Math.sin(Math.PI * x); },
    wave: function (x) { return 0.5 + 0.32 * Math.sin(x * Math.PI * 4.4) + 0.18 * Math.sin(x * Math.PI * 9.4); },
    zigzag: function (x) { var f = (x * 16) % 1; return 0.35 + 0.65 * (1 - Math.abs(f * 2 - 1)); },
  };
  function edgeSVGs(shape) {
    var fn = SHAPES[shape] || SHAPES.bulge, N = shape === "zigzag" ? 64 : 48, top = "M0 10", bot = "M0 0";
    for (var i = 0; i <= N; i++) {
      var x = i / N, y = (10 * fn(x)).toFixed(2), px = (x * 100).toFixed(2);
      top += "L" + px + " " + (10 - y).toFixed(2);
      bot += "L" + px + " " + y;
    }
    var svg = function (cls, d) {
      return '<svg class="pt__edge ' + cls + '" viewBox="0 0 100 10" preserveAspectRatio="none"><path d="' + d + '"/></svg>';
    };
    return svg("pt__edge--top", top + "L100 10Z") + svg("pt__edge--bot", bot + "L100 0Z");
  }
  // paint curtain colours + label for a destination key
  window.ptPaint = function (key) {
    var th = T[key], el = document.querySelector(".pt");
    if (!th || !el) return;
    // each layer = solid block + a shaped edge above (shown while rising)
    // and below (shown while pulling away); drawn once, then only translated
    var ls = el.querySelectorAll(".pt__layer"), edges = edgeSVGs(th.shape);
    for (var i = 0; i < ls.length; i++) {
      ls[i].style.color = th.colors[i];
      if (ls[i].getAttribute("data-shape") !== th.shape) {
        ls[i].innerHTML = edges;
        ls[i].setAttribute("data-shape", th.shape);
      }
    }
    el.style.color = th.ink;
    el.querySelector(".pt__kicker").textContent = th.kicker;
    var t = el.querySelector(".pt__title");
    // same per-char markup common.js splitChars() makes on leave, so the title
    // sits at the exact same spot on both sides of the page handoff
    // (--i drives the CSS stagger of the arriving page's exit animation)
    var n = 0;
    t.innerHTML = th.title.split(" ").map(function (w) {
      return '<span class="word" aria-hidden="true">' + w.split("").map(function (c) {
        return '<span class="char"><span class="char-inner" style="--i:' + n++ + '">' + c + "</span></span>";
      }).join("") + "</span>";
    }).join(" ");
    t.setAttribute("aria-label", th.title);
    t.className = "pt__title" + (th.script ? " is-script" : "");
    if (key !== window.PT_ENTER || !d.classList.contains("pt-enter")) return;
    // arriving page: keep the label hidden until the web fonts are applied,
    // to avoid a fallback-font flash (common.js lifts it out with .pt-out)
    var show = function () { d.classList.remove("pt-fonts"); };
    if (!document.fonts) show();
    else {
      d.classList.add("pt-fonts");
      Promise.race([
        Promise.all([
          document.fonts.load('1em "' + (th.script ? "Shrikhand" : "Anton") + '"', th.title),
          document.fonts.load('12px "DM Mono"', th.kicker),
        ]),
        new Promise(function (r) { setTimeout(r, 1200); }),
      ]).then(show, show);
    }
  };
  window.ptKeyFromHref = function (href) {
    var m = /([a-z0-9_-]+)\.html(?:[?#].*)?$/i.exec(href);
    var k = m ? m[1].toLowerCase() : "index";
    return T[k] ? k : "index";
  };
})();
