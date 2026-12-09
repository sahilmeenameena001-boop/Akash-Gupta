// Hero light: the Supreme Court photograph lit by sunlight falling through window blinds.
// One full-screen triangle in raw WebGL (no library): the photo is darkened to blue hour, and soft bands
// of warm light cross it. The light source follows the pointer, the bands drift slowly, and scrolling
// lowers the light. Returns null when WebGL is unavailable; the page then keeps the CSS version.

const VERT = `
attribute vec2 p;
varying vec2 vUv;
void main() { vUv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `
precision mediump float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uRes;      // canvas size in px
uniform vec2 uImg;      // image size in px
uniform vec2 uLight;    // light centre, 0..1 (eased pointer)
uniform float uTime;
uniform float uScroll;  // 0 at the top of the hero, 1 when it has scrolled away
uniform float uIntro;   // 0 -> 1 as the light comes up

float hash(vec2 q) { return fract(sin(dot(q, vec2(12.9898, 78.233))) * 43758.5453); }

void main() {
  // object-fit: cover, anchored a little above centre, with a slow push-in on scroll.
  float ra = uRes.x / uRes.y, ia = uImg.x / uImg.y;
  vec2 uv = vUv;
  vec2 scale = ra > ia ? vec2(1.0, ia / ra) : vec2(ra / ia, 1.0);
  uv = (uv - 0.5) * scale / (1.0 + uScroll * 0.08) + vec2(0.5, 0.54);
  vec3 photo = texture2D(uTex, vec2(uv.x, 1.0 - uv.y)).rgb;

  // Blinds: bands across a slightly tilted axis, wider apart towards the light, drifting slowly.
  vec2 q = vUv * vec2(ra, 1.0);
  float axis = dot(q, normalize(vec2(0.32, 1.0)));
  float spread = 1.0 + 0.35 * distance(vUv, uLight);
  float f = fract(axis * 7.0 / spread - uTime * 0.016 + uLight.x * 0.35);
  float band = smoothstep(0.0, 0.24, f) * smoothstep(0.58, 0.34, f);

  // The light pool: brightest around the (eased) pointer, fading out across the frame.
  vec2 d = (vUv - uLight) * vec2(ra, 1.0);
  float pool = exp(-dot(d, d) * 2.2);
  float light = band * pool * uIntro * (1.0 - uScroll * 0.7);

  vec3 night = photo * vec3(0.42, 0.46, 0.55);                  // blue hour
  vec3 warm = photo * vec3(1.18, 1.08, 0.94) + vec3(0.05, 0.04, 0.02); // sunlit
  vec3 col = mix(night, warm, clamp(light * 0.8, 0.0, 1.0));
  col += vec3(1.0, 0.93, 0.8) * light * 0.04;                  // dust glow in the beams

  // Dust: motes drifting slowly upward, visible only where the light falls.
  float dust = 0.0;
  for (int k = 0; k < 2; k++) {
    float fk = float(k);
    vec2 g = vUv * vec2(ra, 1.0) * (34.0 + fk * 22.0) + vec2(fk * 7.3, -uTime * (0.35 + fk * 0.25));
    vec2 id = floor(g), fr = fract(g) - 0.5;
    float h = hash(id + fk * 13.1);
    vec2 off = vec2(hash(id + 3.7), hash(id + 9.2)) - 0.5;
    off += 0.25 * vec2(sin(uTime * 0.6 + h * 30.0), cos(uTime * 0.5 + h * 20.0));
    float m = smoothstep(0.09 - fk * 0.03, 0.0, length(fr - off * 0.6)) * step(0.86, h);
    dust += m * (0.6 + 0.4 * sin(uTime * 2.0 + h * 40.0));
  }
  col += vec3(1.0, 0.95, 0.85) * dust * light * 0.9;

  // Vignette and a breath of grain.
  float v = smoothstep(1.25, 0.35, length((vUv - 0.5) * vec2(1.1, 1.3)));
  col *= mix(0.55, 1.0, v);
  col += (hash(vUv * uRes + uTime) - 0.5) * 0.025;
  gl_FragColor = vec4(col, 1.0);
}`;

export function heroLight(canvas, src, { reduced = false } = {}) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const sh = (type, code) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, code);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  let prog;
  try {
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  } catch (e) {
    console.warn('hero light unavailable', e);
    return null;
  }
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = Object.fromEntries(['uTex', 'uRes', 'uImg', 'uLight', 'uTime', 'uScroll', 'uIntro'].map((n) => [n, gl.getUniformLocation(prog, n)]));

  const state = { light: [0.7, 0.62], target: [0.7, 0.62], scroll: 0, intro: 0, ready: false, running: false, visible: true };
  const tex = gl.createTexture();
  const image = new Image();
  image.decoding = 'async';
  const loaded = new Promise((res, rej) => {
    image.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.uniform2f(U.uImg, image.naturalWidth, image.naturalHeight);
      state.ready = true;
      res();
    };
    image.onerror = rej;
  });
  image.src = src;

  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
    gl.uniform2f(U.uRes, w, h);
  };
  addEventListener('resize', resize);
  resize();

  const t0 = performance.now();
  const frame = (now) => {
    if (!state.running) return;
    const k = reduced ? 1 : 0.05;
    state.light[0] += (state.target[0] - state.light[0]) * k;
    state.light[1] += (state.target[1] - state.light[1]) * k;
    gl.uniform2f(U.uLight, state.light[0], state.light[1]);
    gl.uniform1f(U.uTime, reduced ? 0 : (now - t0) / 1000);
    gl.uniform1f(U.uScroll, state.scroll);
    gl.uniform1f(U.uIntro, state.intro);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    requestAnimationFrame(frame);
  };
  const run = () => {
    if (state.running || !state.ready || !state.visible || document.hidden) return;
    state.running = true;
    requestAnimationFrame(frame);
  };
  const stop = () => (state.running = false);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : run()));

  return {
    loaded,
    state,
    start: run,
    setVisible(v) {
      state.visible = v;
      v ? run() : stop();
    },
    pointer(x, y) {
      // Keep the light in the upper-right half, where it reads as sunlight through a window.
      state.target = [0.45 + x * 0.45, 0.8 - y * 0.45]; // x, y are 0..1 from the top left
    },
  };
}
