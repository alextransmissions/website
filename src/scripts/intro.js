/* Intro de arrancón: 0 → 100 mph, cinco marchas.
   - El velocímetro no pasa de lo que lleva descargado el modelo 3D, así que el intro
     también funciona como pantalla de carga (si el internet está lento, se queda "acelerando" en quinta).
   - Se muestra una vez por sesión, nunca con "reducir movimiento", y se puede saltar con clic o tecla.
   - Al salir resuelve window.__introDone para que el hero arranque su animación. */

const root = document.documentElement;
const el = document.getElementById('intro');

// tramos de cada marcha (mph) y qué tan fuerte jala cada una (mph por segundo)
const GEARS = [
  { to: 18, accel: 78 },
  { to: 38, accel: 62 },
  { to: 60, accel: 52 },
  { to: 82, accel: 44 },
  { to: 100, accel: 38 },
];
const SHIFT_TIME = 0.13; // segundos sin acelerar mientras entra la siguiente marcha
const MAX_WAIT = 6;      // pase lo que pase, a los 6 s se quita

export function runIntro() {
  window.__introAlive = true;
  if (!el || !root.classList.contains('intro-on')) { window.__introEnd?.(); return; }

  const speedEl = document.getElementById('intro-speed');
  const gearEl = document.getElementById('intro-gear');
  const statusEl = document.getElementById('intro-status');
  const fill = el.querySelector('.gauge__fill');
  const segs = [...document.querySelectorAll('#intro-rpm span')];
  const streaks = [...el.querySelectorAll('.intro__streaks i')];
  const steps = JSON.parse(el.dataset.steps);

  let loaded = 0;       // 0..1 de la descarga del modelo
  let ready = false;
  addEventListener('model:progress', (e) => { loaded = Math.max(loaded, e.detail); });
  addEventListener('model:ready', () => { ready = true; loaded = 1; });

  let v = 0, gear = 0, shifting = 0, shake = 0, t = 0, dist = 0, finished = false;
  let last = performance.now();

  const finish = () => {
    if (finished) return;
    finished = true;
    speedEl.textContent = '100';
    el.style.setProperty('--v', '1');
    fill.style.strokeDasharray = '100 100';
    statusEl.textContent = el.dataset.go;
    el.classList.add('is-go');
    try { sessionStorage.setItem('alex-intro', '1'); } catch {}
    setTimeout(() => {
      el.classList.add('is-leaving');
      window.__introEnd?.();
      setTimeout(() => { root.classList.remove('intro-on'); el.remove(); }, 900);
    }, 380);
  };
  const skip = () => { v = 100; finish(); };
  el.addEventListener('click', skip);
  addEventListener('keydown', skip, { once: true });

  function frame(now) {
    if (finished) return;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    t += dt;

    // tope de velocidad según lo descargado; con el modelo listo (o tiempo agotado) se va hasta 100
    const cap = ready || t > MAX_WAIT ? 100 : 30 + 68 * loaded;
    const g = GEARS[gear];
    if (shifting > 0) {
      shifting -= dt;
    } else if (v < cap) {
      v = Math.min(v + g.accel * dt, g.to, cap);
      if (v >= g.to && gear < GEARS.length - 1) {
        gear++;
        shifting = SHIFT_TIME;
        shake = 1;
        gearEl.textContent = String(gear + 1);
        statusEl.textContent = steps[gear];
        el.classList.remove('is-shift'); void el.offsetWidth; el.classList.add('is-shift');
      }
    }
    if (v >= 100) { finish(); return; }

    // rpm: sube dentro de cada marcha, cae al meter la siguiente; si está esperando al modelo, "acelera en vacío"
    const from = gear ? GEARS[gear - 1].to : 0;
    let rpm = 0.25 + 0.72 * ((v - from) / (GEARS[gear].to - from));
    if (shifting > 0) rpm *= 0.6;
    if (v >= cap) rpm = 0.82 + Math.sin(t * 22) * 0.08;
    const lit = Math.round(rpm * segs.length);
    segs.forEach((s, i) => s.classList.toggle('on', i < lit));

    shake *= Math.pow(0.002, dt);
    el.style.setProperty('--v', (v / 100).toFixed(4));
    el.style.setProperty('--shake', (shake * (Math.random() - 0.5) * 6).toFixed(2) + 'px');
    speedEl.textContent = String(Math.floor(v));
    fill.style.strokeDasharray = `${v.toFixed(2)} 100`;

    // líneas de velocidad: se recorren más rápido entre más mph
    dist += (120 + v * 38) * dt;
    streaks.forEach((s, i) => { s.style.transform = `translateX(${-((dist * (0.6 + i * 0.17)) % 2600)}px)`; });

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
