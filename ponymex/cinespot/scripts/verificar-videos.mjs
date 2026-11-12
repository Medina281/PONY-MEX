// Revisa que cada tráiler de YouTube exista y permita incrustarse.
// Uso:  npm run verificar
import { mediaData } from '../src/data/mediaData.js';

let malos = 0;
for (const item of mediaData) {
  if (!item.trailer) continue;
  const url = `https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=${item.trailer}`;
  const r = await fetch(url);
  if (r.ok) {
    const { title } = await r.json();
    console.log(`✔ ${item.titulo.padEnd(40)} → ${title}`);
  } else {
    malos++;
    console.log(`✖ ${item.titulo.padEnd(40)} → ${item.trailer} NO disponible (HTTP ${r.status}). Busca otro ID en YouTube.`);
  }
}
console.log(malos ? `\n${malos} tráiler(es) por corregir en src/data/mediaData.js` : '\nTodos los tráileres funcionan ✔');
