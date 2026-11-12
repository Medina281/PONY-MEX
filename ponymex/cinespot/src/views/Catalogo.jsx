import React from 'react';
import Filters from '../components/Filters';
import MediaGrid from '../components/MediaGrid';

// Vista de catálogo (Películas / Series / resultados de búsqueda) con filtros.
export default function Catalogo({ titulo, subtitulo, items, generos, filtros, setFiltros, cardProps, mostrarTipo }) {
  return (
    <section className="page">
      <header className="page-header">
        <h1>{titulo}</h1>
        {subtitulo && <p>{subtitulo}</p>}
      </header>
      <Filters generos={generos} filtros={filtros} setFiltros={setFiltros} total={items.length} mostrarTipo={mostrarTipo} />
      <MediaGrid items={items} cardProps={cardProps} />
    </section>
  );
}
