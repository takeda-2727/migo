/* =========================================================
   MIGO hub — two worlds split by a living shoreline
   left: Daikanyama Día de Muertos art  /  right: Enoshima (blue) art
   ========================================================= */
(() => {
  const canvas = document.getElementById("gl-hub");
  const hub = document.querySelector(".hub");
  if (!canvas || !window.THREE) return;

  const frag = `
precision highp float;
uniform float uTime, uSplit, uScroll, uVert, uReady, uImgAsp, uFallback;
uniform sampler2D uTexA, uTexB;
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
// "cover"-fit an illustration into its own half of the screen (mirrored past the edge, so the
// strip uncovered when the shoreline slides over stays seamless)
vec3 art(sampler2D tex, vec2 uv, vec2 rmin, vec2 rsize){
  float rectAsp = (rsize.x * uRes.x) / (rsize.y * uRes.y);
  vec2 p = (uv - rmin) / rsize;
  vec2 sc = rectAsp > uImgAsp ? vec2(1., uImgAsp / rectAsp) : vec2(rectAsp / uImgAsp, 1.);
  p = (p - .5) * sc + .5;
  p = 1. - abs(1. - mod(p, 2.));
  return texture2D(tex, p).rgb;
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
  // side A = left half (top half on phones), side B = right half (bottom half on phones)
  vec3 a = art(uTexA, uv, mix(vec2(0., 0.), vec2(0., .5), uVert), mix(vec2(.5, 1.), vec2(1., .5), uVert));
  vec3 b = art(uTexB, uv, mix(vec2(.5, 0.), vec2(0., 0.), uVert), mix(vec2(.5, 1.), vec2(1., .5), uVert));
  // dimmed so the skulls and titles read; plain dark ground until the art has loaded, then it fades in
  // (warm() / sea() stay as the fallback if an image fails to load: uFallback = 1)
  vec3 ink = vec3(.08,.07,.06);
  a = mix(mix(ink, warm(uv, asp), uFallback), a * .55, uReady);
  b = mix(mix(ink, sea(uv, asp), uFallback), b * .55, uReady);
  vec3 col = mix(a, b, m);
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
    uReady: { value: 0 },
    uFallback: { value: 0 },
    uImgAsp: { value: 1122 / 1402 },
    uTexA: { value: null },
    uTexB: { value: null },
  });

  // background art: warm (black ground) for Daikanyama, blue for Enoshima
  const loader = new THREE.TextureLoader();
  const load = (url) => new Promise((res) => loader.load(url, (t) => {
    t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; res(t);
  }, undefined, () => res(null)));
  const art = Promise.all([load("assets/img/hub-bg-daikanyama.jpg"), load("assets/img/hub-bg-enoshima.jpg")]).then(([a, b]) => {
    // before the page has faded in: switch instantly, so the art is simply there when it appears
    const shown = document.documentElement.classList.contains("is-shown");
    if (!a || !b) { shown ? gsap.to(bg.uniforms.uFallback, { value: 1, duration: 0.8 }) : (bg.uniforms.uFallback.value = 1); return; } // image failed: procedural sunburst / sea
    bg.uniforms.uTexA.value = a; bg.uniforms.uTexB.value = b;
    bg.uniforms.uImgAsp.value = a.image.width / a.image.height;
    shown ? gsap.to(bg.uniforms.uReady, { value: 1, duration: 0.8, ease: "power2.out" }) : (bg.uniforms.uReady.value = 1);
  });
  window.MIGO.hold(art); // keep the top page hidden until the art is in (common.js caps the wait at 2.5s)

  let target = 0.5, split = 0.5, scrollDim = 0;
  const vertical = () => false; // phones also split left / right, like PC
  const sides = document.querySelectorAll(".hub__side");
  sides.forEach((s, i) => {
    s.addEventListener("pointerenter", () => (target = i === 0 ? 0.62 : 0.38));
    s.addEventListener("pointerleave", () => (target = 0.5));
    s.addEventListener("focus", () => (target = i === 0 ? 0.62 : 0.38));
    s.addEventListener("blur", () => (target = 0.5));
  });

  // intro: the loader splits MI | GO over the two sides, so the shoreline starts centred
  window.MIGO.onReady(() => {
    gsap.from(".hub__side > *", { y: 40, autoAlpha: 0, duration: 1.2, ease: "expo.out", stagger: 0.08, delay: 0.35 });
    gsap.from(".hub__tag", { autoAlpha: 0, duration: 1, delay: 0.8 });
    ScrollTrigger.create({ trigger: hub, start: "top top", end: "bottom top", scrub: true, onUpdate: (s) => (scrollDim = s.progress) });
    gsap.to(".hub__logo", { yPercent: -40, scale: 0.86, ease: "none", scrollTrigger: { trigger: hub, start: "top top", end: "bottom top", scrub: true } });
  });

  gsap.ticker.add(() => {
    split += (target - split) * 0.06;
    hub.style.setProperty("--split", split);
    bg.uniforms.uSplit.value = split;
    bg.uniforms.uVert.value = vertical() ? 1 : 0;
    bg.uniforms.uScroll.value = scrollDim;
    bg.render();
  });
})();
