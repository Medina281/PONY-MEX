import React, { useEffect, useState } from 'react';
import usePoster from '../hooks/usePoster';
import { colorDe } from '../utils/media';

// Muestra el póster real del título.
// - Si la imagen es horizontal (logo de serie o cuadro del tráiler) la centra sobre
//   una copia difuminada para que llene la tarjeta vertical sin recortarse.
// - Si no hay imagen disponible dibuja un póster de respaldo con degradado y el nombre.
export default function Poster({ item, className = '' }) {
  const src = usePoster(item);
  const [error, setError] = useState(false);
  const [cargada, setCargada] = useState(false);
  const [horizontal, setHorizontal] = useState(false);
  const h = colorDe(item.titulo);

  // Si cambia el título mostrado (p. ej. en el modal), reinicia el estado de la imagen.
  useEffect(() => { setError(false); setCargada(false); setHorizontal(false); }, [src]);

  if (!src || error) {
    return (
      <div
        className={`poster poster-fallback ${className}`}
        style={{ background: `linear-gradient(160deg, hsl(${h} 70% 38%), hsl(${(h + 50) % 360} 65% 14%))` }}
        aria-label={item.titulo}
      >
        <span className="poster-fallback-year">{item.anio}</span>
        <span className="poster-fallback-title">{item.titulo}</span>
        <span className="poster-fallback-genre">{item.genero}</span>
      </div>
    );
  }

  const alCargar = (e) => {
    const { naturalWidth: w, naturalHeight: alto } = e.currentTarget;
    setHorizontal(w > alto * 1.05);
    setCargada(true);
  };

  if (horizontal) {
    return (
      <div className={`poster poster-wide loaded ${className}`} role="img" aria-label={`Póster de ${item.titulo}`}>
        <img src={src} alt="" className="poster-wide-bg" />
        <img src={src} alt="" className="poster-wide-main" />
        <span className="poster-wide-title">{item.titulo}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={`Póster de ${item.titulo}`}
      className={`poster ${cargada ? 'loaded' : ''} ${className}`}
      loading="lazy"
      onLoad={alCargar}
      onError={() => setError(true)}
    />
  );
}
