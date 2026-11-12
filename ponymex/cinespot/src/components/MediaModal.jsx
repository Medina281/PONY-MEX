import Icon from './Icon';
import React, { useEffect, useState } from 'react';
import Poster from './Poster';
import StarRating from './StarRating';
import { ytEmbed, ytThumb, tipoLabel } from '../utils/media';

// Ventana de detalle: tráiler incrustado, sinopsis, reparto, acciones y títulos similares.
export default function MediaModal({
  item, onClose, esFavorito, visto, miCalificacion, similares,
  onToggleFavorito, onToggleVisto, onCalificar, onPlay, onSelect,
}) {
  const [verTrailer, setVerTrailer] = useState(false);

  useEffect(() => {
    if (!item) return;
    setVerTrailer(false);
    const t = setTimeout(() => setVerTrailer(true), 600);
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      clearTimeout(t);
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [item, onClose]);

  if (!item) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Cerrar"><Icon name="x" size={20} /></button>

        <div className="modal-hero">
          {item.trailer ? (
            verTrailer ? (
              <iframe
                src={ytEmbed(item.trailer, { mute: true })}
                title={`Tráiler de ${item.titulo}`}
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
              />
            ) : (
              <img src={ytThumb(item.trailer, 'hqdefault')} alt="" />
            )
          ) : (
            <div className="modal-hero-blur"><Poster item={item} /></div>
          )}
        </div>

        <div className="modal-body">
          <Poster item={item} className="modal-image" />
          <div className="modal-details">
            <h2>{item.titulo}</h2>
            <div className="modal-tags">
              <span className="rating big">★ {item.calificacion.toFixed(1)}</span>
              <span className="tag-badge">{tipoLabel(item.tipo)}</span>
              <span className="tag-badge">{item.genero}</span>
              <span className="tag-badge">{item.anio}</span>
              <span className="tag-badge">{item.duracion}</span>
              <span className="tag-badge">Clasificación {item.clasificacion}</span>
            </div>

            <div className="modal-buttons">
              {item.completa && (
                <button className="btn btn-primary" onClick={() => onPlay(item, 'completa')}><Icon name="play" /> Ver película completa</button>
              )}
              {item.trailer && (
                <button className={item.completa ? 'btn btn-glass' : 'btn btn-primary'} onClick={() => onPlay(item, 'trailer')}>
                  <Icon name="play" /> Tráiler en pantalla completa
                </button>
              )}
              <button className={`btn btn-glass ${esFavorito ? 'active' : ''}`} onClick={() => onToggleFavorito(item.id)}>
                <Icon name={esFavorito ? 'heartFill' : 'heart'} /> {esFavorito ? 'En Mi Lista' : 'Agregar a Mi Lista'}
              </button>
              <button className={`btn btn-glass ${visto ? 'active' : ''}`} onClick={() => onToggleVisto(item.id)}>
                <Icon name={visto ? 'check' : 'eye'} /> {visto ? 'Visto' : 'Marcar como visto'}
              </button>
            </div>

            <StarRating valor={miCalificacion} onChange={(n) => onCalificar(item.id, n)} />

            <h4>Sinopsis</h4>
            <p className="modal-sinopsis">{item.sinopsis}</p>

            <div className="modal-credits">
              <p><span>{item.tipo === 'pelicula' ? 'Dirección' : 'Creación'}:</span> {item.director}</p>
              <p><span>Reparto:</span> {item.reparto.join(', ')}</p>
              {item.completa && <p><span>Licencia:</span> {item.completa.licencia}</p>}
            </div>
          </div>
        </div>

        {similares.length > 0 && (
          <div className="modal-similares">
            <h4>Más títulos de {item.genero}</h4>
            <div className="similares-grid">
              {similares.map((s) => (
                <button key={s.id} className="similar-card" onClick={() => onSelect(s)}>
                  <Poster item={s} />
                  <span>{s.titulo}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
