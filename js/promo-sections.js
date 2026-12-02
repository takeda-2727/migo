/* =========================================================
   MIGO Daikanyama — PROMO STORY sections
   Scroll motion for the scenes rebuilt from the 30s promo
   (MIGO_promo/index.html). Built in page order so pins stack correctly:
   blue oval → 01 table → 02 details → menu →
   03 moments → red collage II → access map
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

  if (reduce) return;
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

  /* ---------- BLUE oval: opens, panels slide in, letters drop, strips close in ---------- */
  const blue = $(".pr-blue");
  if (blue) {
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
      .to({}, { duration: 0.37 });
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
      .fromTo(".pr-r2-table", { x: () => W() * 0.047, y: () => H() * 0.014 }, { x: 0, y: 0, ease: "power3.out", duration: 0.45 }, 0.1);
    letters.forEach((b, i) => tl.to(b, { autoAlpha: 1, duration: 0.001 }, 0.5 + i * 0.07));
    tl.from(".pr-r2-film", { yPercent: -150, ease: "power3.out", duration: 0.3 }, 0.7)
      .from(".pr-r2-big", { autoAlpha: 0, duration: 0.1 }, 0.9)
      .from(".pr-r2-migo2", { autoAlpha: 0, filter: "blur(6px)", duration: 0.1 }, 0.95)
      .from(".pr-r2-band", { x: () => -W() * 0.52, ease: "power3.out", duration: 0.3 }, 0.95)
      .from(".pr-r2-tacos", { y: () => H() * 0.1, autoAlpha: 0, ease: "power3.out", duration: 0.3 }, 1.0)
      .from(".pr-r2-corner", { scaleX: 0, ease: "power3.out", duration: 0.25 }, 1.35)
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

  ScrollTrigger.sort(); // the blue pin now sits above triggers created earlier — order by position
  ScrollTrigger.refresh();
})();
