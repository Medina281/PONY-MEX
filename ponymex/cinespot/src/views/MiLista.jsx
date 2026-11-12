import Icon from '../components/Icon';
import React, { useState } from 'react';
import MediaGrid from '../components/MediaGrid';

// Sección especial: favoritos, vistos y calificaciones del usuario + estadísticas.
export default function MiLista({ items, favoritos, vistos, calificaciones, cardProps, onLimpiar, setVista }) {
  const [tab, setTab] = useState('favoritos');
  const porId = (ids) => ids.map((id) => items.find((i) => i.id === id)).filter(Boolean);
  const calificadas = Object.keys(calificaciones).map(Number);

  const listas = {
    favoritos: porId(favoritos),
    vistos: porId(vistos),
    calificadas: porId(calificadas).sort((a, b) => calificaciones[b.id] - calificaciones[a.id]),
  };

  // Género más frecuente entre favoritos
  const conteo = {};
  listas.favoritos.forEach((i) => { conteo[i.genero] = (conteo[i.genero] || 0) + 1; });
  const generoTop = Object.entries(conteo).sort((a, b) => b[1] - a[1])[0]?.[0] || '—';

  return (
    <section className="page">
      <header className="page-header">
        <h1>Mi Lista</h1>
        <p>Tus favoritos, lo que ya viste y tus calificaciones se guardan en este navegador.</p>
      </header>

      <div className="stats">
        <div className="stat"><strong>{favoritos.length}</strong><span>Favoritos</span></div>
        <div className="stat"><strong>{vistos.length}</strong><span>Vistos</span></div>
        <div className="stat"><strong>{calificadas.length}</strong><span>Calificados</span></div>
        <div className="stat"><strong>{generoTop}</strong><span>Género favorito</span></div>
      </div>

      <div className="tabs">
        {[
          ['favoritos', `Favoritos (${listas.favoritos.length})`],
          ['vistos', `Vistos (${listas.vistos.length})`],
          ['calificadas', `Calificados (${listas.calificadas.length})`],
        ].map(([id, label]) => (
          <button key={id} className={tab === id ? 'tab active' : 'tab'} onClick={() => setTab(id)}>{label}</button>
        ))}
        {listas[tab].length > 0 && (
          <button className="btn-limpiar" onClick={() => onLimpiar(tab)}><Icon name="trash" size={15} /> Vaciar</button>
        )}
      </div>

      <MediaGrid
        items={listas[tab]}
        cardProps={cardProps}
        vacio={
          <>
            <p>Aún no hay nada aquí.</p>
            <button className="btn btn-primary" onClick={() => setVista('inicio')}>Explorar el catálogo</button>
          </>
        }
      />
    </section>
  );
}
