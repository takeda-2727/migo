/* =========================================================
   MIGO Beach Enoshima — chalkboard page
   ========================================================= */
/* menu gallery: endless strip that drifts on its own and can be dragged / swiped left-right (no arrows) */
(() => {
  const root = document.querySelector(".e-gallery");
  const track = root && root.querySelector(".e-gallery__track");
  if (!track) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const originals = [...track.children];
  const SPEED = reduce ? 0 : 38; // px per second, leftward

  // clone the set until the strip is wide enough to wrap seamlessly
  let setW = 0;
  const build = () => {
    track.querySelectorAll("[data-clone]").forEach((n) => n.remove());
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    setW = originals.reduce((w, el) => w + el.getBoundingClientRect().width + gap, 0);
    const need = Math.ceil((root.clientWidth * 2) / setW) + 1;
    for (let i = 0; i < need; i++) {
      originals.forEach((el) => {
        const c = el.cloneNode(true);
        c.setAttribute("data-clone", "");
        c.setAttribute("aria-hidden", "true");
        c.querySelector("img").alt = "";
        track.appendChild(c);
      });
    }
  };
  build();

  let x = 0, vel = -SPEED, dragging = false, lastX = 0, lastT = 0, dragVel = 0, visible = true;
  const wrap = () => { if (setW) { x %= setW; if (x > 0) x -= setW; } };
  const render = () => { wrap(); track.style.transform = `translate3d(${x}px,0,0)`; };

  let prev = performance.now();
  const tick = (now) => {
    const dt = Math.min((now - prev) / 1000, 0.05); prev = now;
    if (!dragging && visible) {
      // ease any fling back toward the gentle auto drift
      vel += (-SPEED - vel) * Math.min(dt * 2.2, 1);
      x += vel * dt;
      render();
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  root.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    dragging = true; root.classList.add("is-dragging");
    lastX = e.clientX; lastT = performance.now(); dragVel = 0;
    root.setPointerCapture(e.pointerId);
  });
  root.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const now = performance.now(), dx = e.clientX - lastX;
    x += dx; render();
    dragVel = dx / Math.max((now - lastT) / 1000, 0.001);
    lastX = e.clientX; lastT = now;
  });
  const end = () => {
    if (!dragging) return;
    dragging = false; root.classList.remove("is-dragging");
    // keep the throw momentum, capped so it never spins wildly
    vel = Math.max(-2400, Math.min(2400, performance.now() - lastT > 80 ? 0 : dragVel));
  };
  root.addEventListener("pointerup", end);
  root.addEventListener("pointercancel", end);

  // only animate while on screen
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(root);
  let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { build(); render(); }, 200); });
})();

(() => {
  if (!window.gsap || !window.MIGO) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return;

  const lines = document.querySelectorAll(".c-hero__line");
  const fades = document.querySelectorAll(".c-hero__kicker, .c-hero__script, .c-hero__sub, .c-hero__scroll");
  const logo = document.querySelector(".c-hero__logo");
  const ring = document.querySelector(".c-hero__ring");

  // hide before the loader lifts
  gsap.set(lines, { yPercent: 110, autoAlpha: 0 });
  gsap.set(fades, { y: 24, autoAlpha: 0 });
  gsap.set(logo, { scale: 0.6, rotation: -14, autoAlpha: 0 });
  gsap.set(ring, { autoAlpha: 0, scale: 0.85 });

  window.MIGO.onReady(() => {
    const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
    tl.to(lines, { yPercent: 0, autoAlpha: 1, duration: 1.4, stagger: 0.12 })
      .to(logo, { scale: 1, rotation: 0, autoAlpha: 1, duration: 1.6, ease: "back.out(1.6)" }, 0.15)
      .to(ring, { scale: 1, autoAlpha: 0.75, duration: 1.6 }, 0.3)
      .to(fades, { y: 0, autoAlpha: 1, duration: 1.1, stagger: 0.08 }, 0.45);

    // gentle float + drift away on scroll
    gsap.to(logo, { y: -10, duration: 2.6, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 1.8 });
    if (window.ScrollTrigger) {
      gsap.to(".c-hero__emblem", {
        yPercent: 18, rotation: 8, ease: "none",
        scrollTrigger: { trigger: ".c-hero", start: "top top", end: "bottom top", scrub: 0.8 },
      });
    }
  });

  // menu gallery: each photo surfaces through a sweeping diagonal gradient, one after another
  const gal = document.querySelectorAll(".e-gallery__item");
  if (gal.length && window.ScrollTrigger) {
    gsap.set(gal, { "--r": "-5%" });
    gsap.set(".e-gallery__item img", { scale: 1.12, filter: "brightness(.6)" });
    ScrollTrigger.create({
      trigger: ".e-gallery", start: "top 80%", once: true,
      onEnter: () => {
        gsap.to(gal, { "--r": "130%", duration: 1.6, ease: "power2.inOut", stagger: { amount: 0.9 } });
        gsap.to(".e-gallery__item img", { scale: 1, filter: "brightness(1)", duration: 2, ease: "expo.out", stagger: { amount: 0.9 }, delay: 0.2,
          onComplete() { gsap.set(this.targets(), { clearProps: "transform,filter" }); } });
      },
    });
  }

  // beach photo: the chalkboard cross-fades into the beach in one quick gradient sweep
  if (window.ScrollTrigger && document.querySelector(".e-beach__photo")) {
    gsap.fromTo(".e-beach__photo", { autoAlpha: 0 }, {
      autoAlpha: 1, ease: "power1.in",
      scrollTrigger: { trigger: ".e-beach__scene", start: "top 85%", end: "top 30%", scrub: 0.4 },
    });
  }
})();

