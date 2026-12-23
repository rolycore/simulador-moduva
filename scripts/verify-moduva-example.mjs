#!/usr/bin/env node
// Abre un proyecto MODUVA en un Chrome sin ventana, deja correr la simulación y
// muestrea lo que se ve: LED (encendido/apagado), ángulo de servos y texto de la
// página (el Monitor Serial, si está visible). Sirve para la revisión manual de
// cada proyecto cuando no hay un navegador interactivo.
//
//   node scripts/verify-moduva-example.mjs <urlBase> <id> [--seconds 12] [--every 500]
//        [--set <componenteId>.<propiedad>=<valor> ...] [--shot ruta.png]
//
// --set cambia una propiedad de un componente a los 4 s (por ejemplo
//   --set sensor.distance=8 para acercar el HC-SR04).
// CHROME_PATH apunta al ejecutable; por omisión usa el chrome-headless-shell de Playwright.

import { spawn } from 'node:child_process';
import { mkdtempSync, readdirSync, existsSync, writeFileSync } from 'node:fs';
import { tmpdir, homedir } from 'node:os';
import { join } from 'node:path';

const args = process.argv.slice(2);
const pos = args.filter((a, i) => !a.startsWith('--') && !(args[i - 1] ?? '').startsWith('--'));
const [base, id] = pos;
const opt = (n, d) => (args.includes(n) ? args[args.indexOf(n) + 1] : d);
const segundos = Number(opt('--seconds', 12));
const cada = Number(opt('--every', 500));
const foto = opt('--shot', null);
const expr = opt('--eval', null);
// --press id@seg[:duracion] pulsa un pulsador a los 'seg' segundos y lo suelta tras 'duracion' (1 s por omisión).
const pulsaciones = args.flatMap((a, i) => (a === '--press' ? [args[i + 1]] : [])).map((p) => {
  const [id, resto] = p.split('@');
  const [seg, dur] = resto.split(':');
  return { id, seg: Number(seg), dur: Number(dur ?? 1), hecha: false, suelta: false };
});
const cambios = args.flatMap((a, i) => (a === '--set' ? [args[i + 1]] : []));
if (!base || !id) {
  console.error('Uso: node scripts/verify-moduva-example.mjs <urlBase> <id> [--seconds N] [--set comp.prop=valor]');
  process.exit(2);
}

function buscarChrome() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  // El Chromium completo con --headless=new corre requestAnimationFrame como un
  // navegador normal (el simulador avanza con él); chrome-headless-shell no.
  const raiz = join(homedir(), 'AppData', 'Local', 'ms-playwright');
  const carpetas = readdirSync(raiz).filter((d) => d.startsWith('chromium-')).sort().reverse();
  for (const c of carpetas) {
    const exe = join(raiz, c, 'chrome-win64', 'chrome.exe');
    if (existsSync(exe)) return exe;
  }
  throw new Error('No encuentro Chrome: define CHROME_PATH');
}

const puerto = 9300 + Math.floor(Math.random() * 400);
const perfil = mkdtempSync(join(tmpdir(), 'moduva-chrome-'));
const chrome = spawn(buscarChrome(), [`--remote-debugging-port=${puerto}`, `--user-data-dir=${perfil}`, '--headless=new', '--no-sandbox', '--disable-gpu', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', 'about:blank'], { stdio: 'ignore' });
const pausa = (ms) => new Promise((r) => setTimeout(r, ms));

let ws;
let n = 0;
const pendientes = new Map();
const errores = [];
const enviar = (method, params = {}) =>
  new Promise((res, rej) => {
    const idMsg = ++n;
    pendientes.set(idMsg, { res, rej });
    ws.send(JSON.stringify({ id: idMsg, method, params }));
  });
const evaluar = async (expr) => {
  const r = await enviar('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.text + ' ' + (r.exceptionDetails.exception?.description ?? ''));
  return r.result.value;
};

try {
  let pestana;
  for (let i = 0; i < 40 && !pestana; i++) {
    await pausa(250);
    try {
      pestana = (await (await fetch(`http://127.0.0.1:${puerto}/json`)).json()).find((t) => t.type === 'page');
    } catch {}
  }
  if (!pestana) throw new Error('Chrome no arrancó');
  ws = new WebSocket(pestana.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.method === 'Runtime.exceptionThrown') errores.push(d.params.exceptionDetails.exception?.description?.split('\n')[0] ?? d.params.exceptionDetails.text);
    if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errores.push(d.params.args.map((a) => a.value ?? a.description).join(' ').slice(0, 160));
    if (d.id && pendientes.has(d.id)) {
      const p = pendientes.get(d.id);
      pendientes.delete(d.id);
      d.error ? p.rej(new Error(d.error.message)) : p.res(d.result);
    }
  };
  await enviar('Page.enable');
  await enviar('Runtime.enable');
  await enviar('Emulation.setFocusEmulationEnabled', { enabled: true });
  await enviar('Emulation.setDeviceMetricsOverride', { width: 1500, height: 900, deviceScaleFactor: 1, mobile: false });
  await enviar('Page.navigate', { url: `${base}/es/example/${id.startsWith("@") ? id.slice(1) : "moduva-" + id}` });
  await pausa(6000);
  if (args.includes('--run')) {
    // Pulsa Ejecutar si la simulación no arrancó sola y deja tiempo para compilar.
    await evaluar(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>/^Ejecutar \\(/.test(b.title||b.innerText)&&!b.disabled);if(b)b.click();return !!b})()`);
    await pausa(Number(opt('--compile-wait', 8)) * 1000);
  }

  const muestras = [];
  const t0 = Date.now();
  let cambiado = false;
  while ((Date.now() - t0) / 1000 < segundos) {
    if (!cambiado && cambios.length && Date.now() - t0 > 4000) {
      cambiado = true;
      for (const c of cambios) {
        const [clave, valor] = c.split('=');
        const [comp, prop] = clave.split('.');
        await evaluar(`(()=>{const e=document.getElementById(${JSON.stringify(comp)});if(!e)return 'sin '+${JSON.stringify(comp)};e[${JSON.stringify(prop)}]=${JSON.stringify(valor)};e.dispatchEvent(new Event('input',{bubbles:true}));return 'ok'})()`);
      }
    }
    for (const p of pulsaciones) {
      const t = (Date.now() - t0) / 1000;
      const evento = (n) => evaluar(`document.getElementById(${JSON.stringify(p.id)})?.dispatchEvent(new CustomEvent(${JSON.stringify(n)}))`);
      if (!p.hecha && t >= p.seg) { p.hecha = true; await evento('button-press'); }
      if (p.hecha && !p.suelta && t >= p.seg + p.dur) { p.suelta = true; await evento('button-release'); }
    }
    muestras.push(
      await evaluar(`(()=>{
        const leds=[...document.querySelectorAll('wokwi-led')].map(l=>(l.id||'led')+':'+((l.value||Number(l.brightness)>0.05)?'1':'0'));
        const servos=[...document.querySelectorAll('wokwi-servo')].map(s=>(s.id||'servo')+':'+Math.round(Number(s.angle)||0));
        return {t:${Date.now() - t0}, leds, servos};
      })()`),
    );
    await pausa(cada);
  }

  const resumen = await evaluar(`(async()=>{
    const boards=document.querySelectorAll('wokwi-arduino-uno, wokwi-esp32-devkit-v1, [data-board-kind]').length;
    const piezas=[...document.querySelectorAll('[id]')].filter(e=>e.tagName.toLowerCase().startsWith('wokwi-')).map(e=>e.tagName.toLowerCase().replace('wokwi-','')+'#'+e.id);
    const texto=document.body.innerText;
    const fps=await new Promise(r=>{let n=0;const t=performance.now();const f=()=>{n++;if(performance.now()-t<1000)requestAnimationFrame(f);else r(n)};requestAnimationFrame(f)});
    return {boards, piezas, titulo:document.title, visible:document.visibilityState, fps, texto:texto.slice(-1500)};
  })()`);

  console.log(`Proyecto moduva-${id}: ${muestras.length} muestras en ${segundos} s`);
  const cols = [...new Set(muestras.flatMap((m) => m.leds.map((l) => l.split(':')[0])))];
  for (const c of cols) {
    const serie = muestras.map((m) => m.leds.find((l) => l.startsWith(c + ':'))?.split(':')[1] ?? '.').join('');
    console.log(`  LED ${c.padEnd(18)} ${serie}`);
  }
  const sv = [...new Set(muestras.flatMap((m) => m.servos.map((s) => s.split(':')[0])))];
  for (const c of sv) {
    const serie = muestras.map((m) => m.servos.find((s) => s.startsWith(c + ':'))?.split(':')[1] ?? '?').join(' ');
    console.log(`  Servo ${c.padEnd(16)} ${serie}`);
  }
  console.log(`  Página: ${resumen.visible}, ${resumen.fps} cuadros/s`);
  console.log(`  Piezas en el lienzo: ${resumen.piezas.join(', ')}`);
  if (errores.length) console.log('  Errores de consola: ' + [...new Set(errores)].slice(0, 6).join(' || '));
  console.log('  Texto visible (final):');
  console.log(resumen.texto.split('\n').filter((l) => l.trim()).slice(-14).map((l) => '    ' + l.slice(0, 110)).join('\n'));
  if (expr) console.log('  eval: ' + JSON.stringify(await evaluar(expr)));
  if (foto) {
    const img = await enviar('Page.captureScreenshot', { format: 'png' });
    writeFileSync(foto, Buffer.from(img.data, 'base64'));
    console.log(`  Captura: ${foto}`);
  }
} finally {
  try { ws?.close(); } catch {}
  chrome.kill();
}
