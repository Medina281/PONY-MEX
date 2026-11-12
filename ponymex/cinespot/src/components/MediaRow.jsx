import Icon from './Icon';
import React, { useRef } from 'react';
import MediaCard from './MediaCard';

// Fila horizontal deslizable (carrusel) de tarjetas.
export default function MediaRow({ titulo, items, ranked = false, cardProps, accion }) {
  const pista = useRef(null);
  if (!items.length) return null;

  const mover = (dir) => {
    const el = pista.current;
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: 'smooth' });
  };

  return (
    <section className="media-row">
      <div className="row-header">
        <h2 className="row-title">{titulo}</h2>
        {accion}
      </div>
      <div className="row-wrapper">
        <button className="row-arrow left" onClick={() => mover(-1)} aria-label="Anterior"><Icon name="left" size={34} /></button>
        <div className={`row-track ${ranked ? 'ranked' : ''}`} ref={pista} onScroll={cardProps.onHoverEnd}>
          {items.map((item, i) => (
            <MediaCard key={item.id} item={item} rank={ranked ? i + 1 : undefined} {...cardProps.para(item)} />
          ))}
        </div>
        <button className="row-arrow right" onClick={() => mover(1)} aria-label="Siguiente"><Icon name="right" size={34} /></button>
      </div>
    </section>
  );
}
