/* =========================================================
   MIGO Daikanyama — PROMO STORY sections
   Scroll motion for the scenes rebuilt from the 30s promo
   (MIGO_promo/index.html). Built in page order so pins stack correctly:
   01 table → 02 details → menu → access map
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
  /* ---------- shared: slow push-in on big torn photos, polaroids landing ---------- */
  $$("[data-pr-zoom]").forEach((img) => gsap.fromTo(img, { scale: 1.16 }, { scale: 1, ease: "none",
    scrollTrigger: { trigger: img.closest(".pr"), start: "top bottom", end: "bottom top", scrub: true } }));
  $$("[data-pr-drop]").forEach((el) => {
    const rot = +el.dataset.prDrop || 0;
    gsap.fromTo(el, { y: -90, rotation: rot + 12, autoAlpha: 0 }, { y: 0, rotation: rot, autoAlpha: 1, duration: 1.1, ease: "back.out(1.5)",
      scrollTrigger: { trigger: el, start: "top 88%", once: true } });
  });

  /* ---------- END card: script "Migo / TACOS" overlay dissolves in ---------- */
  const end = $(".pr-end");
  if (end) {
    gsap.timeline({ scrollTrigger: { trigger: end, start: "top 85%", end: "top 5%", scrub: true } })
      .fromTo(".pr-end__ghost", { autoAlpha: 0, scale: 1.08 }, { autoAlpha: 0.75, scale: 1, ease: "none", duration: 0.5 })
      .to(".pr-end__ghost", { autoAlpha: 0, ease: "none", duration: 0.5 });
  }

  ScrollTrigger.sort(); // order triggers by their position on the page
  ScrollTrigger.refresh();
})();
