#!/usr/bin/env node
// Compila en el servidor del simulador el código de cada proyecto de partida
// MODUVA y falla (código 1) si alguno no compila.
//
//   node scripts/compile-moduva-examples.mjs <urlBase> [--only moduva-mco-02-l03,...]
//
// Lee los ejemplos de frontend/src/moduva/examples-moduva.ts (Node 22 quita los
// tipos al importar). La primera compilación ESP32 en un servidor nuevo puede
// agotar el límite de 600 s de ESP-IDF: se reintenta hasta 4 veces, porque la
// compilación parcial se conserva.
import { pathToFileURL } from 'node:url';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const base = (process.argv[2] ?? '').replace(/\/$/, '');
if (!base.startsWith('http')) {
  console.error('Uso: node scripts/compile-moduva-examples.mjs <urlBase> [--only id1,id2]');
  process.exit(2);
}
const soloArg = process.argv.indexOf('--only');
const solo = soloArg >= 0 ? new Set(process.argv[soloArg + 1].split(',')) : null;

const { moduvaExamples } = await import(
  pathToFileURL(resolve(AQUI, '../frontend/src/moduva/examples-moduva.ts')).href
);

const FQBN = { 'arduino-uno': 'arduino:avr:uno', esp32: 'esp32:esp32:esp32' };
const pausa = ms => new Promise(r => setTimeout(r, ms));

async function instalarLibreria(nombre) {
  const r = await fetch(`${base}/api/libraries/install`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: nombre }),
  });
  if (!r.ok) throw new Error(`No se pudo instalar la librería ${nombre}: ${r.status}`);
}

async function compilarUna(ejemplo) {
  const files = ejemplo.files ?? [{ name: 'sketch.ino', content: ejemplo.code }];
  const cuerpo = { files, board_fqbn: FQBN[ejemplo.boardType] };
  if (ejemplo.libraries?.length) cuerpo.libraries = ejemplo.libraries;
  const inicio = await fetch(`${base}/api/compile/start`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(cuerpo),
  });
  if (!inicio.ok) throw new Error(`compile/start ${inicio.status}: ${await inicio.text()}`);
  const { job_id: job } = await inicio.json();
  for (;;) {
    await pausa(1500);
    const estado = await (await fetch(`${base}/api/compile/status/${job}`)).json();
    if (estado.state === 'done' || estado.state === 'error') {
      const ok = estado.state === 'done' && estado.result?.success === true;
      const detalle = (estado.error || [estado.result?.error, estado.result?.stderr].filter(Boolean).join(' | ')).toString();
      return { ok, detalle };
    }
  }
}

let fallos = 0;
for (const ejemplo of moduvaExamples) {
  if (solo && !solo.has(ejemplo.id)) continue;
  const t0 = Date.now();
  let resultado = { ok: false, detalle: 'sin intentar' };
  try {
    for (const lib of ejemplo.libraries ?? []) await instalarLibreria(lib);
    for (let intento = 1; intento <= 4; intento++) {
      resultado = await compilarUna(ejemplo);
      if (resultado.ok || !/timed out/i.test(resultado.detalle)) break;
      console.log(`  ${ejemplo.id}: ESP-IDF agotó el tiempo, reintento ${intento}/4 (la caché parcial se conserva)`);
    }
  } catch (e) {
    resultado = { ok: false, detalle: e.message };
  }
  const seg = ((Date.now() - t0) / 1000).toFixed(1);
  console.log(`${resultado.ok ? 'OK   ' : 'FALLA'} ${ejemplo.id} (${seg} s)${resultado.ok ? '' : '\n      ' + resultado.detalle.slice(0, 400)}`);
  if (!resultado.ok) fallos++;
}
console.log(fallos === 0 ? 'Todos los ejemplos compilan.' : `${fallos} ejemplo(s) no compilan.`);
process.exit(fallos === 0 ? 0 : 1);
