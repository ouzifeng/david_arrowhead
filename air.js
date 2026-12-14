// The air: a slow, warm field drifting upward behind the hero. Still when motion is reduced.
(() => {
  const canvas = document.querySelector('.air');
  if (!canvas) return;
  const gl = canvas.getContext('webgl', { premultipliedAlpha: false, antialias: false });
  if (!gl) return;
  const css = getComputedStyle(document.documentElement);
  const vec = (name) => css.getPropertyValue(name).trim().split(/\s+/).map(Number);
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const vs = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }';
  const fs = `precision mediump float;
uniform vec2 r; uniform float t; uniform vec2 m; uniform vec3 cBase, cVeil, cAmber;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f);
  return mix(mix(h(i), h(i+vec2(1,0)), u.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), u.x), u.y); }
float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ v += a*n(p); p *= 2.02; a *= 0.5; } return v; }
void main(){
  vec2 uv = gl_FragCoord.xy / r; vec2 p = uv * vec2(r.x/r.y, 1.0) * 1.6;
  p.y -= t * 0.018;
  vec2 q = vec2(fbm(p + vec2(0.0, t*0.01)), fbm(p + vec2(5.2, 1.3)));
  float d = distance(uv, m); q += 0.35 * smoothstep(0.35, 0.0, d);
  float f = fbm(p + 2.2*q);
  vec3 lin = mix(cBase, cVeil, smoothstep(0.35, 0.8, f));
  lin = mix(lin, cAmber, 0.45 * smoothstep(0.55, 0.95, q.y) * (1.0 - uv.y*0.5));
  gl_FragColor = vec4(pow(lin, vec3(1.0/2.2)), 1.0);
}`;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = (k) => gl.getUniformLocation(pr, k);
  const lin = (c) => c.map((x) => Math.pow(x, 2.2));
  gl.uniform3fv(U('cBase'), lin(vec('--air-base'))); gl.uniform3fv(U('cVeil'), lin(vec('--air-veil'))); gl.uniform3fv(U('cAmber'), lin(vec('--air-amber')));

  let mx = 0.7, my = 0.6, tx = mx, ty = my;
  const size = () => { canvas.width = Math.max(1, innerWidth >> 1); canvas.height = Math.max(1, innerHeight >> 1); gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(U('r'), canvas.width, canvas.height); };
  size(); addEventListener('resize', size);
  addEventListener('pointermove', (e) => { tx = e.clientX / innerWidth; ty = 1 - e.clientY / innerHeight; }, { passive: true });

  const t0 = performance.now(); let raf = 0, on = true;
  const draw = (now) => {
    mx += (tx - mx) * 0.03; my += (ty - my) * 0.03;
    gl.uniform1f(U('t'), still ? 12.0 : (now - t0) / 1000); gl.uniform2f(U('m'), mx, my);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (!still && on) raf = requestAnimationFrame(draw);
  };
  const hero = document.querySelector('.hero');
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !still) { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); } }).observe(hero);
  draw(performance.now());
  canvas.classList.add('is-on');
})();
