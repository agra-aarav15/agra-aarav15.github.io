/* LowKey — scroll-driven 3D stage.
   One continuous world: a colonnade corridor, a lit ring at the end, then a
   quieter hall. The camera flies on scroll. Built to stay cheap: instanced
   geometry, no shadows, no post-processing, capped pixel ratio, and a degrade
   path when frames get slow. */
(function () {
  'use strict';

  var canvas = document.getElementById('scene');
  var root = document.documentElement;
  var flashEl = document.getElementById('flash');

  function bail() { root.classList.add('no-3d'); if (canvas) canvas.style.display = 'none'; }

  if (!canvas || !window.THREE) { bail(); return; }

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
      stencil: false
    });
  } catch (e) { bail(); return; }
  if (!renderer || !renderer.getContext()) { bail(); return; }

  var dprCap = window.innerWidth < 820 ? 1.4 : 1.75;
  if ((navigator.hardwareConcurrency || 8) <= 4) dprCap = Math.min(dprCap, 1.25);
  var dpr = Math.min(window.devicePixelRatio || 1, dprCap);

  renderer.setPixelRatio(dpr);
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  if ('outputColorSpace' in renderer && THREE.SRGBColorSpace) {
    renderer.outputColorSpace = THREE.SRGBColorSpace;
  } else if ('outputEncoding' in renderer && THREE.sRGBEncoding) {
    renderer.outputEncoding = THREE.sRGBEncoding;
  }
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.98;

  var scene = new THREE.Scene();
  scene.background = new THREE.Color(0x050a11);
  scene.fog = new THREE.FogExp2(0x050a11, 0.0155);

  var camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.1, 260);

  /* ---------- environment for metal ---------- */
  (function () {
    try {
      var c = document.createElement('canvas');
      c.width = 64; c.height = 32;
      var ctx = c.getContext('2d');
      var g = ctx.createLinearGradient(0, 0, 0, 32);
      g.addColorStop(0, '#0b1a26');
      g.addColorStop(0.42, '#1d4a52');
      g.addColorStop(0.5, '#0d2029');
      g.addColorStop(1, '#03060a');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 32);
      ctx.fillStyle = 'rgba(150,240,232,0.5)';
      ctx.fillRect(0, 13, 64, 2);
      var tex = new THREE.CanvasTexture(c);
      tex.mapping = THREE.EquirectangularReflectionMapping;
      var pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromEquirectangular(tex).texture;
      pmrem.dispose();
      tex.dispose();
    } catch (e) { /* no env: still renders */ }
  })();

  /* ---------- floor ---------- */
  var floorMat = new THREE.ShaderMaterial({
    uniforms: {
      uBase: { value: new THREE.Color(0x050a11) },
      uLine: { value: new THREE.Color(0x1f8f93) }
    },
    vertexShader: [
      'varying vec3 vW;',
      'void main(){',
      '  vec4 wp = modelMatrix * vec4(position, 1.0);',
      '  vW = wp.xyz;',
      '  gl_Position = projectionMatrix * viewMatrix * wp;',
      '}'
    ].join('\n'),
    fragmentShader: [
      'uniform vec3 uBase;',
      'uniform vec3 uLine;',
      'varying vec3 vW;',
      'float lines(vec2 p, float sp, float w){',
      '  vec2 q = abs(fract(p / sp - 0.5) - 0.5) * sp;',
      '  return 1.0 - smoothstep(0.0, w, min(q.x, q.y));',
      '}',
      'void main(){',
      '  vec2 p = vW.xz;',
      '  float g = lines(p, 6.0, 0.045) * 0.7 + lines(p, 1.5, 0.018) * 0.34;',
      '  float dist = length(p - vec2(0.0, -18.0));',
      '  float fade = smoothstep(96.0, 3.0, dist);',
      '  float corridor = smoothstep(9.5, 0.0, abs(p.x));',
      '  vec3 col = uBase;',
      '  col += uLine * g * fade * (0.62 + corridor * 0.7);',
      '  col += uLine * corridor * 0.13 * fade;',
      '  gl_FragColor = vec4(col, 1.0);',
      '}'
    ].join('\n')
  });
  var floor = new THREE.Mesh(new THREE.PlaneGeometry(170, 230), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, -58);
  floor.frustumCulled = false;
  scene.add(floor);

  /* ---------- colonnade ---------- */
  var ROWS = 13, STEP = 4.2, START_Z = 6.0;
  var pillarGeo = new THREE.BoxGeometry(0.2, 9.6, 0.2);
  var pillarMat = new THREE.MeshStandardMaterial({
    color: 0x0b1621, roughness: 0.42, metalness: 0.78, envMapIntensity: 0.85
  });
  var pillars = new THREE.InstancedMesh(pillarGeo, pillarMat, ROWS * 2);
  pillars.frustumCulled = false;
  var mtx = new THREE.Matrix4();
  var k = 0, i, z;
  for (i = 0; i < ROWS; i++) {
    z = START_Z - i * STEP;
    mtx.makeTranslation(-5.4, 4.8, z); pillars.setMatrixAt(k++, mtx);
    mtx.makeTranslation(5.4, 4.8, z); pillars.setMatrixAt(k++, mtx);
  }
  pillars.instanceMatrix.needsUpdate = true;
  scene.add(pillars);

  // glass infill between columns: cheap depth, no shadows
  var glassMat = new THREE.MeshStandardMaterial({
    color: 0x1b5f6a, roughness: 0.12, metalness: 0.55, transparent: true, opacity: 0.075,
    depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.4
  });
  var glassGeo = new THREE.PlaneGeometry(STEP, 9.3);
  var glass = new THREE.InstancedMesh(glassGeo, glassMat, (ROWS - 1) * 2);
  glass.frustumCulled = false;
  var gi = 0;
  for (i = 0; i < ROWS - 1; i++) {
    var gz = START_Z - i * STEP - STEP / 2;
    var rotL = new THREE.Matrix4().makeRotationY(Math.PI / 2);
    var rotR = new THREE.Matrix4().makeRotationY(-Math.PI / 2);
    var trL = new THREE.Matrix4().makeTranslation(-5.4, 4.8, gz);
    var trR = new THREE.Matrix4().makeTranslation(5.4, 4.8, gz);
    glass.setMatrixAt(gi++, trL.multiply(rotL));
    glass.setMatrixAt(gi++, trR.multiply(rotR));
  }
  glass.instanceMatrix.needsUpdate = true;
  scene.add(glass);

  var beamGeo = new THREE.BoxGeometry(11.2, 0.2, 0.32);
  var beams = new THREE.InstancedMesh(beamGeo, pillarMat, ROWS);
  beams.frustumCulled = false;
  for (i = 0; i < ROWS; i++) {
    mtx.makeTranslation(0, 9.55, START_Z - i * STEP);
    beams.setMatrixAt(i, mtx);
  }
  beams.instanceMatrix.needsUpdate = true;
  scene.add(beams);

  /* ---------- floor light strips + soft glow ---------- */
  function glowTexture() {
    var c = document.createElement('canvas');
    c.width = c.height = 128;
    var ctx = c.getContext('2d');
    var g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(140,255,246,0.9)');
    g.addColorStop(0.35, 'rgba(40,200,196,0.35)');
    g.addColorStop(1, 'rgba(5,10,17,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
    var t = new THREE.CanvasTexture(c);
    t.needsUpdate = true;
    return t;
  }
  var glowTex = glowTexture();

  var stripMat = new THREE.MeshBasicMaterial({ color: 0x2fd6cd, fog: true });
  [-5.15, 5.15].forEach(function (x) {
    var strip = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.02, 96), stripMat);
    strip.position.set(x, 0.03, -30);
    scene.add(strip);

    var glow = new THREE.Mesh(
      new THREE.PlaneGeometry(2.4, 96),
      new THREE.MeshBasicMaterial({
        map: glowTex, transparent: true, opacity: 0.42, depthWrite: false,
        blending: THREE.AdditiveBlending, fog: true
      })
    );
    glow.rotation.x = -Math.PI / 2;
    glow.position.set(x, 0.02, -30);
    scene.add(glow);
  });

  /* ---------- the ring ---------- */
  var RING_Z = -34;
  var ring = new THREE.Mesh(
    new THREE.TorusGeometry(4.6, 0.085, 6, 84),
    new THREE.MeshBasicMaterial({ color: 0xa9fff7, transparent: true, opacity: 0.9 })
  );
  ring.position.set(0, 3.0, RING_Z);
  scene.add(ring);

  var ringGlow = new THREE.Mesh(
    new THREE.CircleGeometry(4.55, 40),
    new THREE.MeshBasicMaterial({
      map: glowTex, transparent: true, opacity: 0.32, depthWrite: false,
      blending: THREE.AdditiveBlending, side: THREE.DoubleSide
    })
  );
  ringGlow.position.set(0, 3.0, RING_Z - 0.06);
  scene.add(ringGlow);

  /* ---------- hall beyond the ring ---------- */
  var hallMat = new THREE.MeshStandardMaterial({ color: 0x050d14, roughness: 1.0, metalness: 0.05 });
  [-8.2, 8.2].forEach(function (x) {
    var wall = new THREE.Mesh(new THREE.PlaneGeometry(74, 15), hallMat);
    wall.position.set(x, 6.6, -80);
    wall.rotation.y = x > 0 ? -Math.PI / 2 : Math.PI / 2;
    wall.frustumCulled = false;
    scene.add(wall);
  });

  var panelGeo = new THREE.BoxGeometry(3.4, 0.05, 1.0);
  var panelMat = new THREE.MeshStandardMaterial({
    color: 0x08201f, emissive: 0x1fb9b2, emissiveIntensity: 0.3, roughness: 0.6, metalness: 0.1
  });
  var PANELS = 12;
  var panels = new THREE.InstancedMesh(panelGeo, panelMat, PANELS);
  panels.frustumCulled = false;
  for (i = 0; i < PANELS; i++) {
    var pz = -38 - i * 3.6;
    var px = (i % 2 === 0 ? -1 : 1) * (2.6 + (i % 3) * 1.3);
    mtx.makeTranslation(px, 7.1 + Math.sin(i * 1.7) * 0.85, pz);
    panels.setMatrixAt(i, mtx);
  }
  panels.instanceMatrix.needsUpdate = true;
  scene.add(panels);

  /* ---------- dust ---------- */
  var DUST = window.innerWidth < 820 ? 260 : 420;
  var dustGeo = new THREE.BufferGeometry();
  var dpos = new Float32Array(DUST * 3);
  var dspd = new Float32Array(DUST);
  for (i = 0; i < DUST; i++) {
    dpos[i * 3] = (Math.random() - 0.5) * 17;
    dpos[i * 3 + 1] = Math.random() * 8.5;
    dpos[i * 3 + 2] = 8 - Math.random() * 78;
    dspd[i] = 0.12 + Math.random() * 0.32;
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dpos, 3));
  var dustSprite = (function () {
    var c = document.createElement('canvas');
    c.width = c.height = 64;
    var ctx = c.getContext('2d');
    var g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.35, 'rgba(200,250,248,0.55)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(32, 32, 32, 0, Math.PI * 2); ctx.fill();
    var t = new THREE.CanvasTexture(c);
    t.needsUpdate = true;
    return t;
  })();
  var dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
    color: 0x9fe8e2, size: 0.075, sizeAttenuation: true, transparent: true,
    opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, map: dustSprite
  }));
  dust.frustumCulled = false;
  scene.add(dust);

  /* ---------- lights ---------- */
  scene.add(new THREE.HemisphereLight(0x27465e, 0x04070b, 0.34));
  var key = new THREE.DirectionalLight(0xbfe9ff, 0.32);
  key.position.set(3, 12, 6);
  scene.add(key);

  var tealLight = new THREE.PointLight(0x2fd6cd, 7.5, 30, 2);
  tealLight.position.set(-3.2, 2.2, -6);
  scene.add(tealLight);

  var warmLight = new THREE.PointLight(0xffd6a2, 5.5, 26, 2);
  warmLight.position.set(3.6, 3.0, -22);
  scene.add(warmLight);

  var ringLight = new THREE.PointLight(0x9ffff8, 9, 30, 2);
  ringLight.position.set(0, 3.0, RING_Z + 0.5);
  scene.add(ringLight);

  var hallLight = new THREE.PointLight(0x2ad8cf, 3.2, 30, 2);
  hallLight.position.set(0, 5.0, -52);
  scene.add(hallLight);

  /* ---------- camera path ---------- */
  var posCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.78, 9.6),
    new THREE.Vector3(0.45, 1.9, 3.2),
    new THREE.Vector3(1.5, 2.0, -4.0),
    new THREE.Vector3(0.35, 2.2, -11.0),
    new THREE.Vector3(0, 2.55, -18.5),
    new THREE.Vector3(0, 2.95, -25.5),
    new THREE.Vector3(0, 3.05, -31.4),
    new THREE.Vector3(0, 3.1, -38.0),
    new THREE.Vector3(0, 3.35, -46.0),
    new THREE.Vector3(0, 3.6, -54.0)
  ], false, 'catmullrom', 0.4);

  var lookCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.5, -4.0),
    new THREE.Vector3(0, 1.5, -9.0),
    new THREE.Vector3(0, 1.55, -14.0),
    new THREE.Vector3(0, 1.65, -20.0),
    new THREE.Vector3(0, 1.75, -26.0),
    new THREE.Vector3(0, 2.2, -31.0),
    new THREE.Vector3(0, 3.0, -34.5),
    new THREE.Vector3(0, 3.2, -44.0),
    new THREE.Vector3(0, 3.4, -56.0),
    new THREE.Vector3(0, 3.6, -66.0)
  ], false, 'catmullrom', 0.4);

  var camPos = new THREE.Vector3();
  var camLook = new THREE.Vector3();
  var tmpV = new THREE.Vector3();

  /* ---------- scroll -> path parameter ---------- */
  var smoothY = window.pageYOffset || 0;
  var targetY = smoothY;
  var vh = window.innerHeight;

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  function scrollToU(y) {
    var a = vh * 1.00;   // hero flight
    var b = vh * 1.70;   // through the ring
    var c = vh * 3.60;   // hall drift
    if (y <= a) return 0.44 * (y / a);
    if (y <= a + b) return 0.44 + 0.38 * ((y - a) / b);
    return 0.82 + 0.18 * clamp((y - a - b) / c, 0, 1);
  }

  var mouseX = 0, mouseY = 0, mX = 0, mY = 0;
  if (!reduce) {
    window.addEventListener('mousemove', function (e) {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });
  }

  function pose(u, t) {
    posCurve.getPointAt(clamp(u, 0, 1), camPos);
    lookCurve.getPointAt(clamp(u, 0, 1), camLook);
    if (!reduce) {
      mX += (mouseX - mX) * 0.05;
      mY += (mouseY - mY) * 0.05;
      camPos.x += mX * 0.55 + Math.sin(t * 0.00042) * 0.05;
      camPos.y += -mY * 0.22 + Math.sin(t * 0.00031 + 1.4) * 0.035;
    }
    camera.position.copy(camPos);
    tmpV.copy(camLook);
    camera.lookAt(tmpV);
  }

  function renderFrame(t) {
    pose(scrollToU(smoothY), t);
    if (flashEl && !reduce) {
      var d = Math.abs(camera.position.z - RING_Z);
      var f = d < 2.4 ? Math.pow(1 - d / 2.4, 1.6) : 0;
      flashEl.style.opacity = (f * 0.85).toFixed(3);
    }
    renderer.render(scene, camera);
  }

  /* ---------- loop ---------- */
  var running = true, last = 0, rafId = 0;
  var ftSamples = [], degraded = false;

  function degrade() {
    if (degraded) return;
    degraded = true;
    renderer.setPixelRatio(1);
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    dust.visible = false;
    pillars.count = Math.min(pillars.count, ROWS);
    beams.visible = false;
    scene.fog.density = 0.019;
  }

  function tick(t) {
    rafId = requestAnimationFrame(tick);
    if (!running) return;
    if (last) {
      var dt = t - last;
      if (ftSamples.length < 90) {
        ftSamples.push(dt);
        if (ftSamples.length === 90) {
          var sum = 0;
          for (var j = 0; j < ftSamples.length; j++) sum += ftSamples[j];
          if (sum / ftSamples.length > 24) degrade();
        }
      }
    }
    last = t;

    smoothY += (targetY - smoothY) * 0.12;

    // dust drift
    var arr = dustGeo.attributes.position.array;
    for (var n = 0; n < DUST; n++) {
      arr[n * 3 + 1] += dspd[n] * 0.006;
      if (arr[n * 3 + 1] > 9.2) arr[n * 3 + 1] = -0.4;
    }
    dustGeo.attributes.position.needsUpdate = true;

    // slow breathing light
    tealLight.intensity = 7.2 + Math.sin(t * 0.0008) * 1.3;
    panels.rotation.y = Math.sin(t * 0.0002) * 0.015;

    renderFrame(t);
  }

  function onScroll() { targetY = window.pageYOffset || 0; }
  function onResize() {
    vh = window.innerHeight;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    if (reduce) renderFrame(0);
  }
  function onVisibility() {
    running = !document.hidden;
    if (running) last = 0;
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize);
  document.addEventListener('visibilitychange', onVisibility);

  if (reduce) {
    // one static frame, re-drawn on resize only
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    pose(0, 0);
    renderer.render(scene, camera);
  } else {
    rafId = requestAnimationFrame(tick);
  }

  window.addEventListener('pagehide', function () { cancelAnimationFrame(rafId); });
})();
