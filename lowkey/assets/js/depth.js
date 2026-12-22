/* LowKey — soft depth field behind the hero.
   Layered paper sheets and light pools, drifting slowly.
   Purely supportive: no WebGL, no problem. */
(function () {
  "use strict";

  var canvas = document.getElementById("depth");
  if (!canvas) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    canvas.style.display = "none";
    return;
  }

  var gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "low-power" })
        || canvas.getContext("experimental-webgl", { alpha: false, antialias: false });
  if (!gl) { canvas.style.display = "none"; return; }

  var VERT = [
    "attribute vec2 a_pos;",
    "void main(){ gl_Position = vec4(a_pos, 0.0, 1.0); }"
  ].join("\n");

  var FRAG = [
    "precision mediump float;",
    "uniform vec2 u_res;",
    "uniform float u_time;",
    "uniform float u_scroll;",
    "uniform vec2 u_mouse;",
    "",
    "float sdBox(vec2 p, vec2 b){ vec2 d = abs(p) - b; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }",
    "mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }",
    "",
    "void main(){",
    "  float asp = u_res.x / max(u_res.y, 1.0);",
    "  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / max(u_res.y, 1.0);",
    "  vec3 paper = vec3(0.9608, 0.9490, 0.9176);",
    "  vec3 col = paper;",
    "",
    "  /* slow light pools */",
    "  for (int i = 0; i < 3; i++){",
    "    float fi = float(i);",
    "    vec2 c = vec2((fi - 1.0) * asp * 0.52 + sin(u_time * 0.045 + fi * 2.1) * 0.16,",
    "                  cos(u_time * 0.038 + fi * 1.3) * 0.20 - u_scroll * 0.10);",
    "    float d = length((uv - c) * vec2(0.72, 1.0));",
    "    float g = smoothstep(0.95, 0.0, d);",
    "    vec3 tint = (i == 1) ? vec3(0.12, 0.44, 0.42) : vec3(0.06, 0.20, 0.34);",
    "    col = mix(col, tint, g * g * 0.055);",
    "  }",
    "",
    "  /* layered sheets */",
    "  for (int i = 0; i < 7; i++){",
    "    float fi = float(i);",
    "    float rnd = fract(sin(fi * 12.9898 + 4.1) * 43758.5453);",
    "    vec2 c = vec2((rnd - 0.5) * asp * 1.45, (fract(rnd * 7.31) - 0.5) * 1.15);",
    "    c.y += sin(u_time * 0.055 + fi * 1.7) * 0.045;",
    "    c.x += cos(u_time * 0.041 + fi * 2.3) * 0.040;",
    "    c.y += u_scroll * (0.10 + rnd * 0.16);",
    "    c += u_mouse * (0.03 + rnd * 0.045);",
    "",
    "    vec2 p = rot((rnd - 0.5) * 0.46) * (uv - c);",
    "    vec2 b = vec2(0.17 + rnd * 0.24, 0.13 + fract(rnd * 3.7) * 0.20);",
    "    float d = sdBox(p, b);",
    "",
    "    float fill = smoothstep(0.055, -0.020, d);",
    "    float shade = smoothstep(0.140, -0.020, sdBox(p - vec2(0.0, -0.030), b)) - fill;",
    "    float rim = smoothstep(0.060, 0.0, abs(d + 0.004)) * 0.30;",
    "",
    "    col = mix(col, paper * 1.05 + 0.014, fill * 0.66);",
    "    col -= vec3(0.034, 0.034, 0.028) * clamp(shade, 0.0, 1.0) * 0.75;",
    "    col = mix(col, vec3(0.11, 0.26, 0.38), rim * 0.10);",
    "  }",
    "",
    "  /* vignette toward the edges so it fades into the page */",
    "  float v = smoothstep(1.15, 0.35, length(uv * vec2(0.55, 0.8)));",
    "  col = mix(paper, col, 0.35 + 0.65 * v);",
    "",
    "  gl_FragColor = vec4(col, 1.0);",
    "}"
  ].join("\n");

  function compile(type, src) {
    var sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  var vs = compile(gl.VERTEX_SHADER, VERT);
  var fs = compile(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) { canvas.style.display = "none"; return; }

  var prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { canvas.style.display = "none"; return; }
  gl.useProgram(prog);

  var buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  var aPos = gl.getAttribLocation(prog, "a_pos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  var uRes = gl.getUniformLocation(prog, "u_res");
  var uTime = gl.getUniformLocation(prog, "u_time");
  var uScroll = gl.getUniformLocation(prog, "u_scroll");
  var uMouse = gl.getUniformLocation(prog, "u_mouse");

  var dpr = 1, w = 0, h = 0;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var r = canvas.getBoundingClientRect();
    w = Math.max(1, Math.round(r.width * dpr));
    h = Math.max(1, Math.round(r.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w; canvas.height = h;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uRes, w, h);
    }
  }

  var mouse = { x: 0, y: 0 }, target = { x: 0, y: 0 };
  window.addEventListener("pointermove", function (e) {
    target.x = (e.clientX / window.innerWidth - 0.5) * 2;
    target.y = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  var start = performance.now();
  var visible = true;

  function frame(now) {
    requestAnimationFrame(frame);
    if (!visible || document.hidden) return;
    resize();
    mouse.x += (target.x - mouse.x) * 0.045;
    mouse.y += (target.y - mouse.y) * 0.045;
    var scroll = Math.min(1.6, (window.scrollY || 0) / Math.max(1, window.innerHeight));
    gl.uniform1f(uTime, (now - start) / 1000);
    gl.uniform1f(uScroll, scroll);
    gl.uniform2f(uMouse, mouse.x, -mouse.y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
    }, { threshold: 0 }).observe(canvas);
  }
  requestAnimationFrame(frame);
})();
