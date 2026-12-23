#!/usr/bin/env node
// Comprueba la incrustación y los límites de consumo del simulador MODUVA.
//
//   node scripts/check-headers.mjs <urlBase> [--origins "https://a.example http://localhost:4200"]
//
// Si no se pasa --origins se usa MODUVA_FRAME_ANCESTORS del entorno.
// Comprobaciones (cada una imprime OK o FALLA; con alguna falla sale con código 1):
//   1. La página de un proyecto no trae X-Frame-Options y su
//      Content-Security-Policy tiene frame-ancestors con los orígenes dados.
//   2. Un cuerpo de más de 2 MB en /api/compile/start se rechaza (413).
//   3. 30 compilaciones seguidas desde una misma IP no reciben 429 (un colegio
//      detrás de una sola IP pública).
//   4. 400 compilaciones sí reciben 429 al menos una vez.
//
// Las compilaciones de prueba llevan un cuerpo vacío: el servidor las rechaza
// con 422 sin compilar nada, pero nginx las cuenta igual para el límite.

const args = process.argv.slice(2);
const base = (args.find((a) => !a.startsWith('--')) ?? '').replace(/\/$/, '');
const iOrg = args.indexOf('--origins');
const origenes = (iOrg >= 0 ? args[iOrg + 1] : process.env.MODUVA_FRAME_ANCESTORS ?? '')
  .split(/\s+/)
  .filter(Boolean);

if (!base || origenes.length === 0) {
  console.error('Uso: node scripts/check-headers.mjs <urlBase> --origins "https://a.example ..."');
  process.exit(2);
}

let fallas = 0;
const ok = (msg) => console.log(`OK     ${msg}`);
const falla = (msg) => {
  fallas++;
  console.log(`FALLA  ${msg}`);
};

const COMPILAR = `${base}/api/compile/start`;
const enviarCompilar = (cuerpo) =>
  fetch(COMPILAR, { method: 'POST', headers: { 'content-type': 'application/json' }, body: cuerpo });

// 1. Cabeceras de incrustación
{
  const r = await fetch(`${base}/es/example/moduva-mco-02-l03`);
  const xfo = r.headers.get('x-frame-options');
  const csp = r.headers.get('content-security-policy') ?? '';
  const fa = /frame-ancestors([^;]*)/.exec(csp)?.[1]?.trim().split(/\s+/) ?? [];
  if (xfo) falla(`la página trae X-Frame-Options: ${xfo}`);
  else ok('la página no trae X-Frame-Options');
  const faltan = origenes.filter((o) => !fa.includes(o));
  if (fa.length === 0) falla('la página no trae frame-ancestors en Content-Security-Policy');
  else if (faltan.length) falla(`frame-ancestors no incluye: ${faltan.join(', ')} (tiene: ${fa.join(' ')})`);
  else ok(`frame-ancestors incluye ${origenes.join(', ')}`);
}

// 2. Tamaño máximo del cuerpo
{
  const r = await enviarCompilar('x'.repeat(3 * 1024 * 1024));
  if (r.status === 413) ok('un cuerpo de 3 MB se rechaza con 413');
  else falla(`un cuerpo de 3 MB devolvió ${r.status} (se esperaba 413)`);
}

// 3. Un colegio con una sola IP: 30 compilaciones seguidas pasan
{
  let limitadas = 0;
  for (let i = 0; i < 30; i++) {
    const r = await enviarCompilar('{}');
    if (r.status === 429) limitadas++;
  }
  if (limitadas === 0) ok('30 compilaciones seguidas no reciben 429');
  else falla(`${limitadas} de 30 compilaciones seguidas recibieron 429`);
}

// 4. Una ráfaga abusiva sí se frena
{
  const respuestas = await Promise.all(Array.from({ length: 400 }, () => enviarCompilar('{}').then((r) => r.status)));
  const limitadas = respuestas.filter((s) => s === 429).length;
  if (limitadas > 0) ok(`400 compilaciones seguidas: ${limitadas} recibieron 429`);
  else falla('400 compilaciones seguidas no recibieron ningún 429');
}

console.log(fallas === 0 ? 'Todas las comprobaciones pasan.' : `${fallas} comprobación(es) fallaron.`);
process.exit(fallas === 0 ? 0 : 1);
