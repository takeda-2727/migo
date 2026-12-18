/* =========================================================
   MIGO — shared motion engine
   Lenis smooth scroll + GSAP ScrollTrigger + loader / page
   transitions / split text / reveals / cursor / marquee
   ========================================================= */
(() => {
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;
  gsap.registerPlugin(ScrollTrigger);
  // phones: the address bar showing / hiding fires resize; don't re-measure every pin on that (causes jumps mid-scroll)
  ScrollTrigger.config({ ignoreMobileResize: true });

  const readyCbs = [];
  const holds = [];
  let isReady = false;
  const MIGO = (window.MIGO = {
    reduce,
    fine,
    velocity: 0, // smoothed scroll velocity (px / frame)
    mouse: { x: innerWidth / 2, y: innerHeight / 2, nx: 0, ny: 0 },
    onReady(fn) { isReady ? fn() : readyCbs.push(fn); },
    hold(promise) { holds.push(promise); }, // delay the first reveal until this settles (max 2.5s)
  });

  /* ---------- smooth scroll (box1: lerp .11 / amanation: expo) ---------- */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 0.9 });
    lenis.on("scroll", (l) => { ScrollTrigger.update(); MIGO.velocity = l.velocity || 0; });
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  } else {
    let last = scrollY;
    gsap.ticker.add(() => { MIGO.velocity = scrollY - last; last = scrollY; });
  }
  MIGO.lenis = lenis;

  addEventListener("pointermove", (e) => {
    MIGO.mouse.x = e.clientX; MIGO.mouse.y = e.clientY;
    MIGO.mouse.nx = (e.clientX / innerWidth) * 2 - 1;
    MIGO.mouse.ny = -((e.clientY / innerHeight) * 2 - 1);
  }, { passive: true });

  /* ---------- split text (blue-yard style char reveal) ---------- */
  function splitChars(el) {
    const text = el.textContent.trim();
    el.setAttribute("aria-label", text);
    el.textContent = "";
    text.split(/(\s+)/).forEach((w) => {
      if (!w) return;
      if (/^\s+$/.test(w)) { el.appendChild(document.createTextNode(" ")); return; }
      const word = document.createElement("span");
      word.className = "word";
      word.setAttribute("aria-hidden", "true");
      [...w].forEach((c) => {
        const o = document.createElement("span"); o.className = "char";
        const i = document.createElement("span"); i.className = "char-inner"; i.textContent = c;
        o.appendChild(i); word.appendChild(o);
      });
      el.appendChild(word);
    });
    return el.querySelectorAll(".char-inner");
  }
  function splitWords(el) {
    // keep <em> etc: split only top-level text nodes into words
    const out = [];
    el.childNodes.forEach((n) => out.push(n));
    el.innerHTML = "";
    out.forEach((n) => {
      if (n.nodeType === 3) {
        n.textContent.split(/(\s+)/).forEach((w) => {
          if (!w) return;
          if (/^\s+$/.test(w)) { el.appendChild(document.createTextNode(" ")); return; }
          const s = document.createElement("span"); s.className = "w"; s.textContent = w; el.appendChild(s);
        });
      } else { n.classList && n.classList.add("w"); el.appendChild(n); }
    });
    return el.querySelectorAll(".w");
  }
  MIGO.splitChars = splitChars;

  document.querySelectorAll("[data-split]").forEach((el) => {
    const chars = splitChars(el);
    if (!reduce) gsap.set(chars, { yPercent: 140, rotate: el.dataset.rot ? +el.dataset.rot : 0 });
  });
  document.querySelectorAll("[data-fade]").forEach((el) => { if (!reduce) gsap.set(el, { autoAlpha: 0, y: 40 }); });

  /* ---------- reveals (created after boot) ---------- */
  function initReveals() {
    if (reduce) return;
    document.querySelectorAll("[data-split]:not([data-manual])").forEach((el) => {
      const tl = gsap.timeline({ paused: true }).to(el.querySelectorAll(".char-inner"), {
        yPercent: 0, rotate: 0,
        duration: +(el.dataset.duration || 1.25),
        ease: "expo.out",
        delay: +(el.dataset.delay || 0),
        stagger: { amount: +(el.dataset.stagger || 0.22) },
      });
      ScrollTrigger.create({ trigger: el, start: "top 90%", once: true, onEnter: () => tl.play() });
    });
    document.querySelectorAll("[data-fade]:not([data-manual])").forEach((el) => {
      const tw = gsap.to(el, { autoAlpha: 1, y: 0, duration: 1.1, ease: "expo.out", delay: +(el.dataset.delay || 0), paused: true });
      ScrollTrigger.create({ trigger: el, start: "top 92%", once: true, onEnter: () => tw.play() });
    });
    // word-by-word light-up (scrubbed)
    document.querySelectorAll("[data-words]").forEach((el) => {
      const words = splitWords(el);
      gsap.fromTo(words, { opacity: 0.14 }, {
        opacity: 1, ease: "none", stagger: 0.1,
        scrollTrigger: { trigger: el, start: "top 78%", end: "bottom 50%", scrub: 0.6 },
      });
    });
    // image clip + zoom-out (blue-yard bgClip, scale 1.1 -> 1)
    document.querySelectorAll("[data-clip]").forEach((el) => {
      const img = el.querySelector("img, .ph");
      gsap.fromTo(el, { clipPath: "inset(14% 10% 14% 10% round 3rem)" }, {
        clipPath: "inset(0% 0% 0% 0% round 1.6rem)", ease: "none",
        scrollTrigger: { trigger: el, start: "top 95%", end: "top 35%", scrub: 1 },
      });
      if (img) gsap.fromTo(img, { scale: 1.3 }, {
        scale: 1, ease: "none",
        scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 1 },
      });
    });
    // parallax
    document.querySelectorAll("[data-speed]").forEach((el) => {
      const s = +el.dataset.speed;
      gsap.fromTo(el, { yPercent: s * 50 }, {
        yPercent: -s * 50, ease: "none",
        scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
      });
    });
  }

  /* ---------- body theme switching (blue-yard data-changeColor) ---------- */
  function initThemes() {
    const body = document.body;
    const def = body.dataset.theme || "";
    const active = new Set();
    const apply = () => {
      const last = [...active].pop();
      if (last) body.dataset.theme = last.dataset.theme;
      else if (def) body.dataset.theme = def; else delete body.dataset.theme;
    };
    document.querySelectorAll("section[data-theme], footer[data-theme], div[data-theme]").forEach((sec) => {
      ScrollTrigger.create({
        trigger: sec, start: "top 55%", end: "bottom 55%",
        onToggle: (self) => { self.isActive ? active.add(sec) : active.delete(sec); apply(); },
      });
    });
  }

  /* ---------- header hide / show ---------- */
  function initHeader() {
    const header = document.querySelector(".header");
    if (!header) return;
    ScrollTrigger.create({
      start: 0, end: "max",
      onUpdate: (self) => {
        const y = self.scroll();
        header.classList.toggle("is-hidden", self.direction === 1 && y > 240 && !root.classList.contains("menu-open"));
      },
    });
    const btn = header.querySelector(".header__menu");
    btn && btn.addEventListener("click", () => {
      const open = root.classList.toggle("menu-open");
      btn.setAttribute("aria-expanded", open);
      open ? lenis && lenis.stop() : lenis && lenis.start();
    });
    document.querySelectorAll(".gnav a").forEach((a, i) => a.style.setProperty("--i", i));
  }

  /* ---------- marquee (velocity reactive, direction flips) ---------- */
  function initMarquee() {
    document.querySelectorAll(".marquee").forEach((m) => {
      const track = m.querySelector(".marquee__track");
      track.innerHTML += track.innerHTML; // duplicate for seamless loop
      const base = +(m.dataset.speed || 1.1);
      let x = 0, dir = m.dataset.reverse ? 1 : -1;
      const sk = { v: 0 };
      const skew = gsap.quickTo(sk, "v", { duration: 0.5, ease: "power3" });
      gsap.ticker.add(() => {
        const half = track.scrollWidth / 2;
        const v = MIGO.velocity;
        if (Math.abs(v) > 0.4) dir = (m.dataset.reverse ? 1 : -1) * Math.sign(v || 1);
        x += dir * (base + Math.min(Math.abs(v) * 0.6, 24));
        if (x <= -half) x += half;
        if (x > 0) x -= half;
        skew(gsap.utils.clamp(-10, 10, -v * 0.35));
        track.style.transform = `translate3d(${x}px,0,0) skewX(${sk.v}deg)`;
      });
    });
  }

  /* ---------- custom cursor (blue-yard / box1) ---------- */
  function initCursor() {
    if (!fine || reduce) return;
    const c = document.createElement("div");
    c.className = "cursor";
    c.innerHTML = '<svg class="cursor__ring" viewBox="0 0 100 100"><defs><path id="cr" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0"/></defs><text font-family="DM Mono" font-size="8.5" letter-spacing="3" fill="#f8f1e1"><textPath href="#cr">¡HOLA! · MIGO · ¡HOLA! · MIGO · </textPath></text></svg><span class="cursor__label"></span>';
    document.body.appendChild(c);
    const label = c.querySelector(".cursor__label");
    const pos = { x: MIGO.mouse.x, y: MIGO.mouse.y };
    gsap.ticker.add(() => {
      pos.x += (MIGO.mouse.x - pos.x) * 0.2;
      pos.y += (MIGO.mouse.y - pos.y) * 0.2;
      c.style.transform = `translate3d(${pos.x}px,${pos.y}px,0)`;
    });
    document.addEventListener("pointerover", (e) => {
      const t = e.target.closest("[data-cursor], a, button");
      c.classList.remove("is-link", "is-label", "is-hidden");
      if (!t) return;
      if (t.dataset.cursor === "hide") c.classList.add("is-hidden");
      else if (t.dataset.cursor) { label.textContent = t.dataset.cursor; c.classList.add("is-label"); }
      else c.classList.add("is-link");
    });
    document.addEventListener("pointerleave", () => c.classList.add("is-hidden"));
    document.addEventListener("pointerenter", () => c.classList.remove("is-hidden"));
  }

  /* ---------- magnetic ---------- */
  function initMagnetic() {
    if (!fine || reduce) return;
    document.querySelectorAll("[data-magnetic]").forEach((el) => {
      const xTo = gsap.quickTo(el, "x", { duration: 0.8, ease: "elastic.out(1, .4)" });
      const yTo = gsap.quickTo(el, "y", { duration: 0.8, ease: "elastic.out(1, .4)" });
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - (r.left + r.width / 2)) * 0.35);
        yTo((e.clientY - (r.top + r.height / 2)) * 0.35);
      });
      el.addEventListener("pointerleave", () => { xTo(0); yTo(0); });
    });
  }

  /* ---------- 3D tilt cards ---------- */
  function initTilt() {
    if (!fine || reduce) return;
    document.querySelectorAll("[data-tilt]").forEach((el) => {
      const media = el.querySelector("img, .ph");
      const rx = gsap.quickTo(el, "rotationX", { duration: 0.9, ease: "power3" });
      const ry = gsap.quickTo(el, "rotationY", { duration: 0.9, ease: "power3" });
      const mx = media && gsap.quickTo(media, "x", { duration: 0.9, ease: "power3" });
      const my = media && gsap.quickTo(media, "y", { duration: 0.9, ease: "power3" });
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        rx(-py * 10); ry(px * 12);
        if (media) { mx(-px * 24); my(-py * 24); }
      });
      el.addEventListener("pointerleave", () => { rx(0); ry(0); if (media) { mx(0); my(0); } });
    });
  }

  /* =========================================================
     page transitions — skull iris
     leave : a skull-shaped window closes on the page, down to the
             size of a sugar skull, which pops in over it; the
             destination name rises under it
     enter : next document paints the same closed state
             (js/pt-head.js); the skull lets go and the window
             opens up through the screen
     The iris is one composited element moved only with transform
     via the Web Animations API, so the compositor runs it at full
     frame rate even while the page's WebGL / scripts are busy.
     ========================================================= */
  const pt = document.querySelector(".pt");
  const ptIris = pt && pt.querySelector(".pt__iris");
  const ptSkull = pt && pt.querySelector(".pt__skull");
  const ptTitle = pt && pt.querySelector(".pt__title");
  const ptKicker = pt && pt.querySelector(".pt__kicker");
  const IRIS_EASE = "cubic-bezier(.45, 0, .55, 1)";   // ≈ power2.inOut
  const OPEN_EASE = "cubic-bezier(.55, .085, .68, .53)"; // ≈ quad.in
  let ptBusy = false;
  // scale at which the skull-shaped hole clears every corner of the screen
  const openScale = () => {
    const sk = ptSkull ? ptSkull.getBoundingClientRect().width || Math.min(innerWidth * .44, innerHeight * .3) : 200;
    return Math.max(innerWidth * 2.6, innerHeight * 2.4) / sk;
  };
  const clearIris = () => [ptIris, ptSkull].forEach((e) => e && e.getAnimations().forEach((x) => x.cancel()));
  // warm the skull images so they are decoded before a transition needs them
  const warmSkulls = () => {
    ["daikanyama", "enoshima"].forEach((k) => { const i = new Image(); i.src = `assets/img/pt-skull-${k}.webp`; });
    ["index", "daikanyama", "enoshima"].forEach((k) => { const i = new Image(); i.src = `assets/img/pt-hole-${k}.webp`; i.decode && i.decode().catch(() => {}); });
  };

  function ptLeave(href, key) {
    if (ptBusy) return;
    ptBusy = true;
    try { sessionStorage.setItem("migo-pt", JSON.stringify({ to: key, t: Date.now() })); } catch (e) {}
    root.classList.remove("menu-open");
    // freezing the page's loops restyles every element: do it two frames in, once the iris is already running on the compositor
    requestAnimationFrame(() => requestAnimationFrame(() => ptBusy && root.classList.add("pt-leaving")));
    lenis && lenis.stop();
    window.ptPaint(key);
    clearIris();
    const go = () => location.assign(href);

    if (reduce) {
      pt.classList.add("is-active");
      gsap.fromTo(pt, { opacity: 0 }, { opacity: 1, duration: 0.25, onComplete: go });
      return;
    }
    const chars = splitChars(ptTitle);
    gsap.set(chars, { yPercent: 140 });
    gsap.set(ptKicker, { autoAlpha: 0, y: 14 });
    const CLOSE = 780;
    // the window closes on the page …
    ptIris.animate([{ transform: `scale(${openScale()})` }, { transform: "scale(1)" }],
      { duration: CLOSE, easing: IRIS_EASE, fill: "both" });
    // … and the sugar skull pops in over the hole the moment it is skull-sized
    ptSkull.animate([{ opacity: 0, transform: "scale(1)" }, { opacity: 1, transform: "scale(1)", offset: .01 },
      { transform: "scale(1.14)", offset: .45 }, { opacity: 1, transform: "scale(1)" }],
      { duration: 360, delay: CLOSE - 20, easing: "ease-out", fill: "both" });
    pt.classList.add("is-active");

    const tl = gsap.timeline({ onComplete: go });
    tl.to(".header", { yPercent: -100, duration: 0.5, ease: "power3.in" }, 0);
    tl.to(ptKicker, { autoAlpha: 1, y: 0, duration: 0.4, ease: "expo.out" }, CLOSE / 1000 - 0.1);
    tl.to(chars, { yPercent: 0, duration: 0.45, ease: "expo.out", stagger: 0.02 }, CLOSE / 1000 - 0.15);
  }

  function ptEnter(onReveal) {
    const finish = () => { pt.classList.remove("is-active"); root.classList.remove("pt-enter", "pt-out"); clearIris(); ptBusy = false; };
    pt.classList.add("is-active");
    if (reduce) {
      onReveal();
      gsap.to(pt, { opacity: 0, duration: 0.3, onComplete: () => { finish(); gsap.set(pt, { clearProps: "opacity" }); } });
      return;
    }
    // the label lifts out (CSS, see .pt-out); then the skull lets go and the window opens through the screen
    root.classList.add("pt-out");
    const lead = 240;
    ptSkull.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, delay: lead, fill: "both" });
    const open = ptIris.animate([{ transform: "scale(1)" }, { transform: `scale(${openScale()})` }],
      { duration: 680, delay: lead, easing: OPEN_EASE, fill: "both" });
    setTimeout(onReveal, lead + 100);
    open.finished.then(finish, finish);
  }

  function initLinks() {
    if (pt) (window.requestIdleCallback || setTimeout)(warmSkulls);
    const isPage = (url) => /\.html$|\/$/.test(url.pathname);
    const prefetched = new Set();
    const prefetch = (a) => {
      const url = new URL(a.href, location.href);
      if (location.protocol === "file:" || url.origin !== location.origin || !isPage(url) || prefetched.has(url.pathname)) return;
      prefetched.add(url.pathname);
      const l = document.createElement("link");
      l.rel = "prefetch"; l.href = url.href;
      document.head.appendChild(l);
    };
    ["pointerover", "focusin", "touchstart"].forEach((ev) =>
      document.addEventListener(ev, (e) => {
        const a = e.target.closest && e.target.closest("a[href]");
        if (a) prefetch(a);
      }, { passive: true })
    );

    document.addEventListener("click", (e) => {
      const a = e.target.closest("a[href]");
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === "_blank" || a.hasAttribute("download")) return;
      const raw = a.getAttribute("href");
      if (raw === "#" || a.getAttribute("aria-disabled") === "true") { e.preventDefault(); return; }
      const url = new URL(a.href, location.href);
      const local = url.origin === location.origin || location.protocol === "file:";
      if (!local || (!isPage(url) && !url.hash)) return;
      if (url.pathname === location.pathname) {
        // same page: smooth-scroll to the hash (or top) instead of reloading
        e.preventDefault();
        root.classList.remove("menu-open");
        const target = url.hash ? document.querySelector(url.hash) : null;
        if (lenis) { lenis.start(); lenis.scrollTo(target || 0, { duration: 1.6 }); }
        else (target || document.body).scrollIntoView({ behavior: "smooth" });
        return;
      }
      if (!pt) return;
      e.preventDefault();
      ptLeave(a.href, window.ptKeyFromHref(url.pathname));
    });

    // back / forward restored from bfcache: undo the leave state
    addEventListener("pageshow", (e) => {
      if (!e.persisted) return;
      ptBusy = false;
      root.classList.remove("pt-leaving");
      if (pt) pt.classList.remove("is-active");
      clearIris();
      gsap.set("main, .footer, .header", { clearProps: "transform" });
      lenis && lenis.start();
    });
  }

  /* ---------- boot: loader on the first visit, fade-in afterwards ---------- */
  function boot() {
    const loader = document.getElementById("loader");
    const visited = sessionStorage.getItem("migo-visited") === "1";
    // fonts.ready alone can resolve before the web fonts have even been requested: ask for them explicitly
    const FAMILIES = ["Metamorphous", "Zen Antique"];
    const fontsReady = document.fonts
      ? Promise.all(FAMILIES.map((f) => document.fonts.load(`1em "${f}"`).catch(() => {}))).then(() => document.fonts.ready)
      : Promise.resolve();
    const loaded = new Promise((r) => (document.readyState === "complete" ? r() : addEventListener("load", r)));
    // pages can ask to stay hidden until something is ready (e.g. the top page's background art), capped
    const held = () => Promise.race([Promise.all(holds), new Promise((r) => setTimeout(r, 2500))]);
    let started = false;
    const done = () => {
      if (started) return;
      started = true;
      isReady = true;
      root.classList.add("is-shown"); // fades the page in (see .is-shown in style.css)
      lenis && lenis.start();
      root.classList.add("is-ready");
      initThemes(); initHeader(); initMarquee(); initCursor(); initMagnetic(); initTilt();
      readyCbs.splice(0).forEach((f) => f());
      initReveals();
      ScrollTrigger.refresh();
    };
    initLinks();
    try { sessionStorage.setItem("migo-visited", "1"); } catch (e) {}

    // arrived through a transition: the closed curtain is already painted
    if (window.PT_ENTER && pt) {
      if (loader) loader.remove();
      // open once fonts + scripts/WebGL setup are in and the main thread has settled,
      // so the curtain never animates through the page's heavy start-up work (cap 900ms;
      // images are not waited for: on a phone network that alone held the curtain shut)
      const settled = () => new Promise((r) => {
        let calm = 0, last = performance.now();
        const t = (now) => {
          calm = now - last < 24 ? calm + 1 : 0;
          last = now;
          calm >= 5 ? r() : requestAnimationFrame(t);
        };
        requestAnimationFrame(t);
      });
      Promise.race([
        fontsReady.then(settled),
        new Promise((r) => setTimeout(r, 900)),
      ]).then(() => ptEnter(done));
      loaded.then(() => started && ScrollTrigger.refresh());
      return;
    }
    // Don't wait for window "load" (big videos / images would hold things up): just re-measure once it fires.
    const ready = () => Promise.race([Promise.all([fontsReady, held()]), new Promise((r) => setTimeout(r, 2500))]);
    loaded.then(() => started && ScrollTrigger.refresh());

    // reload / later visits in the same session: no loader; keep the page hidden until ready, then fade it in
    if (visited || !loader || reduce) {
      if (loader) loader.remove();
      ready().then(done);
      return;
    }
    // first visit: MIGO bounces in letter by letter, then the screen splits MI | GO (orange | blue) to reveal the page
    const letters = [0, 1, 2, 3].map((i) => loader.querySelectorAll(`.loader__logo span:nth-child(${i + 1})`));
    const halves = loader.querySelectorAll(".loader__half");
    // start the bounce only once the logo font is in (capped), so MIGO never shows in a fallback serif
    const logoFont = document.fonts
      ? Promise.race([document.fonts.load('1em "Metamorphous"', "MIGO").catch(() => {}), new Promise((r) => setTimeout(r, 1500))])
      : Promise.resolve();
    const intro = gsap.timeline({ paused: true, delay: 0.05 });
    letters.forEach((pair, i) => {
      intro.fromTo(pair, { yPercent: -160, scaleY: 1.25, autoAlpha: 0 },
        { yPercent: 0, scaleY: 1, autoAlpha: 1, duration: 0.75, ease: "bounce.out" }, i * 0.12);
    });
    logoFont.then(() => { loader.classList.add("is-go"); intro.play(); });
    // split once the page is ready and the bounce has had time to land (1.5s after the logo appears)
    Promise.all([ready(), logoFont.then(() => new Promise((r) => setTimeout(r, 1500)))]).then(() => {
      intro.progress(1);
      gsap.timeline()
        .to(loader.querySelectorAll(".loader__logo"), { scale: 1.06, duration: 0.18, ease: "power2.out" })
        .to(loader.querySelectorAll(".loader__fl"), { opacity: 1, duration: 0.25, ease: "none" }, "<")
        .to(halves[0], { xPercent: -55, duration: 1.1, ease: "expo.inOut" }, "+=.2")
        .to(halves[1], { xPercent: 55, duration: 1.1, ease: "expo.inOut" }, "<")
        .add(done, "-=.7")
        .add(() => loader.remove());
    });
  }

  boot();
})();


/* ---------- autoplay videos: start immediately, keep looping ----------
   iOS (esp. Low Power Mode) may refuse muted autoplay and show its own play button.
   The button is hidden in CSS; we retry on load and on the first tap (touchend / click
   count as a user gesture on iOS, touchstart / scroll do not). */
(() => {
  const vids = document.querySelectorAll("video[autoplay]");
  if (!vids.length) return;
  vids.forEach((v) => {
    v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true;
    v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("webkit-playsinline", "");
    v.controls = false; v.disablePictureInPicture = true;
    const kick = () => { if (v.paused && !document.hidden) v.play().catch(() => {}); };
    ["loadedmetadata", "loadeddata", "canplay", "pause", "ended", "stalled", "suspend"].forEach((ev) => v.addEventListener(ev, () => setTimeout(kick, 120)));
    document.addEventListener("visibilitychange", kick);
    addEventListener("pageshow", kick);
    ["touchend", "click", "pointerup", "pointerdown", "touchstart", "scroll", "keydown"].forEach((ev) => addEventListener(ev, kick, { passive: true, capture: true }));
    setInterval(kick, 1500);
    kick();
  });
})();
