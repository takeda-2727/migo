/* =========================================================
   Fullscreen fragment-shader background helper (three.js)
   ========================================================= */
window.createShaderBG = function (canvas, fragmentShader, extraUniforms = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false });
  const dpr = Math.min(devicePixelRatio, 1.5); // shader is per-pixel; cap for perf
  renderer.setPixelRatio(dpr);
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const uniforms = Object.assign({
    uTime: { value: 0 },
    uRes: { value: new THREE.Vector2(1, 1) },
    uMouse: { value: new THREE.Vector2(0, 0) },
    uScroll: { value: 0 },
  }, extraUniforms);
  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }",
    fragmentShader,
  });
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));
  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    uniforms.uRes.value.set(innerWidth * dpr, innerHeight * dpr);
  }
  resize();
  addEventListener("resize", resize);
  const clock = new THREE.Clock();
  const mouse = { x: 0, y: 0 };
  return {
    uniforms,
    render(update) {
      const t = clock.getElapsedTime();
      mouse.x += (window.MIGO.mouse.nx - mouse.x) * 0.04;
      mouse.y += (window.MIGO.mouse.ny - mouse.y) * 0.04;
      uniforms.uTime.value = window.MIGO.reduce ? 0 : t;
      uniforms.uMouse.value.set(mouse.x, mouse.y);
      update && update(t);
      renderer.render(scene, camera);
    },
  };
};

window.GLSL_NOISE = `
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1.,0.)), u.x), mix(hash(i+vec2(0.,1.)), hash(i+vec2(1.,1.)), u.x), u.y);
}
float fbm(vec2 p){ float v = 0., a = .5; for(int i=0;i<5;i++){ v += a*noise(p); p = p*2.03 + 17.1; a *= .5; } return v; }
`;
