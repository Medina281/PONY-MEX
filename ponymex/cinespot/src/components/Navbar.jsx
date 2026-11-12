import Icon from './Icon';
import React, { useEffect, useRef, useState } from 'react';

const SECCIONES = [
  { id: 'inicio', label: 'Inicio' },
  { id: 'peliculas', label: 'Películas' },
  { id: 'series', label: 'Series' },
  { id: 'libre', label: 'Cine Libre' },
  { id: 'milista', label: 'Mi Lista' },
];

export default function Navbar({ vista, setVista, busqueda, setBusqueda, totalFavoritos, onSorpresa }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuAbierto, setMenuAbierto] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    // Atajo de teclado: "/" enfoca el buscador
    const onKey = (e) => {
      if (e.key === '/' && document.activeElement.tagName !== 'INPUT') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('scroll', onScroll);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  const ir = (id) => { setVista(id); setMenuAbierto(false); };

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="navbar-inner">
        <button className="logo" onClick={() => ir('inicio')} aria-label="Ir al inicio">
          <span className="logo-text">PONY<span className="logo-highlight">MEX</span></span>
        </button>

        <button className="hamburger" onClick={() => setMenuAbierto(!menuAbierto)} aria-label="Menú">
          <Icon name={menuAbierto ? 'x' : 'menu'} size={24} />
        </button>

        <ul className={`nav-links ${menuAbierto ? 'open' : ''}`}>
          {SECCIONES.map((s) => (
            <li key={s.id}>
              <button className={vista === s.id ? 'nav-link active' : 'nav-link'} onClick={() => ir(s.id)}>
                {s.label}
                {s.id === 'milista' && totalFavoritos > 0 && <span className="nav-badge">{totalFavoritos}</span>}
              </button>
            </li>
          ))}
        </ul>

        <div className="nav-actions">
          <div className="search-bar">
            <Icon name="search" size={17} className="search-icon" />
            <input
              ref={inputRef}
              type="text"
              placeholder="Buscar títulos…  ( / )"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
            {busqueda && (
              <button className="clear-search" onClick={() => setBusqueda('')} aria-label="Limpiar búsqueda"><Icon name="x" size={14} /></button>
            )}
          </div>
          <button className="btn-sorpresa" onClick={onSorpresa} title="Elegir un título al azar">
            <Icon name="shuffle" size={17} /> <span>Sorpréndeme</span>
          </button>
        </div>
      </div>
    </nav>
  );
}
