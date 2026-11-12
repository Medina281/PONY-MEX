import Icon from './Icon';
import React, { useRef } from 'react';
import Poster from './Poster';
import { tipoLabel } from '../utils/media';

// Tarjeta de un título: póster, título, género, favorito.
// Al dejar el cursor encima, App muestra la vista previa con el tráiler (HoverPreview).
export default function MediaCard({ item, esFavorito, visto, onToggleFavorito, onSelect, onHoverStart, onHoverEnd, rank }) {
  const ref = useRef(null);

  return (
    <article
      ref={ref}
      className={`media-card ${rank ? 'ranked' : ''}`}
      onClick={() => onSelect(item)}
      onMouseEnter={() => onHoverStart?.(item, ref.current)}
      onMouseLeave={() => onHoverEnd?.()}
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onSelect(item)}
    >
      {rank && <span className="rank-number">{rank}</span>}
      <div className="card-image-container">
        <Poster item={item} className="card-image" />
        <button
          className={`btn-corazon ${esFavorito ? 'fav' : ''}`}
          onClick={(e) => { e.stopPropagation(); onToggleFavorito(item.id); }}
          title={esFavorito ? 'Quitar de favoritos' : 'Agregar a favoritos'}
        >
          <Icon name={esFavorito ? 'heartFill' : 'heart'} size={17} />
        </button>
        <span className="badge-tipo">{tipoLabel(item.tipo)}</span>
        {item.completa && <span className="badge-completa">COMPLETA</span>}
        {visto && <span className="badge-visto">Visto</span>}
        <span className="badge-rating">★ {item.calificacion.toFixed(1)}</span>
      </div>
      <div className="card-info">
        <h3 className="card-title">{item.titulo}</h3>
        <p className="card-genre">{item.genero} · {item.anio}</p>
      </div>
    </article>
  );
}
