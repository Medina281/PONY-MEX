// Utilidades para videos e imágenes de YouTube / Internet Archive.

export const ytThumb = (id, calidad = 'hqdefault') =>
  id ? `https://i.ytimg.com/vi/${id}/${calidad}.jpg` : null;

// URL para incrustar el tráiler DENTRO de la página (sin redirigir a YouTube).
export function ytEmbed(id, { autoplay = true, mute = false, controles = true, loop = false, api = false } = {}) {
  const p = new URLSearchParams({
    autoplay: autoplay ? '1' : '0',
    mute: mute ? '1' : '0',
    controls: controles ? '1' : '0',
    rel: '0',
    modestbranding: '1',
    playsinline: '1',
    iv_load_policy: '3',
  });
  if (loop) { p.set('loop', '1'); p.set('playlist', id); }
  // api: permite controlar el video desde la página (silenciar, pausar) con postMessage.
  if (api) { p.set('enablejsapi', '1'); p.set('origin', window.location.origin); }
  return `https://www.youtube-nocookie.com/embed/${id}?${p.toString()}`;
}

// Envía una orden al reproductor de YouTube incrustado (requiere ytEmbed con api: true).
// Órdenes útiles: 'mute', 'unMute', 'playVideo', 'pauseVideo', 'seekTo'.
export function ytComando(iframe, func, args = []) {
  iframe?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args }), '*');
}

export const archiveEmbed = (id) => `https://archive.org/embed/${id}`;

// Color estable por título para los pósters de respaldo.
export function colorDe(texto) {
  let h = 0;
  for (const c of texto) h = (h * 31 + c.charCodeAt(0)) % 360;
  return h;
}

export const tipoLabel = (tipo) => (tipo === 'pelicula' ? 'Película' : 'Serie');
