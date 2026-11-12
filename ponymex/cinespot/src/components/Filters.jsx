import Icon from './Icon';
import React from 'react';

// Barra de filtros para la vista de catálogo.
export default function Filters({ generos, filtros, setFiltros, total, mostrarTipo }) {
  const set = (campo, valor) => setFiltros({ ...filtros, [campo]: valor });
  const hayFiltros =
    filtros.genero !== 'todos' || filtros.decada !== 'todas' || filtros.minCalif > 0 || filtros.orden !== 'popular' ||
    (mostrarTipo && filtros.tipo !== 'todos');

  return (
    <div className="filters">
      <div className="genre-chips">
        <button className={filtros.genero === 'todos' ? 'chip active' : 'chip'} onClick={() => set('genero', 'todos')}>
          Todos
        </button>
        {generos.map((g) => (
          <button key={g} className={filtros.genero === g ? 'chip active' : 'chip'} onClick={() => set('genero', g)}>
            {g}
          </button>
        ))}
      </div>

      <div className="filter-controls">
        {mostrarTipo && (
          <label>
            Tipo
            <select value={filtros.tipo} onChange={(e) => set('tipo', e.target.value)}>
              <option value="todos">Películas y series</option>
              <option value="pelicula">Películas</option>
              <option value="serie">Series</option>
            </select>
          </label>
        )}
        <label>
          Década
          <select value={filtros.decada} onChange={(e) => set('decada', e.target.value)}>
            <option value="todas">Todas</option>
            {[2020, 2010, 2000, 1990, 1980, 1970, 1960].map((d) => (
              <option key={d} value={d}>{d}s</option>
            ))}
          </select>
        </label>
        <label>
          Calificación
          <select value={filtros.minCalif} onChange={(e) => set('minCalif', Number(e.target.value))}>
            <option value={0}>Cualquiera</option>
            <option value={7}>7 o más</option>
            <option value={8}>8 o más</option>
            <option value={9}>9 o más</option>
          </select>
        </label>
        <label>
          Ordenar por
          <select value={filtros.orden} onChange={(e) => set('orden', e.target.value)}>
            <option value="popular">Popularidad</option>
            <option value="calificacion">Mejor calificadas</option>
            <option value="reciente">Más recientes</option>
            <option value="antiguo">Más antiguas</option>
            <option value="az">Título A–Z</option>
            <option value="za">Título Z–A</option>
          </select>
        </label>
        {hayFiltros && (
          <button
            className="btn-limpiar"
            onClick={() => setFiltros({ tipo: 'todos', genero: 'todos', decada: 'todas', minCalif: 0, orden: 'popular' })}
          >
            <Icon name="x" size={14} /> Limpiar filtros
          </button>
        )}
        <span className="result-count">{total} resultado{total === 1 ? '' : 's'}</span>
      </div>
    </div>
  );
}
