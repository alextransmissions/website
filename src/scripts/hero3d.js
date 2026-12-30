import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { setupLook, applyMaterial, CAMERA } from './metal.js';
import { runIntro } from './intro.js';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = () => window.innerWidth <= 720;
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const lerp = (a, b, t) => a + (b - a) * t;

/* ---------------- UI básico ---------------- */
document.documentElement.classList.add('js'); // las animaciones de entrada sólo se activan si este script corre
runIntro();
const introDone = window.__introDone ?? Promise.resolve();

const nav = document.getElementById('nav');
const stage = document.querySelector('.stage');
const slides = [...document.querySelectorAll('.slide')];
const dots = [...document.querySelectorAll('.progress__dot')];
const hint = document.querySelector('.scroll-hint');
const tear = document.querySelector('.tear');
const glow = document.querySelector('.stage__glow');

const poster = document.getElementById('poster');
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
  poster?.classList.toggle('is-away', progress > 0.04);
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
// Dónde y de qué tamaño va el modelo al inicio del hero (progress = 0).
// En pantallas más angostas que 16:10 (tablet vertical) se achica para que no se salga por los lados.
const MODEL_YAW = -Math.PI / 2;
const restPose = (mobile) => {
  if (mobile) return { x: 0, y: 1.15, s: 0.52 };
  const f = Math.min(1, window.innerWidth / window.innerHeight / 1.6);
  return { x: 1.75 * Math.max(0.8, f), y: -0.1, s: Math.max(0.6, f) };
};

// La imagen fija (poster) se renderizó con la misma cámara y el pivote en el centro del cuadro.
// Aquí se coloca para que coincida con donde va a aparecer el modelo 3D.
function placePoster() {
  if (!poster) return;
  const h = stage.querySelector('.stage__sticky').clientHeight, w = window.innerWidth;
  const ppu = h / (2 * CAMERA.pos[2] * Math.tan((CAMERA.fov * Math.PI) / 360)); // pixeles por unidad 3D
  const { x, y, s } = restPose(isMobile());
  const camY = CAMERA.pos[1];
  poster.style.width = poster.style.height = `${h * s}px`;
  poster.style.left = `${w / 2 + x * ppu}px`;
  poster.style.top = `${h / 2 + (camY - y - camY * s) * ppu}px`;
}
placePoster();
window.addEventListener('resize', placePoster);
const canvas = document.getElementById('gl');
const loaderEl = document.getElementById('loader');

function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch { return false; }
}

if (webglAvailable()) initScene();
else { loaderEl.classList.add('is-done'); dispatchEvent(new Event('model:ready')); }

function initScene() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));

  const scene = new THREE.Scene();
  setupLook(renderer, scene);

  const camera = new THREE.PerspectiveCamera(CAMERA.fov, 1, 0.1, 100);
  camera.position.set(...CAMERA.pos);

  const pivot = new THREE.Group();   // posición en pantalla
  const spinner = new THREE.Group(); // rotación
  pivot.add(spinner);
  scene.add(pivot);


  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  // El modelo viene comprimido con Draco; el decodificador (wasm, ~250 KB) se sirve desde /draco/.
  const draco = new DRACOLoader().setDecoderPath('/draco/').setDecoderConfig({ type: 'wasm' });
  loader.setDRACOLoader(draco);
  const onModel = (gltf) => {
    const model = gltf.scene;
    applyMaterial(model);
    // Este modelo viene a lo largo del eje Z (de frente se ve sólo el convertidor).
    // Se acuesta de lado para que se vea completa, con el convertidor a la izquierda.
    model.rotation.y = MODEL_YAW;
    model.updateMatrixWorld(true);

    // centrar y escalar
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    model.position.sub(center);
    const holder = new THREE.Group();
    holder.add(model);
    holder.scale.setScalar(3.7 / Math.max(size.x, size.y, size.z));
    spinner.add(holder);

    dispatchEvent(new Event('model:ready'));
    introDone.then(() => {
      loaderEl.classList.add('is-done');
      idleStart = clock.elapsedTime;
      // Si el poster está a la vista, el modelo aparece encima en la misma pose (sin giro) y el poster se desvanece.
      const posterShown = poster && poster.complete && poster.naturalWidth && !poster.classList.contains('is-away');
      if (posterShown) {
        intro = 1;
        canvas.classList.add('is-fading');
        requestAnimationFrame(() => requestAnimationFrame(() => {
          canvas.classList.remove('is-fading');
          poster.classList.add('is-done');
        }));
      } else {
        intro = 0;
        poster?.classList.add('is-done');
      }
      ready = snap = true;
    });
  };
  const onError = (err) => {
    console.error('Modelo 3D:', err);
    loaderEl.querySelector('small').textContent = loaderEl.dataset.error;
    loaderEl.classList.add('is-error');
    dispatchEvent(new Event('model:ready')); // que el intro no se quede esperando
  };
  const onProgress = (e) => {
    if (e.lengthComputable && e.total) dispatchEvent(new CustomEvent('model:progress', { detail: e.loaded / e.total }));
  };

  loader.load('/assets/transmission.glb', onModel, onProgress, onError);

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
  let idleStart = 0, ready = false, snap = false;
  const clock = new THREE.Clock();

  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 0.05);
    if (!visible || !ready) return;

    const mobile = isMobile();
    const p = progress;

    // izquierda/derecha según el slide: 0 derecha, 1 izquierda, 2 derecha
    const side = Math.cos(p * Math.PI * 2);
    const rest = restPose(mobile);
    const tx = rest.x * side;
    const ty = rest.y;
    const ts = rest.s * (mobile ? 1 : 1 + Math.sin(p * Math.PI) * 0.12);

    // Da dos vueltas completas a lo largo del hero (una por cada cambio de slide).
    // Como el modelo es un corte abierto de un solo lado, las vueltas están medidas para que
    // en cada slide termine con los engranes de frente: slide 1 a la derecha (-0.6), slide 2 a la izquierda (+0.55).
    const idle = reduceMotion ? 0 : Math.sin((clock.elapsedTime - idleStart) * 0.5) * 0.12;
    const spin = reduceMotion ? 0 : p * Math.PI * 4;
    const tRy = -0.6 + 1.15 * (1 - Math.cos(p * Math.PI * 2)) / 2 + spin + idle + (mobile ? 0 : mouse.x * 0.25);
    const tRx = 0.18 + Math.sin(p * Math.PI) * 0.25 + (mobile ? 0 : mouse.y * 0.12);

    // al aparecer, el modelo arranca justo en su pose (la misma del poster), sin deslizarse
    const k = snap ? 1 : 1 - Math.pow(0.0015, dt); // suavizado independiente del framerate
    snap = false;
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
