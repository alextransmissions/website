import * as THREE from 'three';

const YELLOW = 0xf9cf12;

// Cámara del hero. La imagen fija del modelo (poster) se genera con estos mismos valores.
export const CAMERA = { fov: 30, pos: [0, 0.4, 11] };

/** Tono, reflejos del estudio y luces: blanca de frente y contraluz amarillo, como el branding. */
export function setupLook(renderer, scene) {
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(studioEnvironment(), 0.02).texture;
  scene.environmentIntensity = 1;
  const light = (color, intensity, pos) => {
    const l = new THREE.DirectionalLight(color, intensity);
    l.position.set(...pos);
    scene.add(l);
  };
  light(0xffffff, 0.9, [4, 5, 6]);
  light(YELLOW, 2.2, [-6, 2, -5]);
  light(YELLOW, 0.3, [0, -4, 3]);
}

/* ---------------- Estudio y material ----------------
   El modelo no trae texturas ni UVs, así que el "metal" sale de dos cosas:
   1) un estudio de fotografía virtual (softboxes) que da los reflejos y
   2) ruido procedural en el shader: grano de fundición y manchas de desgaste. */

export function studioEnvironment() {
  const env = new THREE.Scene();
  const room = new THREE.Mesh(
    new THREE.BoxGeometry(30, 18, 30),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.03, 0.03, 0.035), side: THREE.BackSide }),
  );
  env.add(room);
  const panel = (w, h, color, intensity, pos, look) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide }),
    );
    m.position.set(...pos);
    m.lookAt(...look);
    env.add(m);
  };
  panel(14, 5, 0xffffff, 6, [0, 8.5, 2], [0, 0, 0]);        // softbox cenital
  panel(2, 12, 0xffffff, 9, [-11, 1, 4], [0, 0, 0]);        // tira izquierda
  panel(2, 12, 0xffffff, 7, [11, 1, 2], [0, 0, 0]);         // tira derecha
  panel(10, 3, 0xffffff, 2.5, [0, 2, 13], [0, 0, 0]);       // relleno frontal suave
  panel(12, 2.2, YELLOW, 2.2, [-4, -2, -13], [0, 0, 0]);      // contraluz amarillo de la marca
  panel(30, 30, 0x1a1a1a, 1, [0, -8.9, 0], [0, 0, 0]);      // piso oscuro
  return env;
}

export function castAluminum() {
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0xb9bdc1,
    metalness: 1,
    roughness: 0.52,
    side: THREE.DoubleSide,
  });
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vObjPos;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvObjPos = position;');

    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
varying vec3 vObjPos;
float h3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float vnoise(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm(vec3 p) { float a = 0.5, s = 0.0; for (int k = 0; k < 4; k++) { s += a * vnoise(p); p *= 2.03; a *= 0.5; } return s; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
float blotch = fbm(vObjPos * 3.5);
float grain = vnoise(vObjPos * 90.0);
diffuseColor.rgb *= 0.82 + 0.22 * blotch + 0.06 * grain;`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
roughnessFactor = clamp(roughnessFactor + (blotch - 0.5) * 0.32 + (grain - 0.5) * 0.06, 0.4, 0.8);`);
  };
  return mat;
}

/** Usa el material del modelo si trae texturas reales; si no, el aluminio procedural. */
const ENV_INTENSITY = 1.2;
export function applyMaterial(model) {
  let fallback;
  model.traverse((o) => {
    if (!o.isMesh) return;
    const m = o.material;
    if (m && (m.map || m.normalMap)) {
      // El modelo trae sus propios materiales (acero, bronce, dorado, aluminio fundido...)
      // con color, relieve, rugosidad y oclusión. Se respetan; sólo se ajusta cuánto refleja el estudio.
      m.envMapIntensity = ENV_INTENSITY;
      m.needsUpdate = true;
      return;
    }
    o.material = fallback ??= castAluminum();
  });
}
