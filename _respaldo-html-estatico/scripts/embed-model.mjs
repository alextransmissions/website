// Copia del modelo en base64 para que el sitio funcione al abrir index.html con doble clic (file://).
// En un servidor normal se usa el .glb directamente y este archivo no se descarga.
import { readFileSync, writeFileSync } from 'node:fs';
const b64 = readFileSync('assets/transmission.glb').toString('base64');
writeFileSync('assets/transmission.glb.js', `window.__ALEX_MODEL__="${b64}";\n`);
console.log('assets/transmission.glb.js', (b64.length / 1e6).toFixed(2), 'MB');
