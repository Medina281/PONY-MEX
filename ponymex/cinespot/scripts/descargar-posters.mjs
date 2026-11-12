// Descarga el póster real de cada título desde Wikipedia y lo guarda en public/posters/.
// Así las imágenes quedan DENTRO del proyecto (funciona sin internet en la demo).
//
// 1. Pide a Wikipedia en inglés (en lotes) la imagen principal de cada artículo.
// 2. Si no hay imagen o es horizontal (logo de serie), busca en Wikipedia en español,
//    que suele tener el póster vertical.
// 3. Si aun así no hay, usa la miniatura del tráiler de YouTube.
//
// Uso:  npm run posters            → descarga solo los que faltan
//       npm run posters -- --todo  → vuelve a descargar todos
import { writeFile, mkdir, readFile, unlink, readdir } from 'node:fs/promises';
import { mediaData } from '../src/data/mediaData.js';

const ANCHO = 500; // px: suficiente para tarjetas y ligero para el repositorio
const UA = { 'User-Agent': 'PONYMEX-school-project/1.0 (proyecto escolar)' };
const carpeta = new URL('../public/posters/', import.meta.url);
const rutaMapa = new URL('../src/data/posters.json', import.meta.url);
const todo = process.argv.includes('--todo');

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

// fetch con reintentos cuando el servidor pide ir más despacio (HTTP 429).
async function pedir(url, intentos = 6) {
  for (let i = 0; i < intentos; i++) {
    const r = await fetch(url, { headers: UA });
    if (r.status !== 429 && r.status < 500) return r;
    const espera = Number(r.headers.get('retry-after')) * 1000 || 2000 * 2 ** i;
    await esperar(Math.min(espera, 30000));
  }
  throw new Error('Wikipedia sigue limitando las peticiones, intenta más tarde');
}

// Imagen principal de varios artículos a la vez (máx. 50 por petición).
async function imagenesDe(dominio, titulos) {
  const res = {};
  for (let i = 0; i < titulos.length; i += 50) {
    const lote = titulos.slice(i, i + 50);
    const p = new URLSearchParams({
      action: 'query', format: 'json', formatversion: '2', redirects: '1',
      prop: 'pageimages|langlinks', piprop: 'original|thumbnail', pithumbsize: String(ANCHO), pilicense: 'any',
      lllang: 'es', lllimit: 'max', titles: lote.join('|'),
    });
    const data = await (await pedir(`https://${dominio}/w/api.php?${p}`)).json();
    const alias = {};
    for (const n of data.query.normalized || []) alias[n.to] = n.from;
    for (const r of data.query.redirects || []) alias[r.to] = alias[r.from] || r.from;
    for (const page of data.query.pages) {
      const original = alias[page.title] || page.title;
      res[original] = {
        src: page.thumbnail?.source || page.original?.source,
        horizontal: page.original ? page.original.width > page.original.height : false,
        es: page.langlinks?.[0]?.title,
      };
    }
    await esperar(500);
  }
  return res;
}

function extension(buf) {
  if (buf[0] === 0xff && buf[1] === 0xd8) return 'jpg';
  if (buf[0] === 0x89 && buf[1] === 0x50) return 'png';
  if (buf.slice(0, 4).toString() === 'RIFF') return 'webp';
  if (buf.slice(0, 3).toString() === 'GIF') return 'gif';
  return null;
}

await mkdir(carpeta, { recursive: true });
let mapa = {};
try { mapa = JSON.parse(await readFile(rutaMapa, 'utf8')); } catch { /* primera vez */ }
const existentes = await readdir(carpeta);

const pendientes = mediaData.filter((item) => {
  const actual = mapa[item.id];
  return todo || !actual || !existentes.includes(actual.split('/').pop());
});
console.log(`Buscando ${pendientes.length} pósters…`);

const en = await imagenesDe('en.wikipedia.org', pendientes.map((i) => i.wiki));
const titulosEs = pendientes
  .map((i) => en[i.wiki])
  .filter((d) => d && (!d.src || d.horizontal) && d.es)
  .map((d) => d.es);
const es = titulosEs.length ? await imagenesDe('es.wikipedia.org', titulosEs) : {};

const horizontales = [];
for (const item of pendientes) {
  const dEn = en[item.wiki] || {};
  const dEs = dEn.es ? es[dEn.es] : null;
  let fuente;
  if (dEn.src && !dEn.horizontal) fuente = { url: dEn.src, de: 'Wikipedia' };
  else if (dEs?.src && !dEs.horizontal) fuente = { url: dEs.src, de: 'Wikipedia ES' };
  else if (dEn.src || dEs?.src) fuente = { url: dEn.src || dEs.src, de: 'Wikipedia (horizontal)' };
  else if (item.trailer) fuente = { url: `https://i.ytimg.com/vi/${item.trailer}/maxresdefault.jpg`, de: 'YouTube' };

  try {
    if (!fuente) throw new Error('sin imagen disponible');
    let img = await pedir(fuente.url);
    // No todos los videos tienen miniatura HD; mqdefault siempre existe y no trae franjas negras.
    if (!img.ok && fuente.de === 'YouTube') img = await pedir(fuente.url.replace('maxresdefault', 'mqdefault'));
    if (!img.ok) throw new Error(`HTTP ${img.status}`);
    const buf = Buffer.from(await img.arrayBuffer());
    const ext = extension(buf);
    if (!ext) throw new Error('el archivo descargado no es una imagen');

    for (const f of existentes) if (f.startsWith(`${item.id}.`)) await unlink(new URL(f, carpeta)).catch(() => {});
    const archivo = `${item.id}.${ext}`;
    await writeFile(new URL(archivo, carpeta), buf);
    mapa[item.id] = `/posters/${archivo}`;
    if (fuente.de !== 'Wikipedia' && fuente.de !== 'Wikipedia ES') horizontales.push(item.titulo);
    console.log(`✔ ${item.titulo.padEnd(40)} ${fuente.de}`);
  } catch (e) {
    console.log(`✖ ${item.titulo} (${item.wiki}): ${e.message}`);
  }
  await esperar(300); // ser amables con Wikipedia
}

const ordenado = Object.fromEntries(Object.entries(mapa).sort((a, b) => a[0] - b[0]));
await writeFile(rutaMapa, JSON.stringify(ordenado, null, 2) + '\n');
console.log(`\nListo: ${Object.keys(ordenado).length}/${mediaData.length} pósters en public/posters/`);
if (horizontales.length) console.log(`Sin póster vertical (se muestran con fondo difuminado): ${horizontales.join(', ')}`);
