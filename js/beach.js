/* =========================================================
   MIGO Beach Enoshima — ocean shader, day -> sunset on scroll
   ========================================================= */
(() => {
  const canvas = document.getElementById("gl-ocean");
  if (!canvas || !window.THREE) return;

  const frag = `
precision highp float;
uniform float uTime, uScroll;
uniform vec2 uRes, uMouse;
varying vec2 vUv;
${window.GLSL_NOISE}

void main(){
  vec2 uv = vUv;
  float asp = uRes.x / uRes.y;
  float s = smoothstep(0., 1., uScroll);
  float hz = .44 + uMouse.y * .015 + s * .1;

  vec3 skyTop = mix(vec3(.33,.66,.90), vec3(.16,.13,.36), s);
  vec3 skyHz  = mix(vec3(.88,.95,.96), vec3(1.,.56,.36), s);
  vec3 sunCol = mix(vec3(1.,.97,.86), vec3(1.,.48,.22), s);
  vec2 sunP = vec2(.62 + uMouse.x * .03, mix(hz + .3, hz + .03, s));
  float sd = length((uv - sunP) * vec2(asp, 1.));

  vec3 col;
  if (uv.y > hz) {
    float k = (uv.y - hz) / (1. - hz);
    col = mix(skyHz, skyTop, pow(k, .55));
    col += sunCol * .45 * exp(-sd * 5.);
    col = mix(col, sunCol, smoothstep(.075, .068, sd));
    // drifting clouds
    vec2 cp = vec2(uv.x * asp * 1.6 + uTime * .012, uv.y * 5.);
    float cl = fbm(cp) * smoothstep(0., .25, k);
    vec3 cloudCol = mix(vec3(1.), vec3(1., .72, .62), s);
    col = mix(col, cloudCol, smoothstep(.56, .82, cl) * .65);
    // Enoshima silhouette (soft island on the horizon)
    float ix = (uv.x - .22) * asp;
    float island = hz + .055 * exp(-ix*ix*28.) + .02 * exp(-pow((uv.x-.29)*asp,2.)*90.) + .004*noise(vec2(uv.x*80., 0.));
    float tower = step(abs((uv.x - .225) * asp), .0035) * step(uv.y, hz + .1);
    float isl = max(step(uv.y, island), tower);
    col = mix(col, mix(vec3(.16,.33,.36), vec3(.18,.10,.22), s), isl * .92);
  } else {
    float depth = hz - uv.y;
    float z = .1 / (depth + .003);
    vec2 p = vec2((uv.x - .5) * asp * z, z * .9 + uTime * .55);
    float w  = fbm(p * vec2(.55, 1.6));
    float w2 = fbm(p * vec2(1.6, 4.) + 3.1 + uTime * .2);
    vec3 seaHz = mix(vec3(.36,.66,.78), vec3(.86,.48,.42), s);
    vec3 seaDeep = mix(vec3(.02,.24,.37), vec3(.07,.07,.20), s);
    col = mix(seaHz, seaDeep, smoothstep(0., hz * .9, depth));
    col *= .82 + .36 * w;
    // sun glitter column
    float colX = abs(uv.x - sunP.x) * asp;
    float glit = smoothstep(.7, .9, w2) * exp(-colX * (5. + 8. * (1. - depth / hz)));
    col += sunCol * glit * 1.4;
    // haze at the horizon
    col = mix(col, skyHz, exp(-depth * 55.) * .7);
    // shore foam near the bottom
    float sw = uv.y - .035 - .012 * sin(uv.x * 9. + uTime * 1.1) - .006 * sin(uv.x * 23. - uTime * 1.7);
    float shore = smoothstep(.012, 0., abs(sw)) + smoothstep(0., -.04, sw) * .35;
    col = mix(col, vec3(.95,.98,.97), clamp(shore, 0., 1.) * smoothstep(.35, .6, fbm(vec2(uv.x * 14. - uTime * .2, uv.y * 40.))));
  }
  col += (hash(uv * uRes + fract(uTime)) - .5) * .05;
  col *= 1. - .22 * length(uv - .5);
  gl_FragColor = vec4(col, 1.);
}`;

  const bg = window.createShaderBG(canvas, frag);
  let prog = 0;
  window.MIGO.onReady(() => {
    ScrollTrigger.create({ start: 0, end: "max", onUpdate: (s) => (prog = s.progress) });
    gsap.from(".b-hero__title .wave-char", { yPercent: 120, rotate: 12, autoAlpha: 0, duration: 1.4, ease: "expo.out", stagger: 0.05 });
    gsap.from(".b-hero__sub > *, .b-badge", { y: 30, autoAlpha: 0, duration: 1.2, ease: "expo.out", delay: 0.5, stagger: 0.1 });
  });
  let smooth = 0;
  gsap.ticker.add(() => {
    smooth += (prog - smooth) * 0.06;
    bg.uniforms.uScroll.value = smooth;
    bg.render();
  });

  // wave title chars
  document.querySelectorAll("[data-wave]").forEach((el) => {
    const text = el.textContent;
    el.setAttribute("aria-label", text);
    el.innerHTML = [...text].map((c, i) => c === " " ? " " : `<span class="wave-char" aria-hidden="true" style="--i:${i}">${c}</span>`).join("");
  });
})();
