import Icon from './Icon';
import React, { useEffect } from 'react';
import { ytEmbed, archiveEmbed } from '../utils/media';

// Reproductor a pantalla completa DENTRO del portal (sin salir a YouTube).
// modo = 'trailer' → tráiler de YouTube incrustado
// modo = 'completa' → película completa (MP4 propio, YouTube o Internet Archive)
export default function Player({ reproduccion, onClose }) {
  useEffect(() => {
    if (!reproduccion) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [reproduccion, onClose]);

  if (!reproduccion) return null;
  const { item, modo } = reproduccion;
  const completa = modo === 'completa' ? item.completa : null;

  let contenido;
  if (completa?.fuente === 'mp4') {
    contenido = <video src={completa.src} controls autoPlay playsInline />;
  } else if (completa?.fuente === 'archive') {
    contenido = <iframe src={archiveEmbed(completa.src)} title={item.titulo} allow="autoplay; fullscreen" allowFullScreen />;
  } else {
    const id = completa?.fuente === 'youtube' ? completa.src : item.trailer;
    contenido = id ? (
      <iframe
        src={ytEmbed(id)}
        title={item.titulo}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
      />
    ) : (
      <p className="player-empty">Este título no tiene video disponible.</p>
    );
  }

  return (
    <div className="player-overlay" onClick={onClose}>
      <div className="player-top" onClick={(e) => e.stopPropagation()}>
        <button className="player-back" onClick={onClose}><Icon name="back" size={16} /> Volver</button>
        <div>
          <strong>{item.titulo}</strong>
          <span className="player-mode">{completa ? 'Película completa' : 'Tráiler oficial'}</span>
        </div>
        {completa?.licencia && <span className="player-license">{completa.licencia}</span>}
      </div>
      <div className="player-frame" onClick={(e) => e.stopPropagation()}>{contenido}</div>
    </div>
  );
}
