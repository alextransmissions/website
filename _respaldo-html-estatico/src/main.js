import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

const YELLOW = 0xf9cf12;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = () => window.innerWidth <= 720;
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const lerp = (a, b, t) => a + (b - a) * t;

/* ---------------- UI básico ---------------- */
document.documentElement.classList.add('js'); // las animaciones de entrada sólo se activan si este script corre
document.getElementById('year').textContent = new Date().getFullYear();

const nav = document.getElementById('nav');
const stage = document.querySelector('.stage');
const slides = [...document.querySelectorAll('.slide')];
const dots = [...document.querySelectorAll('.progress__dot')];
const hint = document.querySelector('.scroll-hint');
const tear = document.querySelector('.tear');
const glow = document.querySelector('.stage__glow');

let progress = 0; // 0..1 a lo largo del hero
let activeSlide = 0;

function onScroll() {
  nav.classList.toggle('is-solid', window.scrollY > 40);

  const r = stage.getBoundingClientRect();
  const total = r.height - window.innerHeight;
  progress = clamp01(-r.top / total);

  const idx = Math.min(slides.length - 1, Math.floor(progress * slides.length * 0.999));
  if (idx !== activeSlide) {
    slides[activeSlide].classList.remove('is-active');
    dots[activeSlide]?.classList.remove('is-active');
    slides[idx].classList.add('is-active');
    dots[idx]?.classList.add('is-active');
    activeSlide = idx;
  }
  hint.classList.toggle('is-hidden', progress > 0.03);
  tear.style.setProperty('--tear', String(1 - Math.min(progress * 3, 1) * 0.35));
  glow.style.setProperty('--gx', activeSlide === 1 ? '30%' : '70%');
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

const io = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }
}, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

/* ---------------- Escena 3D ---------------- */
const canvas = document.getElementById('gl');
const loaderEl = document.getElementById('loader');

function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch { return false; }
}

if (webglAvailable()) initScene();
else loaderEl.classList.add('is-done');

function initScene() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.85;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.75;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0.4, 11);

  // Luces: blanca de frente y un contraluz amarillo, como el branding
  const key = new THREE.DirectionalLight(0xffffff, 1.4);
  key.position.set(4, 5, 6);
  scene.add(key);
  const rim = new THREE.DirectionalLight(YELLOW, 6);
  rim.position.set(-6, 2, -5);
  scene.add(rim);
  const fill = new THREE.DirectionalLight(YELLOW, 0.8);
  fill.position.set(0, -4, 3);
  scene.add(fill);

  const pivot = new THREE.Group();   // posición en pantalla
  const spinner = new THREE.Group(); // rotación
  pivot.add(spinner);
  scene.add(pivot);

  const metal = new THREE.MeshPhysicalMaterial({
    color: 0xa7adb3,
    metalness: 1,
    roughness: 0.38,
    clearcoat: 0.4,
    clearcoatRoughness: 0.25,
    side: THREE.DoubleSide,
  });

  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const onModel = (gltf) => {
    const model = gltf.scene;
    model.traverse((o) => { if (o.isMesh) o.material = metal; });

    // centrar y escalar
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    model.position.sub(center);
    const holder = new THREE.Group();
    holder.add(model);
    holder.scale.setScalar(3.7 / Math.max(size.x, size.y, size.z));
    spinner.add(holder);

    loaderEl.classList.add('is-done');
    intro = 0;
  };
  const onError = (err) => {
    console.error('Modelo 3D:', err);
    loaderEl.querySelector('small').textContent = 'No se pudo cargar el modelo';
  };

  if (location.protocol === 'file:') {
    // Abierto con doble clic: el navegador no deja leer el .glb, se usa la copia embebida
    const tag = document.createElement('script');
    tag.src = 'assets/transmission.glb.js';
    tag.onload = () => {
      const bin = Uint8Array.from(atob(window.__ALEX_MODEL__), (c) => c.charCodeAt(0));
      loader.parse(bin.buffer, '', onModel, onError);
    };
    tag.onerror = onError;
    document.head.appendChild(tag);
  } else {
    loader.load('assets/transmission.glb', onModel, undefined, onError);
  }

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();

  // inclinación con el mouse
  const mouse = { x: 0, y: 0 };
  window.addEventListener('pointermove', (e) => {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  // sólo renderizar cuando el hero está en pantalla
  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0 }).observe(stage);

  const state = { x: 0, y: 0, ry: 0, rx: 0, s: 1 };
  let intro = -1; // -1 = esperando modelo
  const clock = new THREE.Clock();

  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 0.05);
    if (!visible) return;

    const mobile = isMobile();
    const p = progress;

    // izquierda/derecha según el slide: 0 derecha, 1 izquierda, 2 derecha
    const side = Math.cos(p * Math.PI * 2);
    const tx = mobile ? 0 : side * 1.75;
    const ty = mobile ? 1.05 : -0.1;
    const ts = mobile ? 0.6 : 1 + Math.sin(p * Math.PI) * 0.12;

    const idle = reduceMotion ? 0 : clock.elapsedTime * 0.12;
    const tRy = -0.6 + p * Math.PI * 2.2 + idle + (mobile ? 0 : mouse.x * 0.25);
    const tRx = 0.18 + Math.sin(p * Math.PI) * 0.25 + (mobile ? 0 : mouse.y * 0.12);

    const k = 1 - Math.pow(0.0015, dt); // suavizado independiente del framerate
    state.x = lerp(state.x, tx, k);
    state.y = lerp(state.y, ty, k);
    state.s = lerp(state.s, ts, k);
    state.ry = lerp(state.ry, tRy, k);
    state.rx = lerp(state.rx, tRx, k);

    // entrada del modelo: crece y gira al cargar
    let introScale = 1, introSpin = 0;
    if (intro >= 0 && intro < 1) {
      intro = Math.min(1, intro + dt / (reduceMotion ? 0.01 : 1.4));
      const e = 1 - Math.pow(1 - intro, 3);
      introScale = 0.6 + 0.4 * e;
      introSpin = (1 - e) * -2.2;
    }

    pivot.position.set(state.x, state.y, 0);
    pivot.scale.setScalar(state.s * introScale);
    spinner.rotation.set(state.rx, state.ry + introSpin, 0);

    renderer.render(scene, camera);
  });
}
