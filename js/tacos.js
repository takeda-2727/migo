/* =========================================================
   MIGO Daikanyama — page script
   ========================================================= */
(() => {
  const { reduce } = window.MIGO;
  // Día de Muertos: cempasúchil, candle gold, rosa mexicano, mourning purple, turquoise, bone
  const PAL = ["#ff8c00", "#ffc93c", "#e4007c", "#ff6a00", "#5c2d91", "#f5ead6"];
  const isMobile = () => innerWidth <= 768;

  /* ---------- papel picado (cut-paper flags) ---------- */
  function papelPath(w, h, seed) {
    // outer: rect with zig-zag bottom; holes via even-odd
    let d = `M0 0H${w}V${h - 10}`;
    const teeth = 8;
    for (let i = teeth; i >= 0; i--) d += `L${(w / teeth) * i} ${i % 2 ? h : h - 10}`;
    d += "Z";
    const hole = (cx, cy, r, type) => {
      if (type === 0) return `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;
      if (type === 3) {
        // calavera: skull silhouette cut out; eyes + nose inside it flip back to paper (even-odd)
        const k = r / 10;
        return `M${cx - 10 * k} ${cy + 2 * k}A${10 * k} ${10 * k} 0 1 1 ${cx + 10 * k} ${cy + 2 * k}V${cy + 7 * k}H${cx + 6 * k}V${cy + 12 * k}H${cx - 6 * k}V${cy + 7 * k}H${cx - 10 * k}Z` +
          `M${cx - 7 * k} ${cy + 1 * k}a${3 * k} ${3 * k} 0 1 0 ${6 * k} 0a${3 * k} ${3 * k} 0 1 0 ${-6 * k} 0Z` +
          `M${cx + 1 * k} ${cy + 1 * k}a${3 * k} ${3 * k} 0 1 0 ${6 * k} 0a${3 * k} ${3 * k} 0 1 0 ${-6 * k} 0Z` +
          `M${cx} ${cy + 4.5 * k}L${cx + 1.6 * k} ${cy + 7 * k}H${cx - 1.6 * k}Z`;
      }
      if (type === 1) return `M${cx} ${cy - r}L${cx + r} ${cy}L${cx} ${cy + r}L${cx - r} ${cy}Z`;
      // petal / flower-ish: 4 small diamonds
      const s = r * 0.55;
      return [[0, -1], [1, 0], [0, 1], [-1, 0]].map(([a, b]) => `M${cx + a * s} ${cy + b * s - s * 0.6}L${cx + a * s + s * 0.6} ${cy + b * s}L${cx + a * s} ${cy + b * s + s * 0.6}L${cx + a * s - s * 0.6} ${cy + b * s}Z`).join("");
    };
    // central motif
    if (seed % 2 === 0) d += hole(w / 2, h * 0.42, w * 0.26, 3); // every other flag: a calavera
    else { d += hole(w / 2, h * 0.42, w * 0.2, seed % 3); d += hole(w / 2, h * 0.42, w * 0.07, (seed + 1) % 2); }
    // border dots + corner diamonds
    for (let i = 0; i < 5; i++) d += hole(w * (0.14 + i * 0.18), h * 0.1, 2.4, 0);
    d += hole(w * 0.18, h * 0.72, 5, 1) + hole(w * 0.82, h * 0.72, 5, 1);
    d += hole(w * 0.18, h * 0.3, 4, 2) + hole(w * 0.82, h * 0.3, 4, 2);
    for (let i = 0; i < 4; i++) d += hole(w * (0.26 + i * 0.16), h * 0.8, 3, (i + seed) % 2);
    return d;
  }
  // Enoshima: the cut-outs are sea motifs (fish skeleton, waves, shell, starfish, anchor), drawn black into a mask so they cut the paper
  const ENO = document.body.classList.contains("page-eno");
  const SEA_MOTIF = {
    fish: '<g fill="none" stroke="#000" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M14 42h38"/><path d="M22 34v16M29 32v20M36 31v22M43 32v20"/><path d="M52 42c4-9 10-11 16-11 0 7-2 11-6 11 4 0 6 4 6 11-6 0-12-2-16-11z"/><path d="M14 42L6 34v16z"/></g><circle cx="61" cy="38" r="2.4" fill="#000"/>',
    wave: '<g fill="none" stroke="#000" stroke-width="4" stroke-linecap="round"><path d="M10 34q7.5-9 15 0t15 0 15 0 15 0"/><path d="M10 46q7.5-9 15 0t15 0 15 0 15 0"/></g><circle cx="40" cy="60" r="4" fill="#000"/>',
    shell: '<path d="M40 58c-13 0-21-10-21-21 0 0 8-14 21-14s21 14 21 14c0 11-8 21-21 21z" fill="#000"/><g stroke="#fff" stroke-width="2.4" fill="none"><path d="M40 57V26M31 55l-5-25M49 55l5-25"/></g>',
    star: '<path d="M40 20l5.5 12.5 13.5 1.2-10.2 9 3.1 13.3L40 49l-11.9 7 3.1-13.3-10.2-9 13.5-1.2z" fill="#000"/><circle cx="40" cy="39" r="3" fill="#fff"/>',
    anchor: '<g fill="none" stroke="#000" stroke-width="4" stroke-linecap="round"><circle cx="40" cy="22" r="5"/><path d="M40 27v32M30 34h20M24 48q3 13 16 13t16-13"/></g>',
  };
  const SEA_ORDER = ["fish", "wave", "shell", "star", "fish", "anchor"];
  const SEA_DOTS = [0, 1, 2, 3, 4].map((i) => `<circle cx="${11 + i * 14.5}" cy="9.6" r="2.4"/>`).join("") + [0, 1, 2, 3].map((i) => `<circle cx="${21 + i * 13}" cy="76" r="2.6"/>`).join("");
  const seaFlag = (c, i, id) => {
    let out = "M0 0H80V86"; for (let t = 8; t >= 0; t--) out += `L${10 * t} ${t % 2 ? 96 : 86}`; out += "Z";
    return `<svg viewBox="0 0 80 96"><defs><mask id="${id}"><path d="${out}" fill="#fff"/>${SEA_MOTIF[SEA_ORDER[i % 6]]}${SEA_DOTS}</mask></defs><path d="${out}" fill="${c}" mask="url(#${id})"/></svg>`;
  };
  document.querySelectorAll(".papel").forEach((p, pi) => {
    const flags = p.querySelector(".papel__flags");
    const n = isMobile() ? 6 : 11;
    let html = "";
    for (let i = 0; i < n; i++) {
      const c = ["#e4007c", "#ff8c00", "#14b1a4", "#ffc93c", "#5c2d91", "#f5ead6"][i % 6];
      const sag = Math.sin((i / (n - 1)) * Math.PI) * 18; // string sags in the middle
      html += `<div class="papel__flag" style="--d:${(3 + (i % 4) * 0.45).toFixed(2)}s;--delay:${(-i * 0.37).toFixed(2)}s;--y:${sag.toFixed(1)}px">
        ${ENO ? seaFlag(c, i, `sea${pi}-${i}`) : `<svg viewBox="0 0 80 96"><path fill="${c}" fill-rule="evenodd" d="${papelPath(80, 96, i)}"/></svg>`}</div>`;
    }
    flags.innerHTML = html;
    // the string (follows the sag)
    p.querySelector(".papel__string").innerHTML =
      `<svg viewBox="0 0 100 10" preserveAspectRatio="none" width="100%" height="40"><path d="M0 1 Q50 ${isMobile() ? 6 : 9} 100 1" fill="none" stroke="currentColor" stroke-width=".25" vector-effect="non-scaling-stroke"/></svg>`;
  });

  /* ---------- skeleton puppets hanging from the papel string (bone, rosa, marigold) ---------- */
  const skeleton = (c) => `<svg viewBox="0 0 50 104" fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round" aria-hidden="true">
    <path d="M25 26v34M17 60h16"/><path d="M16 32h18M15 37h20M16 42h18M18 47h14" stroke-width="2.2"/>
    <g class="skp-al"><path d="M17 31l-8 14l-2 14"/></g><g class="skp-ar"><path d="M33 31l8 14l2 14"/></g>
    <g class="skp-ll"><path d="M20 60l-3 20l1 20M18 100h-5"/></g><g class="skp-lr"><path d="M30 60l3 20l-1 20M32 100h5"/></g>
    <svg x="11" y="0" width="28" height="32" viewBox="0 0 40 46" stroke="none"><path fill="${c}" fill-rule="evenodd" d="M20 2C9 2 3 9.5 3 18c0 5.5 2.6 9.6 6 12v6c0 2 1.5 3.5 3.5 3.5h15c2 0 3.5-1.5 3.5-3.5v-6c3.4-2.4 6-6.5 6-12C37 9.5 31 2 20 2ZM8.5 19a5 5 0 1 0 10 0a5 5 0 1 0-10 0ZM21.5 19a5 5 0 1 0 10 0a5 5 0 1 0-10 0ZM20 25.5l-2.6 4.3h5.2Z"/><path d="M15 33.5v6M20 33.5v6M25 33.5v6M11.5 33.5h17" stroke="#1d1030" stroke-width="1.4" stroke-linecap="round"/><circle cx="13.5" cy="19" r="1.6" fill="${c}"/><circle cx="26.5" cy="19" r="1.6" fill="${c}"/></svg></svg>`;
  const BEACH_GEAR = [
    '<ellipse cx="25" cy="60" rx="15" ry="6" fill="none" stroke="#fff8ec" stroke-width="5"/><ellipse cx="25" cy="60" rx="15" ry="6" fill="none" stroke="#ff4d6d" stroke-width="5" stroke-dasharray="9 9"/><ellipse cx="25" cy="60" rx="17.6" ry="8.6" fill="none" stroke="#1d1030" stroke-width=".9"/>',
    '<rect x="13" y="9" width="24" height="10" rx="5" fill="rgba(124,199,232,.75)" stroke="#1d1030" stroke-width="1.4"/><path d="M37 13h3V-2" fill="none" stroke="#ff9f1c" stroke-width="3" stroke-linecap="round"/>',
    '<g transform="rotate(-12 44 60)"><ellipse cx="46" cy="62" rx="5.5" ry="30" fill="#ffd166" stroke="#1d1030" stroke-width="1.4"/><path d="M46 34v56" stroke="#ff4d6d" stroke-width="2"/></g>',
  ];
  document.querySelectorAll(".t-hero .papel").forEach((p) => {
    // colour, extra thread beyond the flag height (px); the third is marigold on the turquoise phone ground, turquoise on the marigold PC one
    const PUPS = [["#f5ead6", -14], ["#e4007c", 12], [isMobile() ? "#ffc93c" : "#14b1a4", 0]];
    const els = PUPS.map(([c], i) => {
      const e = document.createElement("div");
      e.className = "papel__pup";
      e.style.cssText = `--d:${(2.9 + i * 0.45).toFixed(2)}s;--delay:${(-i * 0.9).toFixed(2)}s`;
      e.innerHTML = `<i></i>${skeleton(c)}`;
      if (ENO) e.querySelector("svg").insertAdjacentHTML("beforeend", BEACH_GEAR[i]); // Enoshima: swim ring, snorkel, surfboard
      p.append(e);
      return e;
    });
    const place = () => {
      const flags = [...p.querySelectorAll(".papel__flag")], W = p.clientWidth, peak = isMobile() ? 6 : 9;
      if (flags.length < 2) return;
      const cx = (f) => f.parentNode.offsetLeft + f.offsetLeft + f.offsetWidth / 2;
      const gaps = flags.slice(1).map((f, i) => (cx(flags[i]) + cx(f)) / 2);
      const pick = [0, Math.floor((gaps.length - 1) / 2), gaps.length - 1].map((g) => gaps[g]);
      els.forEach((e, i) => {
        const x = pick[i], t = (x + 0.02 * W) / (1.04 * W);
        const y = (40 / 10) * (1 + 2 * (peak - 1) * t * (1 - t)); // on the string curve (svg 0..10 drawn 40px tall)
        e.style.setProperty("--x", (x - e.offsetWidth / 2).toFixed(1) + "px");
        e.style.setProperty("--y", (y - 1).toFixed(1) + "px");
        e.firstChild.style.height = Math.max(24, flags[0].offsetHeight + PUPS[i][1]) + "px"; // hang clear of the flags
      });
    };
    place();
    addEventListener("resize", place);
  });

  /* ---------- hero intro: flags drop in (no scroll effect on the hero) ---------- */
  window.MIGO.onReady(() => {
    if (reduce) return;
    gsap.from(".papel__flag", { yPercent: -120, rotate: () => gsap.utils.random(-30, 30), duration: 1.6, ease: "elastic.out(1, .5)", stagger: { each: 0.05, from: "center" } });
  });

  /* ---------- horizontal menu (pinned on desktop) ---------- */
  const mm = gsap.matchMedia();
  mm.add("(min-width: 769px)", () => {
    const section = document.querySelector(".t-menu");
    if (!section) return;
    const track = document.querySelector(".t-menu__track");
    const bar = document.querySelector(".t-menu__bar span");
    const dist = () => Math.max(0, track.scrollWidth - innerWidth);
    const tween = gsap.to(track, {
      x: () => -dist(), ease: "none",
      scrollTrigger: {
        trigger: section, start: "top top", end: () => "+=" + dist(), pin: true, scrub: 1,
        invalidateOnRefresh: true, anticipatePin: 1,
        onUpdate: (s) => gsap.set(bar, { scaleX: s.progress }),
      },
    });
    const cards = [...track.querySelectorAll(".mcard")];
    cards.forEach((card, i) => {
      const r = i % 2 ? 7 : -7;
      gsap.fromTo(card, { rotate: r, yPercent: 14 }, {
        rotate: r * 0.25, yPercent: 0, ease: "none",
        scrollTrigger: { trigger: card, containerAnimation: tween, start: "left right", end: "center 60%", scrub: true },
      });
      // hover pushes neighbours apart (blue-yard menuCard hover)
      card.addEventListener("pointerenter", () => {
        cards.forEach((c, j) => { if (j !== i) gsap.to(c, { xPercent: j < i ? -9 : 9, duration: 1.1, ease: "expo.out" }); });
        gsap.to(card, { scale: 1.04, duration: 1.1, ease: "expo.out" });
      });
      card.addEventListener("pointerleave", () => gsap.to(cards, { xPercent: 0, scale: 1, duration: 1.1, ease: "expo.out" }));
    });
    return () => gsap.set(cards, { clearProps: "all" });
  });


  /* =========================================================
     Phones: hero ground drawn in WebGL — the same marigold → sub-colour gradient,
     paper grain and rays as the CSS background, with light pulses running out
     along the rays from behind the skeleton. The CSS background stays underneath
     as the fallback (no WebGL / not a phone).
     ========================================================= */
  (() => {
    const bg = document.querySelector(".page-tacos .t-hero__bg");
    if (!bg) return;
    const cv = document.createElement("canvas");
    cv.className = "t-hero__gl";
    cv.setAttribute("aria-hidden", "true");
    const gl = cv.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) return;
    const css = getComputedStyle(bg); // the hero colours are defined on the page, not on :root
    const rgb = (v) => {
      const h = css.getPropertyValue(v).trim().replace("#", "");
      return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
    };
    const FRAG = `
      precision mediump float;
      uniform vec2 R; uniform float T; uniform float D; uniform vec3 MAIN; uniform vec3 SUB;
      const vec3 INK = vec3(.11, .06, .19);
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main() {
        float y = 1. - gl_FragCoord.y / R.y;
        vec3 c = mix(MAIN, SUB, smoothstep(.10, .95, y));
        vec2 p = gl_FragCoord.xy - vec2(.72 * R.x, .78 * R.y);           // rays start behind the skeleton (72% across, 22% down)
        float f = fract(atan(p.y, p.x) / 6.28318 * 30.);                 // 30 rays
        float ray = smoothstep(0., .06, f) * (1. - smoothstep(.44, .5, f));
        float pulse = .45 + .55 * pow(.5 + .5 * sin(length(p) / R.y * 14. - T * 2.2), 3.);
        c = mix(c, vec3(1.), ray * .26 * pulse);
        c = mix(c, INK, hash(floor(gl_FragCoord.xy / D)) * .22);          // paper grain
        gl_FragColor = vec4(c, 1.);
      }`;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, "attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }"));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = (n) => gl.getUniformLocation(pr, n);
    gl.uniform3fv(u("MAIN"), rgb("--hero-main"));
    gl.uniform3fv(u("SUB"), rgb("--hero-sub"));
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    gl.uniform1f(u("D"), dpr);
    bg.prepend(cv);
    document.documentElement.classList.add("hero-gl");

    // 01 carries the hero's grain on below the seam: draw the very same grain once with this context,
    // read it back and hand it to the page (01 and 02 use it) as a repeating background (--hero-grain, css/style.css)
    const table = document.querySelector(".page-tacos .pr-table");
    let grainDone = false;
    const grainTile = () => {
      if (grainDone || !table) return;
      grainDone = true;
      const GF = `precision mediump float; uniform float D;
        float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        void main() { gl_FragColor = vec4(hash(floor(gl_FragCoord.xy / D)) * .22, 0., 0., 1.); }`;
      const gp = gl.createProgram();
      gl.attachShader(gp, sh(gl.VERTEX_SHADER, "attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }"));
      gl.attachShader(gp, sh(gl.FRAGMENT_SHADER, GF));
      gl.bindAttribLocation(gp, loc, "p");
      gl.linkProgram(gp);
      if (!gl.getProgramParameter(gp, gl.LINK_STATUS)) return;
      const W = Math.round(bg.clientWidth * dpr), H = Math.round(bg.clientHeight * dpr), h = Math.min(H, 512);
      cv.width = W; cv.height = H; gl.viewport(0, 0, W, H);
      gl.useProgram(gp);
      gl.uniform1f(gl.getUniformLocation(gp, "D"), dpr);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      const px = new Uint8Array(W * h * 4);
      gl.readPixels(0, 0, W, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
      gl.useProgram(pr);
      const c2 = document.createElement("canvas");
      c2.width = W; c2.height = h;
      const g2 = c2.getContext("2d"), img = g2.createImageData(W, h);
      for (let i = 0; i < px.length; i += 4) { // ink (#1d1030-ish INK of the shader) at the grain's strength
        img.data[i] = 28; img.data[i + 1] = 15; img.data[i + 2] = 48; img.data[i + 3] = px[i];
      }
      g2.putImageData(img, 0, 0);
      c2.toBlob((b) => {
        if (!b) return;
        document.body.style.setProperty("--hero-grain", `url(${URL.createObjectURL(b)})`);
        document.body.style.setProperty("--hero-grain-size", `${W / dpr}px ${h / dpr}px`);
      });
    };

    const t0 = performance.now();
    let raf = 0, inView = true;
    const draw = () => {
      const W = Math.round(bg.clientWidth * dpr), H = Math.round(bg.clientHeight * dpr);
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; gl.viewport(0, 0, W, H); }
      gl.uniform2f(u("R"), W, H);
      gl.uniform1f(u("T"), reduce ? 0 : (performance.now() - t0) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = () => { draw(); raf = requestAnimationFrame(loop); };
    const mq = matchMedia("(max-width: 768px)");
    // run only on phones, while the hero is on screen and the tab is visible (one still frame with reduced motion)
    const update = () => {
      cancelAnimationFrame(raf); raf = 0;
      if (!mq.matches) return;
      grainTile();
      if (reduce) { draw(); return; }
      if (inView && !document.hidden) loop();
    };
    new IntersectionObserver(([e]) => { inView = e.isIntersecting; update(); }).observe(bg);
    document.addEventListener("visibilitychange", update);
    mq.addEventListener("change", update);
    update();
  })();

  /* =========================================================
     WebGL — spinning 3D vinyl (amanation cube behaviour:
     overshoot scale-in + full spin, sin float, drag to rotate)
     ========================================================= */
  const canvas = document.getElementById("gl-record");
  if (!canvas || !window.THREE) return;

  // full-screen canvas for a little confetti: no MSAA and 1x pixels (it was the main GPU cost on PC)
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(1);
  renderer.outputEncoding = THREE.sRGBEncoding;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, innerWidth / innerHeight, 0.1, 100);
  camera.position.set(0, 0, 13);

  function grooveTexture() {
    const S = 1024, c = document.createElement("canvas");
    c.width = c.height = S;
    const g = c.getContext("2d"), cx = S / 2;
    g.fillStyle = "#0c0b0b"; g.fillRect(0, 0, S, S);
    // fine grooves
    for (let r = 175; r < 506; r += 1.5) {
      g.strokeStyle = `rgba(255,255,255,${(0.025 + Math.random() * 0.06).toFixed(3)})`;
      g.lineWidth = 0.7;
      g.beginPath(); g.arc(cx, cx, r, 0, Math.PI * 2); g.stroke();
    }
    // track gaps
    [240, 318, 392, 460].forEach((r) => {
      g.strokeStyle = "#000"; g.lineWidth = 6; g.beginPath(); g.arc(cx, cx, r, 0, 7); g.stroke();
      g.strokeStyle = "rgba(255,255,255,.16)"; g.lineWidth = 1; g.beginPath(); g.arc(cx, cx, r + 3.5, 0, 7); g.stroke();
    });
    // static sheen baked lightly
    const sh = g.createConicGradient ? g.createConicGradient(0.6, cx, cx) : null;
    if (sh) {
      sh.addColorStop(0, "rgba(255,255,255,0)"); sh.addColorStop(0.06, "rgba(255,255,255,.08)"); sh.addColorStop(0.12, "rgba(255,255,255,0)");
      sh.addColorStop(0.5, "rgba(255,255,255,0)"); sh.addColorStop(0.56, "rgba(255,255,255,.07)"); sh.addColorStop(0.62, "rgba(255,255,255,0)"); sh.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = sh; g.beginPath(); g.arc(cx, cx, 506, 0, 7); g.arc(cx, cx, 172, 0, 7, true); g.fill();
    }
    // label
    const lr = 172;
    g.fillStyle = "#efe2bd"; g.beginPath(); g.arc(cx, cx, lr, 0, 7); g.fill();
    // sunburst on label
    for (let i = 0; i < 36; i++) {
      g.fillStyle = i % 2 ? "rgba(228,0,124,.10)" : "rgba(255,140,0,.14)";
      g.beginPath(); g.moveTo(cx, cx); g.arc(cx, cx, lr, (i / 36) * Math.PI * 2, ((i + 1) / 36) * Math.PI * 2); g.fill();
    }
    g.strokeStyle = "#e4007c"; g.lineWidth = 12; g.beginPath(); g.arc(cx, cx, lr - 14, 0, 7); g.stroke();
    g.strokeStyle = "#15120f"; g.lineWidth = 2; g.beginPath(); g.arc(cx, cx, lr - 26, 0, 7); g.stroke();
    g.fillStyle = "#15120f"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = '400 92px "Metamorphous", serif'; g.fillText("MIGO", cx, cx - 34);
    g.font = '400 30px "Zen Antique", serif'; g.fillText("TACOS · DAIKANYAMA", cx, cx + 46);
    g.font = '400 17px "Zen Antique", serif'; g.fillText("SIDE A   ·   33⅓ RPM", cx, cx + 86);
    // circular text
    const txt = " ✿ DÍA DE MUERTOS ✿ HECHO CON AMOR ✿ TOKYO ✿ TACOS";
    g.font = '400 15px "Zen Antique", serif';
    for (let i = 0; i < txt.length; i++) {
      const a = (i / txt.length) * Math.PI * 2 - Math.PI / 2;
      g.save(); g.translate(cx + Math.cos(a) * (lr - 46), cx + Math.sin(a) * (lr - 46)); g.rotate(a + Math.PI / 2); g.fillText(txt[i], 0, 0); g.restore();
    }
    g.fillStyle = "#0c0b0b"; g.beginPath(); g.arc(cx, cx, 11, 0, 7); g.fill();
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return tex;
  }

  const holder = new THREE.Group(); // position / tilt
  const spinner = new THREE.Group(); // spin around record axis
  holder.add(spinner);
  scene.add(holder);

  scene.add(new THREE.AmbientLight(0xffffff, 0.22));
  const key = new THREE.DirectionalLight(0xffffff, 0.6); key.position.set(4, 6, 8); scene.add(key);
  const warm = new THREE.PointLight(0xff8c00, 1.2, 30); warm.position.set(-4, 2, 7); scene.add(warm);
  const pink = new THREE.PointLight(0xe4007c, 0.9, 30); pink.position.set(5, -4, 4); scene.add(pink);

  // confetti (papel colours) drifting around the record
  const CONF = isMobile() ? 40 : 90;
  const confetti = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(0.16, 0.1),
    new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: true }),
    CONF
  );
  const cData = [];
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  for (let i = 0; i < CONF; i++) {
    cData.push({
      x: THREE.MathUtils.randFloatSpread(16), y: THREE.MathUtils.randFloatSpread(10), z: THREE.MathUtils.randFloat(-4, 3),
      vy: THREE.MathUtils.randFloat(0.15, 0.5), rx: Math.random() * 6, ry: Math.random() * 6,
      sx: THREE.MathUtils.randFloat(0.6, 2.2), sy: THREE.MathUtils.randFloat(0.6, 2.2), ph: Math.random() * 6,
    });
    confetti.setColorAt(i, col.set(PAL[i % PAL.length]));
  }
  scene.add(confetti);

  let record = null;
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
    const geo = new THREE.CylinderGeometry(2.6, 2.6, 0.06, 160, 1);
    const top = new THREE.MeshPhysicalMaterial({ map: grooveTexture(), roughness: 0.32, metalness: 0, clearcoat: 0.4, clearcoatRoughness: 0.12 });
    const side = new THREE.MeshStandardMaterial({ color: 0x0c0b0b, roughness: 0.35 });
    record = new THREE.Mesh(geo, [side, top, top]);
    spinner.add(record);
  });

  // state driven by scroll
  const S = {
    intro: reduce ? 1 : 0, introSpin: 0,
    p1: 0, p2: 0, p3: 0,
    drag: 0, dragTilt: 0, spin: 0,
  };
  const keyA = () => isMobile()
    ? { x: 0, y: 1.0, tilt: -0.55, scale: 0.55, op: 1 }
    : { x: 2.35, y: -0.1, tilt: -0.5, scale: 1, op: 1 };
  const keyB = () => isMobile()
    ? { x: -1.2, y: 4.5, tilt: -1.3, scale: 0.4, op: 0 }
    : { x: -4.6, y: 2.6, tilt: -1.3, scale: 0.45, op: 0 };
  // mobile: the drink list is full-width, so the record would sit on top of the text
  // (and pass over the menu cards while flying in) -> keep it hidden after the hero
  const keyC = () => isMobile()
    ? { x: 0, y: 4.5, tilt: -1.3, scale: 0.4, op: 0 }
    : { x: 3.2, y: 0.2, tilt: -0.52, scale: 1.2, op: 1 };
  const keyD = () => ({ ...keyC(), y: 4.5, op: 0 });
  const mix = (a, b, t) => { const o = {}; for (const k in a) o[k] = a[k] + (b[k] - a[k]) * t; return o; };

  window.MIGO.onReady(() => {
    if (!reduce) {
      // amanation-style entrance: overshoot scale + full rotation
      gsap.to(S, { intro: 1, duration: 1.9, ease: "back.out(1.6)", delay: 0.15 });
      gsap.fromTo(S, { introSpin: -Math.PI * 2.2 }, { introSpin: 0, duration: 2.1, ease: "power3.inOut", delay: 0.15 });
    }
    ScrollTrigger.create({ trigger: ".t-hero", start: "top top", end: "bottom top", scrub: true, onUpdate: (s) => (S.p1 = s.progress) });
    if (document.querySelector(".t-sideb")) {
      ScrollTrigger.create({ trigger: ".t-sideb", start: "top 85%", end: "top 15%", scrub: true, onUpdate: (s) => (S.p2 = s.progress) });
      ScrollTrigger.create({ trigger: ".t-sideb", start: "bottom 100%", end: "bottom 45%", scrub: true, onUpdate: (s) => (S.p3 = s.progress) });
    } else if (document.querySelector(".pr")) {
      // the promo-story sections take over the page: drop the record out before they arrive
      ScrollTrigger.create({ trigger: ".pr", start: "top 100%", end: "top 35%", scrub: true, onUpdate: (s) => (S.p3 = s.progress) });
    }
  });

  // drag to scratch / rotate
  const dragZone = document.querySelector(".t-hero__drag");
  if (dragZone) {
    let down = false, lx = 0, ly = 0;
    dragZone.addEventListener("pointerdown", (e) => { down = true; lx = e.clientX; ly = e.clientY; dragZone.setPointerCapture(e.pointerId); });
    dragZone.addEventListener("pointermove", (e) => {
      if (!down) return;
      S.drag += (e.clientX - lx) * 0.004;
      S.dragTilt = gsap.utils.clamp(-0.6, 0.6, S.dragTilt + (e.clientY - ly) * 0.004);
      lx = e.clientX; ly = e.clientY;
    });
    const up = () => { down = false; gsap.to(S, { dragTilt: 0, duration: 1.6, ease: "elastic.out(1, .4)" }); };
    dragZone.addEventListener("pointerup", up);
    dragZone.addEventListener("pointercancel", up);
  }

  const ease = (t) => t * t * (3 - 2 * t);
  const mouse = { x: 0, y: 0 };
  const clock = new THREE.Clock();
  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  }
  resize();
  // ignore height-only resizes (phone address bar) so the canvas isn't reallocated mid-scroll
  let lastW = innerWidth;
  addEventListener("resize", () => { if (innerWidth !== lastW || !matchMedia("(pointer: coarse)").matches) { lastW = innerWidth; resize(); } });

  gsap.ticker.add(() => {
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    mouse.x += (window.MIGO.mouse.nx - mouse.x) * 0.05;
    mouse.y += (window.MIGO.mouse.ny - mouse.y) * 0.05;

    let s = mix(keyA(), keyB(), ease(S.p1));
    s = mix(s, keyC(), ease(S.p2));
    s = mix(s, keyD(), ease(S.p3));
    canvas.style.opacity = s.op.toFixed(3);
    canvas.style.visibility = s.op < 0.01 ? "hidden" : ""; // a hidden full-screen layer costs nothing to composite
    if (s.op < 0.01) return; // skip rendering when invisible

    // spin: base 33⅓ feel + scroll velocity + drag inertia
    const v = Math.abs(window.MIGO.velocity);
    S.spin += dt * (0.9 + Math.min(v * 0.08, 6)) + S.drag;
    S.drag *= 0.92;
    spinner.rotation.y = -(S.spin + S.introSpin);

    holder.visible = false; // record removed from the hero on every screen (confetti stays)
    const sc = s.scale * S.intro;
    holder.scale.setScalar(Math.max(sc, 0.0001));
    holder.position.set(s.x + mouse.x * 0.25, s.y + Math.sin(t * 1.2) * 0.12 + mouse.y * 0.15, 0);
    holder.rotation.set(Math.PI / 2 + s.tilt + S.dragTilt - mouse.y * 0.18, 0, -0.12 + mouse.x * 0.2);

    // face-on in Side B -> soften lights so the vinyl stays black
    key.intensity = 0.6 - 0.28 * S.p2;
    pink.intensity = 0.9 * (1 - 0.85 * S.p2);
    warm.intensity = 1.1 * (1 - 0.5 * S.p2);
    warm.position.x = -4 + mouse.x * 6;
    warm.position.y = 2 + mouse.y * 4;

    for (let i = 0; i < CONF; i++) {
      const c = cData[i];
      c.y -= c.vy * dt * (1 + v * 0.05);
      if (c.y < -6) { c.y = 6; c.x = THREE.MathUtils.randFloatSpread(16); }
      dummy.position.set(c.x + Math.sin(t * 0.8 + c.ph) * 0.4, c.y, c.z);
      dummy.rotation.set(c.rx + t * c.sx, c.ry + t * c.sy, t * 0.3 + c.ph);
      dummy.updateMatrix();
      confetti.setMatrixAt(i, dummy.matrix);
    }
    confetti.instanceMatrix.needsUpdate = true;
    confetti.material.opacity = Math.min(1, S.intro) * (1 - S.p1 * 0.9);

    renderer.render(scene, camera);
  });
})();


/* ---------- HERO (phones): photos slide in one at a time ---------- */
(() => {
  const slides = [...document.querySelectorAll(".t-hero__slide")];
  if (slides.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let i = 0;
  setInterval(() => {
    if (document.hidden) return;
    const cur = slides[i];
    i = (i + 1) % slides.length;
    const next = slides[i];
    // park the incoming photo on the right without animating it there
    next.style.transition = "none";
    next.classList.remove("is-out");
    void next.offsetWidth;
    next.style.transition = "";
    cur.classList.replace("is-on", "is-out");
    next.classList.add("is-on");
  }, 3000);
})();


/* ---------- CONCEPT: key words grow with scroll ---------- */
(() => {
  const words = document.querySelectorAll("[data-grow]");
  if (!words.length || !window.gsap || window.MIGO?.reduce) return;
  // animate a 0→1 variable; the CSS turns it into 1em→1.6em, so the max always stays relative to the paragraph
  words.forEach((w) => gsap.fromTo(w, { "--g": 0 }, { "--g": 1, ease: "none",
    scrollTrigger: { trigger: w.closest("p"), start: "top 90%", end: "top 35%", scrub: 0.6 } }));
})();


/* ---------- Daikanyama: the record logo opens the shop film in a dialog ---------- */
(() => {
  const btn = document.querySelector(".t-hero__film"), box = document.querySelector(".film");
  if (!btn || !box) return;
  const video = box.querySelector("video"), close = box.querySelector(".film__close");
  const lenis = () => window.MIGO && window.MIGO.lenis;
  const open = () => {
    if (!video.src) video.src = btn.dataset.film;
    box.hidden = false; requestAnimationFrame(() => box.classList.add("is-open"));
    lenis() && lenis().stop();
    video.currentTime = 0; video.play().catch(() => {});
    document.documentElement.classList.add("film-open"); // no page scroll behind the player
    close.focus({ preventScroll: true });
  };
  const shut = () => {
    video.pause(); box.classList.remove("is-open");
    setTimeout(() => { box.hidden = true; }, 350);
    document.documentElement.classList.remove("film-open");
    lenis() && lenis().start();
    // the button box itself sits further down the hero: focusing it must not scroll the page there
    btn.focus({ preventScroll: true });
  };
  btn.addEventListener("click", open);
  close.addEventListener("click", shut);
  box.addEventListener("click", (e) => { if (e.target === box) shut(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !box.hidden) shut(); });
})();
