import Icon from '../components/Icon';
import React from 'react';
import Poster from '../components/Poster';

// Sección de películas COMPLETAS que se pueden ver dentro del portal de forma legal.
export default function CineLibre({ items, onPlay, onInfo }) {
  return (
    <section className="page">
      <header className="page-header libre">
        <h1>Cine Libre</h1>
        <p>
          Películas <strong>completas</strong> que puedes ver aquí mismo, sin salir de PONYMEX.
          Todas son de <strong>dominio público</strong> o tienen licencia <strong>Creative Commons</strong>,
          por lo que se pueden reproducir legalmente.
        </p>
      </header>
      <div className="libre-grid">
        {items.map((item) => (
          <article key={item.id} className="libre-card">
            <div className="libre-poster" onClick={() => onPlay(item, 'completa')}>
              <Poster item={item} />
              <span className="libre-play"><Icon name="play" size={44} /></span>
            </div>
            <div className="libre-info">
              <h3>{item.titulo}</h3>
              <p className="libre-meta">{item.anio} · {item.duracion} · {item.genero}</p>
              <p className="libre-sinopsis">{item.sinopsis}</p>
              <p className="libre-license">Licencia: {item.completa.licencia}</p>
              <div className="libre-buttons">
                <button className="btn btn-primary" onClick={() => onPlay(item, 'completa')}><Icon name="play" /> Ver completa</button>
                <button className="btn btn-glass" onClick={() => onInfo(item)}><Icon name="info" /> Detalles</button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
