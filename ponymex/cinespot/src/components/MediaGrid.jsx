import Icon from './Icon';
import React from 'react';
import MediaCard from './MediaCard';

export default function MediaGrid({ items, cardProps, vacio }) {
  if (items.length === 0) {
    return (
      <div className="empty-state">
        <Icon name="film" size={52} className="empty-icon" />
        {vacio || <p>No se encontraron resultados para tu búsqueda o filtro.</p>}
      </div>
    );
  }
  return (
    <div className="media-grid">
      {items.map((item) => (
        <MediaCard key={item.id} item={item} {...cardProps.para(item)} />
      ))}
    </div>
  );
}
