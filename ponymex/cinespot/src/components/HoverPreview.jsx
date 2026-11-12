import Icon from './Icon';
import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Poster from './Poster';
import { ytEmbed, ytThumb, tipoLabel } from '../utils/media';

// Tarjeta flotante que aparece al dejar el cursor sobre un título:
// reproduce automáticamente el tráiler (o la película libre) en silencio.
export default function HoverPreview({ preview, esFavorito, onToggleFavorito, onPlay, onInfo, onEnter, onLeave }) {
  const [sonido, setSonido] = useState(false);
  useEffect(() => setSonido(false), [preview?.item.id]);
  if (!preview) return null;

  const { item, rect } = preview;
  const ancho = Math.max(rect.width * 1.75, 320);
  let left = rect.left + rect.width / 2 - ancho / 2;
  left = Math.max(12, Math.min(left, window.innerWidth - ancho - 12));
  const top = Math.max(76, rect.top + rect.height * 0.08);

  let media;
  if (item.trailer) {
    media = (
      <iframe
        key={`${item.id}-${sonido}`}
        src={ytEmbed(item.trailer, { mute: !sonido, controles: false, loop: true })}
        title={`Vista previa de ${item.titulo}`}
        allow="autoplay; encrypted-media"
      />
    );
  } else if (item.completa?.fuente === 'mp4') {
    media = <video src={`${item.completa.src}#t=60`} autoPlay muted={!sonido} loop playsInline />;
  } else {
    media = <Poster item={item} className="preview-poster" />;
  }

  return createPortal(
    <div
      className="hover-preview"
      style={{ left, top, width: ancho }}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
    >
      <div
        className="preview-media"
        onClick={() => onInfo(item)}
        style={item.trailer ? { backgroundImage: `url(${ytThumb(item.trailer)})` } : undefined}
      >
        {media}
        <span className="preview-label">{item.trailer ? 'AVANCE' : 'VISTA PREVIA'}</span>
      </div>
      <div className="preview-body">
        <div className="preview-buttons">
          <button className="round primary" title="Reproducir" onClick={() => onPlay(item, item.completa ? 'completa' : 'trailer')}><Icon name="play" size={16} /></button>
          <button className={`round ${esFavorito ? 'active' : ''}`} title="Mi lista" onClick={() => onToggleFavorito(item.id)}>
            <Icon name={esFavorito ? 'check' : 'plus'} size={16} />
          </button>
          {(item.trailer || item.completa?.fuente === 'mp4') && (
            <button className="round" title={sonido ? 'Silenciar' : 'Activar sonido'} onClick={() => setSonido(!sonido)}>
              <Icon name={sonido ? 'volume' : 'mute'} size={16} />
            </button>
          )}
          <button className="round push" title="Más información" onClick={() => onInfo(item)}><Icon name="down" size={18} /></button>
        </div>
        <h4>{item.titulo}</h4>
        <div className="preview-meta">
          <span className="rating">★ {item.calificacion.toFixed(1)}</span>
          <span className="pill">{item.clasificacion}</span>
          <span>{item.duracion}</span>
          <span>{tipoLabel(item.tipo)}</span>
        </div>
        <p className="preview-genre">{item.genero} · {item.anio}</p>
      </div>
    </div>,
    document.body
  );
}
