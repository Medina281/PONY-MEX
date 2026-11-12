import Icon from '../components/Icon';
import React from 'react';
import Hero from '../components/Hero';
import MediaRow from '../components/MediaRow';

// Página principal: banner destacado + filas por categoría.
export default function Inicio({ items, historial, favoritos, generos, cardProps, heroProps, setVista }) {
  const porId = (ids) => ids.map((id) => items.find((i) => i.id === id)).filter(Boolean);
  const top10 = [...items].filter((i) => !i.completa).sort((a, b) => b.calificacion - a.calificacion).slice(0, 10);
  const recientes = items.filter((i) => i.anio >= 2022).sort((a, b) => b.anio - a.anio);
  const libres = items.filter((i) => i.completa);
  const series = items.filter((i) => i.tipo === 'serie').sort((a, b) => b.calificacion - a.calificacion);
  // Carrusel principal: películas marcadas como "destacado" que tengan tráiler.
  const destacadas = items.filter((i) => i.destacado && i.tipo === 'pelicula' && i.trailer);

  return (
    <>
      <Hero items={destacadas} {...heroProps} />
      <div className="rows">
        <MediaRow titulo="Vistos recientemente" items={porId(historial)} cardProps={cardProps} />
        <MediaRow titulo="Top 10 en PONYMEX" items={top10} ranked cardProps={cardProps} />
        <MediaRow titulo="Estrenos y tendencias" items={recientes} cardProps={cardProps} />
        <MediaRow
          titulo="Cine Libre: películas completas gratis"
          items={libres}
          cardProps={cardProps}
          accion={<button className="row-link" onClick={() => setVista('libre')}>Ver todo <Icon name="right" size={14} /></button>}
        />
        <MediaRow titulo="Mi Lista" items={porId(favoritos)} cardProps={cardProps}
          accion={<button className="row-link" onClick={() => setVista('milista')}>Ver todo <Icon name="right" size={14} /></button>} />
        <MediaRow titulo="Series imperdibles" items={series} cardProps={cardProps} />
        {generos.map((g) => (
          <MediaRow key={g} titulo={g} items={items.filter((i) => i.genero === g)} cardProps={cardProps} />
        ))}
      </div>
    </>
  );
}
