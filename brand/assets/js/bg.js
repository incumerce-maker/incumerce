/* STUDIO BLACKOUT — ambient Three.js backdrop: slow star field + rising embers, pointer parallax. */
import * as THREE from 'three';

const canvas = document.getElementById('bg');
if (canvas) bootstrap();

function softDisc() {
  const s = 64;
  const c = document.createElement('canvas');
  c.width = c.height = s;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.22, 'rgba(255,255,255,.86)');
  g.addColorStop(0.58, 'rgba(255,255,255,.24)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  const tex = new THREE.CanvasTexture(c);
  if ('colorSpace' in tex) tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function bootstrap() {
  let reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'low-power' });
  } catch (e) {
    canvas.style.display = 'none';
    return;
  }
  renderer.setClearColor(0x000000, 0);

  canvas.addEventListener('webglcontextlost', function (ev) {
    ev.preventDefault();
    canvas.style.display = 'none';
  });

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 240);
  camera.position.set(0, 0, 24);

  const disc = softDisc();
  const rnd = (a, b) => a + Math.random() * (b - a);
  const smallScreen = Math.min(window.innerWidth, window.innerHeight) < 620;

  /* ---------------- stars ---------------- */
  const STAR_COUNT = smallScreen ? 640 : 1350;
  const starPos = new Float32Array(STAR_COUNT * 3);
  const starCol = new Float32Array(STAR_COUNT * 3);
  const cool = [new THREE.Color(0xffffff), new THREE.Color(0xd6e1ff), new THREE.Color(0x9fb9ff)];
  const warm = [new THREE.Color(0xf6e3c4), new THREE.Color(0xe7b25f)];
  const tc = new THREE.Color();
  for (let i = 0; i < STAR_COUNT; i++) {
    starPos[i * 3] = rnd(-58, 58);
    starPos[i * 3 + 1] = rnd(-34, 34);
    starPos[i * 3 + 2] = rnd(-72, 8);
    tc.copy(Math.random() < 0.78 ? cool[(Math.random() * cool.length) | 0] : warm[(Math.random() * warm.length) | 0]);
    const b = rnd(0.28, 1);
    starCol[i * 3] = tc.r * b;
    starCol[i * 3 + 1] = tc.g * b;
    starCol[i * 3 + 2] = tc.b * b;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
  const starMat = new THREE.PointsMaterial({
    size: 0.17,
    map: disc,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  /* ---------------- embers ---------------- */
  const EMBER_COUNT = smallScreen ? 44 : 92;
  const embPos = new Float32Array(EMBER_COUNT * 3);
  const embCol = new Float32Array(EMBER_COUNT * 3);
  const embSpeed = new Float32Array(EMBER_COUNT);
  const embPhase = new Float32Array(EMBER_COUNT);
  const embAmp = new Float32Array(EMBER_COUNT);
  const ecols = [new THREE.Color(0xffb057), new THREE.Color(0xff7a4a), new THREE.Color(0xf6d9a6)];
  for (let i = 0; i < EMBER_COUNT; i++) {
    embPos[i * 3] = rnd(-24, 24);
    embPos[i * 3 + 1] = rnd(-20, 20);
    embPos[i * 3 + 2] = rnd(-16, 8);
    tc.copy(ecols[(Math.random() * ecols.length) | 0]);
    const b = rnd(0.35, 0.95);
    embCol[i * 3] = tc.r * b;
    embCol[i * 3 + 1] = tc.g * b;
    embCol[i * 3 + 2] = tc.b * b;
    embSpeed[i] = rnd(0.22, 0.85);
    embPhase[i] = rnd(0, Math.PI * 2);
    embAmp[i] = rnd(0.25, 0.9);
  }
  const embGeo = new THREE.BufferGeometry();
  embGeo.setAttribute('position', new THREE.BufferAttribute(embPos, 3));
  embGeo.setAttribute('color', new THREE.BufferAttribute(embCol, 3));
  const embMat = new THREE.PointsMaterial({
    size: 0.42,
    map: disc,
    vertexColors: true,
    transparent: true,
    opacity: 0.82,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true
  });
  const embers = new THREE.Points(embGeo, embMat);
  scene.add(embers);

  /* ---------------- layout ---------------- */
  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, smallScreen ? 1.75 : 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(1, h);
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  if (reduce) {
    renderer.render(scene, camera);
    window.addEventListener('resize', function () { renderer.render(scene, camera); });
    return;
  }

  /* ---------------- interaction ---------------- */
  const pointer = { x: 0, y: 0 };
  const cam = { x: 0, y: 0, z: 24 };
  let scrollSmooth = 0;

  window.addEventListener('pointermove', function (e) {
    pointer.x = (e.clientX / window.innerWidth - 0.5) * 2;
    pointer.y = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });
  window.addEventListener('pointerleave', function () { pointer.x = 0; pointer.y = 0; });
  document.addEventListener('mouseleave', function () { pointer.x = 0; pointer.y = 0; });

  /* ---------------- loop ---------------- */
  let raf = 0;
  let last = performance.now();
  let time = 0;

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
    last = now;
    time += dt;

    /* pointer parallax (eased) */
    const k = Math.min(1, dt * 2.2);
    cam.x += (pointer.x * 2.4 - cam.x) * k;
    cam.y += (-pointer.y * 1.5 - cam.y) * k;

    /* gentle scroll response */
    const doc = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const sp = Math.min(1, Math.max(0, (window.scrollY || 0) / doc));
    scrollSmooth += (sp - scrollSmooth) * Math.min(1, dt * 3);
    cam.z = 24 + scrollSmooth * 4.5;

    camera.position.set(cam.x, cam.y, cam.z);
    camera.lookAt(0, -scrollSmooth * 1.4, 0);

    /* stars: slow drift */
    stars.rotation.y = time * 0.011;
    stars.rotation.x = Math.sin(time * 0.045) * 0.035;
    starMat.opacity = 0.86 + Math.sin(time * 0.6) * 0.05;

    /* embers: rise and sway, wrap around */
    const arr = embGeo.attributes.position.array;
    for (let i = 0; i < EMBER_COUNT; i++) {
      const iy = i * 3 + 1;
      arr[iy] += embSpeed[i] * dt;
      if (arr[iy] > 20) arr[iy] = -20;
      arr[i * 3] += Math.sin(time * 0.45 + embPhase[i]) * embAmp[i] * dt * 0.55;
      arr[i * 3 + 2] += Math.cos(time * 0.3 + embPhase[i]) * dt * 0.18;
    }
    embGeo.attributes.position.needsUpdate = true;
    embers.rotation.y = Math.sin(time * 0.06) * 0.06;

    renderer.render(scene, camera);
  }

  raf = requestAnimationFrame(function (now) { last = now; frame(now); });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      cancelAnimationFrame(raf);
      raf = 0;
    } else if (!raf) {
      last = performance.now();
      raf = requestAnimationFrame(function (now) { last = now; frame(now); });
    }
  });
}
