/* =========================================================
   MIGO Daikanyama — PROMO STORY sections
   Scroll motion for the scenes rebuilt from the 30s promo
   (MIGO_promo/index.html). Built in page order so pins stack correctly:
   intro → 01 table → ransom → 02 details → blue oval → grid board →
   03 moments → pink → red collage II → end card
   ========================================================= */
(() => {
  if (!document.querySelector(".pr") || !window.gsap) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- torn-paper edges (same idea as the promo's tornPts) ---------- */
  function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function tornClip(seed, amp = 7, n = 26) {
    const r = rng(seed), pts = [];
    const j = (a) => Math.abs((r() - 0.5) * 2 * a + Math.sin(r() * 6.28) * a * 0.4).toFixed(1);
    for (let i = 0; i < n; i++) pts.push(`${(i / n * 100).toFixed(2)}% ${j(amp * 0.6)}px`);
    for (let i = 0; i < n; i++) pts.push(`calc(100% - ${j(amp)}px) ${(i / n * 100).toFixed(2)}%`);
    for (let i = 0; i < n; i++) pts.push(`${(100 - i / n * 100).toFixed(2)}% calc(100% - ${j(amp * 1.3)}px)`);
    for (let i = 0; i < n; i++) pts.push(`${j(amp)}px ${(100 - i / n * 100).toFixed(2)}%`);
    return `polygon(${pts.join(",")})`;
  }
  $$("[data-torn]").forEach((el) => { const c = tornClip(+el.dataset.torn || 1, el.classList.contains("pr-note") ? 3 : 7); el.style.clipPath = c; el.style.webkitClipPath = c; });

  if (reduce) { gsap.set(".pr-board__easy, .pr-board__flash", { autoAlpha: 0 }); return; }
  const vw = (v) => (v * innerWidth) / 100, vh = (v) => (v * innerHeight) / 100;
  const pinTL = (trigger, len) => gsap.timeline({ scrollTrigger: { trigger, start: "top top", end: () => "+=" + Math.round(innerHeight * len), pin: true, scrub: 0.8, anticipatePin: 1 } });
  // centred elements: hand the centring to GSAP so x/y tweens don't fight the CSS translate(-50%,-50%)
  const centre = (els, extra = {}) => gsap.set(els, { xPercent: -50, yPercent: -50, x: 0, y: 0, ...extra });

  /* ---------- shared: slow push-in on big torn photos, polaroids landing ---------- */
  $$("[data-pr-zoom]").forEach((img) => gsap.fromTo(img, { scale: 1.16 }, { scale: 1, ease: "none",
    scrollTrigger: { trigger: img.closest(".pr"), start: "top bottom", end: "bottom top", scrub: true } }));
  $$("[data-pr-drop]").forEach((el) => {
    const rot = +el.dataset.prDrop || 0;
    gsap.fromTo(el, { y: -90, rotation: rot + 12, autoAlpha: 0 }, { y: 0, rotation: rot, autoAlpha: 1, duration: 1.1, ease: "back.out(1.5)",
      scrollTrigger: { trigger: el, start: "top 88%", once: true } });
  });

  /* ---------- INTRO: words smear in one by one ---------- */
  const intro = $(".pr-intro");
  if (intro) {
    const smear = { autoAlpha: 0, x: -38, filter: "blur(6px)", ease: "power3.out", duration: 0.12 };
    const tl = pinTL(intro, 1.1);
    tl.from(".pr-intro__tacos", smear, 0)
      .from(".pr-intro__spark", { autoAlpha: 0, scale: 0, rotation: -90, duration: 0.08 }, 0.1)
      .from(".pr-intro__logo", { autoAlpha: 0, x: -20, duration: 0.1 }, 0.18);
    $$(".pr-intro__w", intro).forEach((w, i) => tl.from(w, smear, 0.12 + i * 0.075));
    tl.to({}, { duration: 0.2 });
  }

  /* ---------- RANSOM collage: letters + prints fly in ---------- */
  const ransom = $(".pr-ransom");
  if (ransom) {
    const tl = gsap.timeline({ scrollTrigger: { trigger: ransom, start: "top 85%", end: "center 45%", scrub: 0.8 } });
    tl.from(".pr-ransom__bg span", { xPercent: -30, autoAlpha: 0, stagger: 0.08, ease: "power2.out", duration: 0.5 }, 0);
    $$("[data-pr-fly]", ransom).forEach((el, i) => {
      const [dx, dy] = el.dataset.prFly.split(",").map(Number);
      tl.from(el, { x: () => vw(dx), y: () => vh(dy), rotation: "+=18", autoAlpha: 0, ease: "power3.out", duration: 0.6 }, 0.05 + i * 0.05);
    });
    $$(".rl", ransom).forEach((el, i) => {
      const [dx, dy] = el.dataset.from.split(",").map(Number);
      tl.from(el, { x: () => vw(dx), y: () => vh(dy), autoAlpha: 0, ease: "power3.out", duration: 0.55 }, 0.1 + i * 0.045);
    });
    tl.from(".pr-ransom__chips span", { scale: 0, autoAlpha: 0, ease: "back.out(2.2)", stagger: 0.06, duration: 0.3 }, 0.35)
      .from(".pr-note", { scale: 0, autoAlpha: 0, ease: "back.out(2)", duration: 0.25 }, 0.4);
  }

  /* ---------- BLUE oval: opens, panels slide in, letters drop, strips close in ---------- */
  const blue = $(".pr-blue");
  if (blue) {
    gsap.set(".pr-blue__fly", { rotation: -20 });
    pinTL(blue, 1.6)
      .from(".pr-blue__line", { autoAlpha: 0, duration: 0.15 }, 0.05)
      .from(".pr-blue__oval", { scaleX: 0.04, scaleY: 0.04, ease: "power3.inOut", duration: 0.35 }, 0)
      .from(".pr-blue__panel--a", { xPercent: -120, ease: "power3.out", duration: 0.3 }, 0.18)
      .from(".pr-blue__panel--b", { yPercent: -120, ease: "power3.out", duration: 0.3 }, 0.24)
      .from(".pr-blue__panel--c", { xPercent: 120, ease: "power3.out", duration: 0.3 }, 0.3)
      .from(".pr-blue__word span", { yPercent: -170, autoAlpha: 0, ease: "back.out(1.6)", stagger: 0.07, duration: 0.3 }, 0.32)
      .from(".pr-blue__script", { autoAlpha: 0, y: 30, duration: 0.2 }, 0.55)
      .to(".pr-blue__line", { autoAlpha: 0, duration: 0.1 }, 0.6)
      .from(".pr-blue__strip--top", { y: () => -vh(40), ease: "power3.out", duration: 0.25 }, 0.75)
      .from(".pr-blue__strip--bot", { y: () => vh(40), ease: "power3.out", duration: 0.25 }, 0.75)
      .fromTo(".pr-blue__fly", { x: () => -vw(12), y: () => -vh(16), autoAlpha: 0 },
        { x: () => vw(40), y: () => vh(30), autoAlpha: 0.85, ease: "none", duration: 0.3 }, 0.92)
      .to(".pr-blue__fly", { autoAlpha: 0, duration: 0.05 }, 1.17)
      .to({}, { duration: 0.15 });
  }

  /* ---------- GRID BOARD: zoom out, tags flip, pan, yellow prints, flash → "take it easy" ---------- */
  const board = $(".pr-board");
  if (board) {
    const sets = $$(".pr-tagset", board);
    gsap.set(sets.slice(1), { autoAlpha: 0 });
    gsap.set(".pr-board__easy", { autoAlpha: 0 });
    gsap.set(".pr-board__flash", { autoAlpha: 0 });
    centre(".pr-board__word");
    const tl = pinTL(board, 2.4);
    tl.fromTo(".pr-board__sheet", { scale: 1.49, xPercent: 5, yPercent: -6.6 }, { scale: 1, xPercent: 0, yPercent: 0, ease: "power2.inOut", duration: 0.2 }, 0)
      .to(sets[0], { autoAlpha: 0, duration: 0.01 }, 0.17).to(sets[1], { autoAlpha: 1, duration: 0.01 }, 0.17)
      .to(sets[1], { autoAlpha: 0, duration: 0.01 }, 0.34).to(sets[2], { autoAlpha: 1, duration: 0.01 }, 0.34)
      .to(".pr-board__sheet", { yPercent: -37.5, ease: "power2.inOut", duration: 0.2 }, 0.42)
      .to(".pr-board__tags", { autoAlpha: 0, duration: 0.04 }, 0.44)
      .from(".pr-board__chips b", { scale: 0, ease: "back.out(2.4)", stagger: 0.02, duration: 0.06 }, 0.4)
      .fromTo(".pr-yp--a", { rotation: -8, scale: 1.1 }, { rotation: -2, scale: 1, duration: 0.1 }, 0.56)
      .fromTo(".pr-yp--b", { rotation: 7, scale: 1.1 }, { rotation: 1, scale: 1, duration: 0.1 }, 0.56)
      .to(".pr-board__sheet", { scale: 1.3, ease: "power2.in", filter: "blur(8px)", duration: 0.08 }, 0.68)
      .set(".pr-board__easy", { autoAlpha: 1 }, 0.76)
      .set(".pr-board__flash", { autoAlpha: 1 }, 0.76)
      .to(".pr-board__flash", { autoAlpha: 0, duration: 0.06 }, 0.76)
      .from(".pr-board__easy .pr-board__bg, .pr-board__bar, .pr-yp--a2, .pr-yp--b2, .pr-board__edit, .pr-board__dots", { scale: 0.95, duration: 0.2 }, 0.76)
      .from(".pr-board__word", { y: () => board.offsetWidth * 0.12, scale: 1.5, filter: "blur(22px)", autoAlpha: 0, ease: "power3.out", duration: 0.1 }, 0.8)
      .from(".pr-board__takeit", { x: () => -board.offsetWidth * 0.15, autoAlpha: 0, ease: "power3.out", duration: 0.08 }, 0.86)
      .from(".pr-board__vol, .pr-board__cap", { autoAlpha: 0, duration: 0.06 }, 0.88)
      .to({}, { duration: 0.12 });
  }

  /* ---------- PINK page ---------- */
  const pink = $(".pr-pink");
  if (pink) {
    pinTL(pink, 0.9)
      .from(".pr-pink__card", { xPercent: -130, ease: "power3.out", duration: 0.2 }, 0)
      .from(".pr-pink__labels b", { scaleX: 0, ease: "back.out(1.8)", stagger: 0.07, duration: 0.15 }, 0.08)
      .from(".pr-pink__box", { yPercent: 160, ease: "power3.out", duration: 0.25 }, 0.18)
      .from(".pr-pink__img", { yPercent: 115, ease: "power3.out", duration: 0.25 }, 0.5)
      .to({}, { duration: 0.25 });
  }

  /* ---------- RED COLLAGE II ---------- */
  const red2 = $(".pr-red2");
  if (red2) {
    const st = $(".pr-stage", red2);
    const W = () => st.offsetWidth, H = () => st.offsetHeight;
    centre(".pr-r2-pork, .pr-r2-table");
    const letters = $$(".pr-r2-mexico b", red2);
    gsap.set(letters, { autoAlpha: 0 });
    const tl = pinTL(red2, 1.6);
    tl.fromTo(".pr-red2__drift", { x: 0 }, { x: () => -W() * 0.021, ease: "none", duration: 1.5 }, 0)
      .from(".pr-r2-migo1", { autoAlpha: 0, filter: "blur(6px)", duration: 0.12 }, 0)
      .fromTo(".pr-r2-pork", { x: () => -W() * 0.193, y: () => H() * 0.13, rotation: -14, autoAlpha: 0.7 }, { x: 0, y: 0, rotation: 0, autoAlpha: 1, ease: "power3.out", duration: 0.55 }, 0.05)
      .fromTo(".pr-r2-table", { x: () => W() * 0.047, y: () => H() * 0.014 }, { x: 0, y: 0, ease: "power3.out", duration: 0.45 }, 0.1)
      .fromTo(".pr-r2-m", { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", ease: "none", duration: 0.3 }, 0.45);
    letters.forEach((b, i) => tl.to(b, { autoAlpha: 1, duration: 0.001 }, 0.5 + i * 0.07));
    tl.from(".pr-r2-film", { yPercent: -150, ease: "power3.out", duration: 0.3 }, 0.7)
      .from(".pr-r2-big", { autoAlpha: 0, duration: 0.1 }, 0.9)
      .from(".pr-r2-migo2", { autoAlpha: 0, filter: "blur(6px)", duration: 0.1 }, 0.95)
      .from(".pr-r2-band", { x: () => -W() * 0.52, ease: "power3.out", duration: 0.3 }, 0.95)
      .from(".pr-r2-tacos", { y: () => H() * 0.1, autoAlpha: 0, ease: "power3.out", duration: 0.3 }, 1.0)
      .from(".pr-r2-corner, .pr-r2-bars i", { scaleX: 0, ease: "power3.out", duration: 0.25, stagger: 0.03 }, 1.35)
      .from(".pr-r2-daik", { autoAlpha: 0, filter: "blur(6px)", duration: 0.2 }, 1.35)
      .to({}, { duration: 0.2 });
  }

  /* ---------- END card: script "Migo / TACOS" overlay dissolves in ---------- */
  const end = $(".pr-end");
  if (end) {
    gsap.timeline({ scrollTrigger: { trigger: end, start: "top 85%", end: "top 5%", scrub: true } })
      .fromTo(".pr-end__ghost", { autoAlpha: 0, scale: 1.08 }, { autoAlpha: 0.75, scale: 1, ease: "none", duration: 0.5 })
      .to(".pr-end__ghost", { autoAlpha: 0, ease: "none", duration: 0.5 });
  }

  ScrollTrigger.refresh();
})();
