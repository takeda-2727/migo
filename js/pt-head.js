/* =========================================================
   Page-transition bootstrap — loaded synchronously in <head>
   so the incoming page can paint the same curtain the
   outgoing page closed on (no flash between documents).
   ========================================================= */
(function () {
  var T = (window.PT_THEMES = {
    index: {
      colors: ["#d8432c", "#0d6a85", "#15120f"], ink: "#f8f1e1",
      kicker: "TWO PLACES · ONE GROOVE", title: "MIGO", skull: "daikanyama", script: true,
    },
    daikanyama: {
      colors: ["#ff8c00", "#e4007c", "#1d1030"], ink: "#f5ead6",
      kicker: "SIDE A — TACOS", title: "DAIKANYAMA", skull: "daikanyama",
    },
    enoshima: {
      colors: ["#e9b840", "#3a3733", "#1f1e1c"], ink: "#e6cfa0",
      kicker: "SIDE B — BEACH", title: "ENOSHIMA", skull: "enoshima",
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
  var skullSrc = function (k) { return "assets/img/pt-skull-" + k + ".webp"; };
  // paint the skull iris + label for a destination key
  // (.pt__iris = a field in the destination's dark colour with a skull-shaped hole;
  //  .pt__skull = the sugar skull that sits exactly over that hole when it is closed)
  window.ptPaint = function (key) {
    var th = T[key], el = document.querySelector(".pt");
    if (!th || !el) return;
    var src = skullSrc(th.skull);
    el.style.color = th.colors[2];
    // absolute URL: a relative one inside a custom property would resolve against css/style.css
    el.style.setProperty("--pt-skull", 'url("' + new URL(src, document.baseURI).href + '")');
    var hole = el.querySelector(".pt__hole"), holeSrc = "assets/img/pt-hole-" + key + ".webp";
    if (hole && hole.getAttribute("src") !== holeSrc) hole.setAttribute("src", holeSrc); // the field + hole, in this destination's colour
    var sk = el.querySelector(".pt__skull");
    if (sk && sk.getAttribute("src") !== src) sk.setAttribute("src", src);
    el.querySelector(".pt__label").style.color = th.ink;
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
          document.fonts.load('1em "Metamorphous"', th.title),
          document.fonts.load('12px "Zen Antique"', th.kicker),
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
