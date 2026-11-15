/* =========================================================
   MIGO hub — two worlds split by a living shoreline
   left: Daikanyama sunburst  /  right: Enoshima sea
   ========================================================= */
(() => {
  const canvas = document.getElementById("gl-hub");
  const hub = document.querySelector(".hub");
  if (!canvas || !window.THREE) return;

  const frag = `
precision highp float;
uniform float uTime, uSplit, uScroll, uVert;
uniform vec2 uRes, uMouse;
varying vec2 vUv;
${window.GLSL_NOISE}

vec3 warm(vec2 uv, vec2 asp){
  vec2 c = (uv - mix(vec2(.27,.44), vec2(.5,.78), uVert)) * asp;
  float ang = atan(c.y, c.x), r = length(c);
  float rays = step(.5, fract(ang / 6.28318 * 20. + uTime * .015));
  vec3 col = mix(vec3(.85,.26,.17), vec3(.89,.34,.23), rays);
  col = mix(col, vec3(.91,.34,.60), smoothstep(.35, 1.5, r) * .55);
  float sun = smoothstep(.205, .2, r);
  float ring = smoothstep(.245, .24, r) - sun;
  col = mix(col, vec3(.97,.75,.36), ring);
  col = mix(col, vec3(.95,.65,.10), sun);
  return col;
}
vec3 sea(vec2 uv, vec2 asp){
  vec2 p = uv * asp * 2.6;
  float t = uTime * .22;
  float n = fbm(p + vec2(t, t*.6) + fbm(p*1.4 - t));
  float caust = pow(1. - abs(sin(n * 13.)), 7.);
  vec3 deep = vec3(.03,.23,.32), shallow = vec3(.10,.62,.68);
  vec3 col = mix(deep, shallow, clamp(uv.y*.7 + n*.5, 0., 1.));
  col += caust * .38 * vec3(.85, 1., 1.);
  return col;
}
void main(){
  vec2 uv = vUv;
  vec2 asp = vec2(uRes.x / uRes.y, 1.);
  float along = mix(uv.y, uv.x, uVert);
  float across = mix(uv.x, 1. - uv.y, uVert);
  float t = uTime;
  float wave = sin(along*9. + t*1.3)*.012 + sin(along*23. - t*2.1)*.006 + (fbm(vec2(along*4., t*.35)) - .5)*.04;
  float edge = uSplit + wave;
  float m = smoothstep(edge - .0015, edge + .0015, across);
  vec3 col = mix(warm(uv, asp), sea(uv, asp), m);
  // foam line + spray
  float d = across - edge;
  float foam = smoothstep(.014, 0., abs(d));
  foam += smoothstep(.06, 0., d) * step(0., d) * step(.62, fbm(vec2(along*30., across*30. - t*2.))) * .7;
  col = mix(col, vec3(1., .97, .9), clamp(foam, 0., 1.) * .92);
  // grain + vignette + scroll dim
  col += (hash(uv * uRes + fract(t)) - .5) * .07;
  col *= 1. - .28 * length((uv - .5) * vec2(1.2, 1.));
  col = mix(col, vec3(.08,.07,.06), clamp(uScroll, 0., 1.) * .9);
  gl_FragColor = vec4(col, 1.);
}`;

  const bg = window.createShaderBG(canvas, frag, {
    uSplit: { value: 0.5 },
    uVert: { value: 0 },
  });

  let target = 0.5, split = 0.5, scrollDim = 0;
  const vertical = () => innerWidth <= 768;
  const sides = document.querySelectorAll(".hub__side");
  sides.forEach((s, i) => {
    s.addEventListener("pointerenter", () => (target = i === 0 ? 0.62 : 0.38));
    s.addEventListener("pointerleave", () => (target = 0.5));
    s.addEventListener("focus", () => (target = i === 0 ? 0.62 : 0.38));
    s.addEventListener("blur", () => (target = 0.5));
  });

  // intro: shoreline sweeps in from the edge
  split = 1.05;
  window.MIGO.onReady(() => {
    gsap.to({ v: 1.05 }, { v: 0.5, duration: 2.2, ease: "expo.inOut", onUpdate() { split = this.targets()[0].v; }, onComplete: () => (introDone = true) });
    gsap.from(".hub__side > *", { y: 40, autoAlpha: 0, duration: 1.2, ease: "expo.out", stagger: 0.08, delay: 1.1 });
    gsap.from(".hub__tag, .hub__scroll", { autoAlpha: 0, duration: 1, delay: 1.6 });
    ScrollTrigger.create({ trigger: hub, start: "top top", end: "bottom top", scrub: true, onUpdate: (s) => (scrollDim = s.progress) });
    gsap.to(".hub__logo", { yPercent: -40, scale: 0.86, ease: "none", scrollTrigger: { trigger: hub, start: "top top", end: "bottom top", scrub: true } });
  });
  let introDone = false;

  gsap.ticker.add(() => {
    if (introDone) split += (target - split) * 0.06;
    hub.style.setProperty("--split", split);
    bg.uniforms.uSplit.value = split;
    bg.uniforms.uVert.value = vertical() ? 1 : 0;
    bg.uniforms.uScroll.value = scrollDim;
    bg.render();
  });
})();
