/* The hero: your name, seen through a drop of liquid glass.
   Red, green and blue bend by slightly different amounts, which is the only colour on screen. */
(() => {
'use strict';
const hero = document.querySelector('.hero');
const canvas = document.getElementById('lens');
const title = document.querySelector('.name');
if (!hero || !canvas || !title) return;
if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' });
if (!gl) return;                                   // the normal HTML heading stays visible

/* one span per letter, so canvas text lines up exactly with the real heading */
const letters = [];
title.querySelectorAll('.line').forEach(line => {
  const existing = line.querySelectorAll('span.ch');
  if (existing.length) {
    existing.forEach(s => letters.push(s));
    return;
  }
  const chars = [...line.textContent.trim()];
  line.textContent = '';
  chars.forEach(c => {
    const s = document.createElement('span');
    s.textContent = c;
    line.appendChild(s);
    letters.push(s);
  });
});

const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FRAG = `
precision highp float;
uniform sampler2D uText;
uniform vec2 uRes;
uniform float uTime, uPx, uDark;
uniform vec3 uBg, uFg;
uniform vec3 uBlob[6];

float smin(float a, float b, float k){ float h = clamp(.5 + .5*(b-a)/k, 0., 1.); return mix(b, a, h) - k*h*(1.-h); }
float sdf(vec2 p){
  float d = 1e5;
  for (int i = 0; i < 6; i++) d = smin(d, length(p - uBlob[i].xy) - uBlob[i].z, 52.*uPx);
  return d;
}
vec3 pastel(float a){
  vec3 c = .5 + .5*cos(vec3(0., 2.09, 4.19) + a);
  return mix(vec3(1.), c, .55);
}
vec3 scene(vec2 p){
  vec2 uv = p / uRes;
  float g1 = exp(-length(p - uRes*vec2(.80 + .06*sin(uTime*.21), .24 + .05*cos(uTime*.17))) / (uRes.x*.20 + 90.*uPx));
  float g2 = exp(-length(p - uRes*vec2(.10 + .06*cos(uTime*.19), .80)) / (uRes.x*.22 + 90.*uPx));
  float cell = 54.*uPx;
  vec2 g = abs(fract(p/cell + .5) - .5) * cell;
  float grid = 1. - smoothstep(0., 1.3*uPx, min(g.x, g.y));
  float fade = 1. - smoothstep(.62, .97, uv.y);
  vec3 col = mix(uBg, uFg, (g1*.13 + g2*.09) * fade);
  col = mix(col, uFg, grid * .075 * fade);
  return mix(col, uFg, texture2D(uText, uv).a);
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  float d = sdf(p);
  vec3 outside = scene(p);
  if (d > 1.5*uPx) {
    float halo = exp(-d / (16.*uPx));
    float shade = exp(-max(d - 6.*uPx, 0.) / (22.*uPx));
    vec3 col = mix(outside, pastel(atan(p.y - uBlob[0].y, p.x - uBlob[0].x)*2. + uTime), halo * .13);
    col *= 1. - (1. - uDark) * shade * .05;
    gl_FragColor = vec4(col, 1.);
    return;
  }
  vec2 e = vec2(1.5*uPx, 0.);
  vec2 n = normalize(vec2(sdf(p + e.xy) - sdf(p - e.xy), sdf(p + e.yx) - sdf(p - e.yx)) + 1e-5);
  vec3 home = uBlob[0];
  float best = length(p - home.xy) - home.z;
  for (int i = 3; i < 6; i++) {
    float di = length(p - uBlob[i].xy) - uBlob[i].z;
    if (di < best) { best = di; home = uBlob[i]; }
  }
  float bevel = max(home.z * .52, 10.*uPx);
  float t = clamp(-d / bevel, 0., 1.);
  float bend = pow(1. - t, 2.4);
  vec2 centre = home.xy;
  vec2 q = centre + (p - centre) * (1. - .17*smoothstep(0., 1., t)) - n * bend * bevel * 1.05;
  vec2 split = n * (bend * 6.5 + .9) * uPx * clamp(home.z / (110.*uPx), .25, 1.);
  vec3 col = vec3(scene(q - split).r, scene(q).g, scene(q + split).b);
  col = mix(vec3(dot(col, vec3(.299, .587, .114))), col, .55);
  col = mix(col, uFg, .028 + .03*(1. - t));
  float rim = pow(1. - t, 3.2);
  vec3 tint = pastel(atan(n.y, n.x)*1.6 + uTime*.7);
  col = mix(col, uDark > .5 ? tint : tint*.72, rim * .30);
  float s1 = pow(max(dot(n, normalize(vec2(-.55, -.83))), 0.), 9.) * smoothstep(.62, 0., t);
  float s2 = pow(max(dot(n, normalize(vec2(.55, .83))), 0.), 13.) * smoothstep(.42, 0., t);
  col += s1*.62 + s2*.34;
  float edge = 1. - smoothstep(0., 1.7*uPx, abs(d + 1.3*uPx));
  col = mix(col, uFg, edge * .42);
  col = mix(col, outside, smoothstep(-1.5*uPx, 1.5*uPx, d));
  gl_FragColor = vec4(col, 1.);
}`;

function shader(type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn('hero shader:', gl.getShaderInfoLog(s));
  return s;
}
const program = gl.createProgram();
gl.attachShader(program, shader(gl.VERTEX_SHADER, VERT));
gl.attachShader(program, shader(gl.FRAGMENT_SHADER, FRAG));
gl.linkProgram(program);
if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
gl.useProgram(program);

gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
const at = gl.getAttribLocation(program, 'a');
gl.enableVertexAttribArray(at);
gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);

const U = {};
['uText', 'uRes', 'uTime', 'uPx', 'uDark', 'uBg', 'uFg'].forEach(n => U[n] = gl.getUniformLocation(program, n));
U.blob = gl.getUniformLocation(program, 'uBlob[0]');

gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
[[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]
  .forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));

const text = document.createElement('canvas');
const ctx = text.getContext('2d');
const coarse = matchMedia('(pointer: coarse)').matches;
const state = { w: 0, h: 0, dpr: 1, box: null, intro: -1, visible: true, raf: 0, t0: 0 };

function drawText(progress) {
  const heroBox = hero.getBoundingClientRect();
  const size = parseFloat(getComputedStyle(title).fontSize);
  ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
  ctx.clearRect(0, 0, state.w, state.h);
  ctx.font = `900 ${size}px "DMS Display", "DMS", sans-serif`;
  ctx.fillStyle = '#fff';
  const m = ctx.measureText('Hg');
  const ascent = m.fontBoundingBoxAscent || size * .99;
  let x0 = 1e5, y0 = 1e5, x1 = 0, y1 = 0;
  letters.forEach((el, i) => {
    const r = el.getBoundingClientRect();
    const k = Math.min(1, Math.max(0, (progress - i * .055) / .42));
    const ease = 1 - Math.pow(1 - k, 4);
    ctx.globalAlpha = ease;
    ctx.fillText(el.textContent, r.left - heroBox.left, r.top - heroBox.top + ascent + (1 - ease) * size * .45);
    x0 = Math.min(x0, r.left - heroBox.left); x1 = Math.max(x1, r.right - heroBox.left);
    y0 = Math.min(y0, r.top - heroBox.top); y1 = Math.max(y1, r.bottom - heroBox.top);
  });
  ctx.globalAlpha = 1;
  state.box = { x: x0, y: y0, w: Math.max(1, x1 - x0), h: Math.max(1, y1 - y0) };
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, text);
}

function colours() {
  const dark = document.documentElement.dataset.theme !== 'light';
  gl.uniform1f(U.uDark, dark ? 1 : 0);
  gl.uniform3fv(U.uBg, dark ? [0, 0, 0] : [.957, .957, .957]);
  gl.uniform3fv(U.uFg, dark ? [.957, .957, .957] : [.039, .039, .039]);
}

function resize() {
  const w = hero.clientWidth, h = hero.clientHeight;
  if (!w || !h) return;
  state.w = w; state.h = h;
  state.dpr = Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 1.75);
  canvas.width = text.width = Math.round(w * state.dpr);
  canvas.height = text.height = Math.round(h * state.dpr);
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.uniform2f(U.uRes, canvas.width, canvas.height);
  gl.uniform1f(U.uPx, state.dpr);
  drawText(state.intro < 0 ? (window.PORTFOLIO_ENTERED ? 9 : 0) : (performance.now() - state.intro) / 1000);
  wake();
}

/* ---------- the liquid: one lens, two followers, three drifting beads ---------- */
const pointer = { x: 0, y: 0, at: -1e9 };
const main = { x: -1, y: -1 }, tail = { x: -1, y: -1 }, tip = { x: -1, y: -1 };
let pulse = 0, pulseV = 0;
const blobs = new Float32Array(18);
const follow = (a, b, k) => { a.x += (b.x - a.x) * k; a.y += (b.y - a.y) * k; };

function aim(x, y) {
  const r = hero.getBoundingClientRect();
  pointer.x = x - r.left; pointer.y = y - r.top; pointer.at = performance.now();
}
  hero.addEventListener('pointermove', e => aim(e.clientX, e.clientY), { passive: true });
  hero.addEventListener('touchmove', e => { if (e.touches && e.touches[0]) aim(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
  hero.addEventListener('pointerdown', e => { aim(e.clientX, e.clientY); pulseV += 5; }, { passive: true });

function frame(now) {
  state.raf = 0;
  if (!state.visible || document.hidden || !state.box) return;
  const t = now / 1000;
  if (state.intro >= 0) {
    const s = (now - state.intro) / 1000;
    drawText(s);
    if (s > 1.4) state.intro = -1;
  }
  let k = 0;
  try {
    const r = hero.getBoundingClientRect();
    if (r.bottom < 0) return;
    k = Math.max(0, Math.min(1, -r.top / (state.h * .75)));
  } catch {}
  const fade = Math.max(0, 1 - k * 1.05);
  canvas.style.opacity = fade < 0.99 ? fade.toFixed(3) : '';
  if (fade <= 0.01) { if (state.raf) { cancelAnimationFrame(state.raf); state.raf = 0; } return; }
  const b = state.box;
  const radius = Math.max(56, Math.min(150, Math.min(state.w, state.h) * .155));
  const idle = now - pointer.at > 2600;
  const goal = idle
    ? { x: b.x + b.w * (.5 + .43 * Math.sin(t * .47)), y: b.y + b.h * (.52 + .3 * Math.sin(t * .83)) }
    : pointer;
  if (main.x < 0) [main, tail, tip].forEach(o => { o.x = b.x + b.w * .7; o.y = b.y + b.h * .4; });
  follow(main, goal, idle ? .035 : .11);
  follow(tail, main, .075);
  follow(tip, tail, .065);
  pulseV += -pulse * .11; pulseV *= .84; pulse += pulseV * .11;

  const set = (i, x, y, r) => { blobs[i * 3] = x * state.dpr; blobs[i * 3 + 1] = y * state.dpr; blobs[i * 3 + 2] = r * state.dpr; };
  set(0, main.x, main.y, radius * (1 + pulse * .18 + .025 * Math.sin(t * 2.1)));
  set(1, tail.x, tail.y, radius * .56);
  set(2, tip.x, tip.y, radius * .34);
  set(3, state.w * (.86 + .06 * Math.sin(t * .31)), state.h * (.24 + .09 * Math.cos(t * .43)), radius * .34);
  set(4, state.w * (.72 + .12 * Math.cos(t * .23)), state.h * (.56 + .12 * Math.sin(t * .37)), radius * .2);
  set(5, state.w * (.14 + .08 * Math.sin(t * .29 + 2)), state.h * (.17 + .05 * Math.sin(t * .51)), radius * .16);
  gl.uniform3fv(U.blob, blobs);
  gl.uniform1f(U.uTime, t);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  hero.classList.add('gl');
  wake();
}
function wake() { if (!state.raf && state.visible && !document.hidden) state.raf = requestAnimationFrame(frame); }

new IntersectionObserver(([e]) => { state.visible = e.isIntersecting; wake(); }).observe(hero);
let scrollTick = 0;
addEventListener('scroll', () => {
  if (scrollTick) return;
  scrollTick = requestAnimationFrame(() => { scrollTick = 0; wake(); });
}, { passive: true });
document.addEventListener('visibilitychange', wake);
addEventListener('themechange', () => { colours(); wake(); });
canvas.addEventListener('webglcontextlost', () => { hero.classList.remove('gl'); state.visible = false; });

  const intro = () => { state.intro = performance.now(); wake(); };
  /* also watch data-theme directly in case theme is changed without dispatching themechange */
  new MutationObserver(() => { colours(); wake(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  Promise.all([document.fonts.load('900 100px "DMS Display"'), document.fonts.ready]).finally(() => {
    colours();
    resize();
    new ResizeObserver(() => {
      if (hero.clientWidth !== state.w || hero.clientHeight !== state.h) resize();
    }).observe(hero);
  if (window.PORTFOLIO_ENTERED) { drawText(9); wake(); }
  else addEventListener('entered', intro, { once: true });
  setTimeout(() => { if (!hero.classList.contains('gl') && window.PORTFOLIO_ENTERED) { drawText(9); wake(); } }, 2000);
  });
})();
