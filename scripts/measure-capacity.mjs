#!/usr/bin/env node
// Mide el costo de compilar y simular en un contenedor del simulador MODUVA.
//
//   node scripts/measure-capacity.mjs compile <uno|esp32|esp32-wifi|esp32-mqtt> [--base URL]
//   node scripts/measure-capacity.mjs sim <N> [--seconds 60] [--base URL] [--container NOMBRE]
//   node scripts/measure-capacity.mjs net [--base URL] [--container NOMBRE]
//
// Valores por defecto: --base http://127.0.0.1:3081  --container velxio-medida
// Necesita Node 22 (fetch y WebSocket globales) y Docker (docker stats).
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const CACHE = join(AQUI, '.cache');
const SKETCHES = {
  uno: { archivo: 'uno_semaforo.ino', fqbn: 'arduino:avr:uno' },
  esp32: { archivo: 'esp32_gpio_adc_pwm.ino', fqbn: 'esp32:esp32:esp32' },
  'esp32-wifi': { archivo: 'esp32_wifi_http.ino', fqbn: 'esp32:esp32:esp32' },
  'esp32-mqtt': { archivo: 'esp32_mqtt.ino', fqbn: 'esp32:esp32:esp32', libraries: ['PubSubClient'] },
};

const argv = process.argv.slice(2);
const opcion = (nombre, porDefecto) => {
  const i = argv.indexOf(`--${nombre}`);
  return i >= 0 ? argv[i + 1] : porDefecto;
};
const BASE = opcion('base', 'http://127.0.0.1:3081').replace(/\/$/, '');
const CONTENEDOR = opcion('container', 'velxio-medida');
const pausa = ms => new Promise(r => setTimeout(r, ms));

async function compilar(nombre) {
  const s = SKETCHES[nombre];
  if (!s) throw new Error(`Sketch desconocido: ${nombre}`);
  const code = readFileSync(join(AQUI, 'sketches', s.archivo), 'utf8');
  const cuerpo = { files: [{ name: 'sketch.ino', content: code }], board_fqbn: s.fqbn };
  if (s.libraries) cuerpo.libraries = s.libraries;
  for (const lib of s.libraries ?? []) {
    // Las librerías no vienen en la imagen: hay que instalarlas por la API antes de compilar.
    const r = await fetch(`${BASE}/api/libraries/install`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: lib }),
    });
    if (!r.ok) throw new Error(`No se pudo instalar ${lib}: ${r.status} ${await r.text()}`);
  }
  const t0 = Date.now();
  const inicio = await fetch(`${BASE}/api/compile/start`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(cuerpo),
  });
  if (!inicio.ok) throw new Error(`compile/start respondió ${inicio.status}: ${await inicio.text()}`);
  const { job_id: job } = await inicio.json();
  for (;;) {
    if (Date.now() - t0 > 15 * 60_000) throw new Error('La compilación superó 15 minutos');
    await pausa(1000);
    const r = await fetch(`${BASE}/api/compile/status/${job}`);
    const estado = await r.json();
    if (estado.state === 'done' || estado.state === 'error') {
      const ok = estado.state === 'done' && estado.result?.success === true;
      const firmware = estado.result?.binary_content || estado.result?.hex_content || '';
      if (ok && nombre.startsWith('esp32')) {
        mkdirSync(CACHE, { recursive: true });
        writeFileSync(join(CACHE, `${nombre}.b64`), firmware);
      }
      return { sketch: nombre, ok, ms: Date.now() - t0, bytes: firmware.length,
        error: ok ? null : (estado.error || estado.result?.error || estado.result?.stderr || '').slice(0, 300) };
    }
  }
}

function muestra() {
  const crudo = execFileSync('docker', ['stats', '--no-stream', '--format', '{{json .}}', CONTENEDOR], { encoding: 'utf8' });
  const fila = JSON.parse(crudo.trim().split('\n')[0]);
  const cpu = parseFloat(fila.CPUPerc);
  const [usada] = fila.MemUsage.split('/');
  const n = parseFloat(usada);
  const mib = /GiB/i.test(usada) ? n * 1024 : /MiB/i.test(usada) ? n : /KiB/i.test(usada) ? n / 1024 : n;
  return { cpu, mib };
}

const media = xs => xs.reduce((a, b) => a + b, 0) / (xs.length || 1);

async function firmwareEsp32(nombre = 'esp32') {
  const ruta = join(CACHE, `${nombre}.b64`);
  if (!existsSync(ruta)) {
    const r = await compilar(nombre);
    if (!r.ok) throw new Error(`No se pudo compilar ${nombre}: ${r.error}`);
  }
  return readFileSync(ruta, 'utf8');
}

function abrirSesion(id, firmware, alMensaje) {
  return new Promise((resolver, rechazar) => {
    const ws = new WebSocket(`${BASE.replace(/^http/, 'ws')}/api/simulation/ws/${id}`);
    ws.addEventListener('open', () => {
      ws.send(JSON.stringify({ type: 'start_esp32', data: { board: 'esp32', firmware_b64: firmware, wifi_enabled: true } }));
      resolver(ws);
    });
    ws.addEventListener('message', e => alMensaje?.(id, JSON.parse(e.data)));
    ws.addEventListener('error', () => rechazar(new Error(`WebSocket ${id} falló`)));
  });
}

async function simular(n, segundos) {
  const firmware = await firmwareEsp32('esp32');
  await pausa(3000);
  const reposo = media([muestra(), muestra(), muestra()].map(m => m.mib));
  const reposoCpu = media([muestra(), muestra()].map(m => m.cpu));
  const errores = [];
  const sesiones = [];
  for (let i = 0; i < n; i++) {
    sesiones.push(await abrirSesion(`medida-${Date.now()}-${i}`, firmware, (id, m) => {
      if (m.type === 'error') errores.push(`${id}: ${m.data?.message}`);
    }));
  }
  const cpus = [], mibs = [];
  for (let t = 0; t < segundos; t += 5) {
    await pausa(5000);
    const m = muestra();
    cpus.push(m.cpu); mibs.push(m.mib);
  }
  const estable = mibs.slice(Math.floor(mibs.length / 2));
  const t0 = Date.now();
  sesiones.forEach(ws => ws.close());
  let segundosParaLiberar = null;
  for (let i = 0; i < 24; i++) {
    await pausa(5000);
    const m = muestra();
    if (m.cpu <= reposoCpu + 5 && m.mib <= reposo + 30) { segundosParaLiberar = Math.round((Date.now() - t0) / 1000); break; }
  }
  return {
    simulaciones: n,
    reposoMiB: Math.round(reposo), reposoCpuPct: +reposoCpu.toFixed(1),
    cpuMediaPct: +media(cpus).toFixed(1), cpuMaxPct: Math.max(...cpus),
    ramMediaMiB: Math.round(media(estable)), ramMaxMiB: Math.round(Math.max(...mibs)),
    ramPorSimulacionMiB: Math.round((media(estable) - reposo) / n),
    cpuPorSimulacionPct: +((media(cpus) - reposoCpu) / n).toFixed(1),
    segundosParaLiberarTrasCerrar: segundosParaLiberar,
    errores: errores.slice(0, 5),
  };
}

async function red() {
  const resultados = [];
  for (const [nombre, marcador] of [['esp32-wifi', /HTTP status (\d+)/], ['esp32-mqtt', /MQTT connected/]]) {
    const c = await compilar(nombre);
    if (!c.ok) { resultados.push({ sketch: nombre, compilo: false, error: c.error }); continue; }
    const firmware = readFileSync(join(CACHE, `${nombre}.b64`), 'utf8');
    let serial = '';
    const ws = await abrirSesion(`red-${Date.now()}`, firmware, (_id, m) => {
      if (m.type === 'serial_output') serial += m.data?.data ?? '';
    });
    const t0 = Date.now();
    let hallado = null;
    while (Date.now() - t0 < 120_000 && !hallado) {
      await pausa(2000);
      hallado = marcador.exec(serial)?.[0] ?? null;
    }
    ws.close();
    resultados.push({ sketch: nombre, compilo: true, compilacionMs: c.ms, marcador: hallado,
      segundosHastaMarcador: hallado ? Math.round((Date.now() - t0) / 1000) : null, serialFinal: serial.slice(-200) });
  }
  return resultados;
}

const [modo, parametro] = argv;
try {
  let salida;
  if (modo === 'compile') salida = await compilar(parametro);
  else if (modo === 'sim') salida = await simular(Number(parametro), Number(opcion('seconds', 60)));
  else if (modo === 'net') salida = await red();
  else { console.error('Uso: compile <uno|esp32|esp32-wifi|esp32-mqtt> | sim <N> | net'); process.exit(2); }
  console.log(JSON.stringify(salida, null, 2));
} catch (e) {
  console.error('ERROR:', e.message);
  process.exit(1);
}
