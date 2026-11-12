import { useEffect, useState } from 'react';
import postersLocales from '../data/posters.json';

/*
 * Obtiene el póster real de cada título en este orden:
 *  1. Imagen local en /public/posters (generada con `npm run posters`).
 *  2. Imagen principal del artículo de Wikipedia (se guarda en caché en localStorage).
 *  3. null → el componente Poster muestra un diseño de respaldo con el título.
 */
const CACHE_KEY = 'ponymex-posters-v1';
const memoria = (() => {
  try { return JSON.parse(localStorage.getItem(CACHE_KEY)) || {}; } catch { return {}; }
})();
const pendientes = {};

function guardarCache() {
  try { localStorage.setItem(CACHE_KEY, JSON.stringify(memoria)); } catch { /* sin espacio */ }
}

function pedirAWikipedia(wiki) {
  if (!pendientes[wiki]) {
    const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(wiki.replace(/ /g, '_'))}`;
    pendientes[wiki] = fetch(url)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        const src = data?.originalimage?.source || data?.thumbnail?.source || null;
        memoria[wiki] = src;
        guardarCache();
        return src;
      })
      .catch(() => null);
  }
  return pendientes[wiki];
}

export default function usePoster(item) {
  const local = postersLocales[item.id];
  // Resultado de Wikipedia guardado por artículo, para que al cambiar de título
  // (por ejemplo en "Títulos similares") no se quede el póster anterior.
  const [remotos, setRemotos] = useState({});

  useEffect(() => {
    if (local || !item.wiki || memoria[item.wiki] !== undefined) return;
    let activo = true;
    pedirAWikipedia(item.wiki).then((s) => activo && s && setRemotos((r) => ({ ...r, [item.wiki]: s })));
    return () => { activo = false; };
  }, [item.wiki, local]);

  return local || memoria[item.wiki] || remotos[item.wiki] || null;
}
