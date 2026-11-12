import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { mediaData } from './data/mediaData';
import useLocalStorage from './hooks/useLocalStorage';
import Navbar from './components/Navbar';
import MediaModal from './components/MediaModal';
import HoverPreview from './components/HoverPreview';
import Player from './components/Player';
import Toast from './components/Toast';
import Footer from './components/Footer';
import Inicio from './views/Inicio';
import Catalogo from './views/Catalogo';
import CineLibre from './views/CineLibre';
import MiLista from './views/MiLista';
import './App.css';

const VISTAS = ['inicio', 'peliculas', 'series', 'libre', 'milista'];
const FILTROS_INICIALES = { tipo: 'todos', genero: 'todos', decada: 'todas', minCalif: 0, orden: 'popular' };
// La vista previa con tráiler solo se activa en equipos con mouse (no en celulares).
const tieneMouse = typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

const vistaDesdeHash = () => {
  const h = window.location.hash.replace('#', '');
  return VISTAS.includes(h) ? h : 'inicio';
};

export default function App() {
  const [items] = useState(mediaData);

  // ── Navegación (sincronizada con el #hash de la URL) ──
  const [vista, setVistaState] = useState(vistaDesdeHash);
  const setVista = useCallback((v) => {
    setVistaState(v);
    window.location.hash = v;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);
  useEffect(() => {
    const onHash = () => setVistaState(vistaDesdeHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // ── Búsqueda y filtros ──
  const [busqueda, setBusqueda] = useState('');
  const [filtros, setFiltros] = useState(FILTROS_INICIALES);

  // ── Estado persistente del usuario ──
  const [favoritos, setFavoritos] = useLocalStorage('ponymex-favoritos', []);
  const [vistos, setVistos] = useLocalStorage('ponymex-vistos', []);
  const [calificaciones, setCalificaciones] = useLocalStorage('ponymex-calificaciones', {});
  const [historial, setHistorial] = useLocalStorage('ponymex-historial', []);

  // ── Ventanas emergentes ──
  const [selectedItem, setSelectedItem] = useState(null);
  const [reproduccion, setReproduccion] = useState(null);
  const [preview, setPreview] = useState(null);
  const [toasts, setToasts] = useState([]);

  const cerrarModal = useCallback(() => setSelectedItem(null), []);
  const cerrarPlayer = useCallback(() => setReproduccion(null), []);

  const avisar = useCallback((texto) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, texto }]);
    setTimeout(() => setToasts((t) => t.filter((m) => m.id !== id)), 2600);
  }, []);

  const generos = useMemo(() => [...new Set(items.map((i) => i.genero))].sort(), [items]);
  const porId = useCallback((id) => items.find((i) => i.id === id), [items]);

  // ── Acciones ──
  const toggleFavorito = (id) => {
    const t = porId(id).titulo;
    if (favoritos.includes(id)) {
      setFavoritos(favoritos.filter((f) => f !== id));
      avisar(`"${t}" se quitó de Mi Lista`);
    } else {
      setFavoritos([id, ...favoritos]);
      avisar(`"${t}" se agregó a Mi Lista`);
    }
  };

  const toggleVisto = (id) => {
    const t = porId(id).titulo;
    if (vistos.includes(id)) {
      setVistos(vistos.filter((v) => v !== id));
    } else {
      setVistos([id, ...vistos]);
      avisar(`Marcaste "${t}" como visto`);
    }
  };

  const calificar = (id, n) => {
    const nuevas = { ...calificaciones };
    if (n === 0) delete nuevas[id];
    else nuevas[id] = n;
    setCalificaciones(nuevas);
    if (n) avisar(`Calificaste "${porId(id).titulo}" con ${n}/5`);
  };

  const abrirDetalle = (item) => {
    setPreview(null);
    setSelectedItem(item);
    setHistorial((h) => [item.id, ...h.filter((x) => x !== item.id)].slice(0, 15));
  };

  const reproducir = (item, modo) => {
    setPreview(null);
    setReproduccion({ item, modo });
    setHistorial((h) => [item.id, ...h.filter((x) => x !== item.id)].slice(0, 15));
  };

  const sorpresa = () => abrirDetalle(items[Math.floor(Math.random() * items.length)]);

  const limpiarLista = (tab) => {
    if (tab === 'favoritos') setFavoritos([]);
    if (tab === 'vistos') setVistos([]);
    if (tab === 'calificadas') setCalificaciones({});
    avisar('Lista vaciada');
  };

  // ── Vista previa al pasar el cursor (con retraso para no saturar) ──
  const hoverTimer = useRef(null);
  const leaveTimer = useRef(null);
  const onHoverStart = useCallback((item, el) => {
    if (!tieneMouse) return;
    clearTimeout(hoverTimer.current);
    clearTimeout(leaveTimer.current);
    hoverTimer.current = setTimeout(() => {
      setPreview({ item, rect: el.getBoundingClientRect() });
    }, 650);
  }, []);
  const onHoverEnd = useCallback(() => {
    clearTimeout(hoverTimer.current);
    leaveTimer.current = setTimeout(() => setPreview(null), 120);
  }, []);
  useEffect(() => {
    const cerrar = () => { clearTimeout(hoverTimer.current); setPreview(null); };
    window.addEventListener('scroll', cerrar, { passive: true });
    return () => window.removeEventListener('scroll', cerrar);
  }, []);

  // Props que comparten todas las tarjetas
  const cardProps = {
    onHoverEnd,
    para: (item) => ({
      esFavorito: favoritos.includes(item.id),
      visto: vistos.includes(item.id),
      onToggleFavorito: toggleFavorito,
      onSelect: abrirDetalle,
      onHoverStart,
      onHoverEnd,
    }),
  };

  // ── Filtrado y ordenamiento del catálogo ──
  const filtrar = (lista, tipoForzado) => {
    const q = busqueda.trim().toLowerCase();
    const tipo = tipoForzado || filtros.tipo;
    const res = lista.filter((item) => {
      const texto = `${item.titulo} ${item.director} ${item.reparto.join(' ')}`.toLowerCase();
      return (
        (!q || texto.includes(q)) &&
        (tipo === 'todos' || item.tipo === tipo) &&
        (filtros.genero === 'todos' || item.genero === filtros.genero) &&
        (filtros.decada === 'todas' || Math.floor(item.anio / 10) * 10 === Number(filtros.decada)) &&
        item.calificacion >= filtros.minCalif
      );
    });
    const ordenes = {
      popular: (a, b) => a.id - b.id,
      calificacion: (a, b) => b.calificacion - a.calificacion,
      reciente: (a, b) => b.anio - a.anio,
      antiguo: (a, b) => a.anio - b.anio,
      az: (a, b) => a.titulo.localeCompare(b.titulo),
      za: (a, b) => b.titulo.localeCompare(a.titulo),
    };
    return res.sort(ordenes[filtros.orden]);
  };

  // Al escribir en el buscador desde Inicio, se muestran los resultados.
  const buscando = busqueda.trim().length > 0;

  const similares = selectedItem
    ? items.filter((i) => i.genero === selectedItem.genero && i.id !== selectedItem.id).slice(0, 8)
    : [];

  let pagina;
  if (buscando && (vista === 'inicio' || vista === 'libre' || vista === 'milista')) {
    const res = filtrar(items);
    pagina = (
      <Catalogo
        titulo={`Resultados para "${busqueda}"`}
        subtitulo="Busca por título, director o actor."
        items={res} generos={generos} filtros={filtros} setFiltros={setFiltros} cardProps={cardProps} mostrarTipo
      />
    );
  } else if (vista === 'peliculas' || vista === 'series') {
    const tipo = vista === 'peliculas' ? 'pelicula' : 'serie';
    pagina = (
      <Catalogo
        titulo={vista === 'peliculas' ? 'Películas' : 'Series'}
        subtitulo={`Explora ${items.filter((i) => i.tipo === tipo).length} ${vista === "peliculas" ? "películas" : "series"} y filtra por género, década o calificación.`}
        items={filtrar(items, tipo)} generos={generos} filtros={filtros} setFiltros={setFiltros} cardProps={cardProps}
      />
    );
  } else if (vista === 'libre') {
    pagina = <CineLibre items={items.filter((i) => i.completa)} onPlay={reproducir} onInfo={abrirDetalle} />;
  } else if (vista === 'milista') {
    pagina = (
      <MiLista
        items={items} favoritos={favoritos} vistos={vistos} calificaciones={calificaciones}
        cardProps={cardProps} onLimpiar={limpiarLista} setVista={setVista}
      />
    );
  } else {
    pagina = (
      <Inicio
        items={items} historial={historial} favoritos={favoritos} generos={generos}
        cardProps={cardProps} setVista={setVista}
        heroProps={{ favoritos, onToggleFavorito: toggleFavorito, onPlay: reproducir, onInfo: abrirDetalle }}
      />
    );
  }

  return (
    <div className="app">
      <Navbar
        vista={vista}
        setVista={(v) => { setBusqueda(''); setFiltros(FILTROS_INICIALES); setVista(v); }}
        busqueda={busqueda}
        setBusqueda={setBusqueda}
        totalFavoritos={favoritos.length}
        onSorpresa={sorpresa}
      />

      <main className={vista === 'inicio' && !buscando ? 'main main-home' : 'main'}>{pagina}</main>

      <Footer total={items.length} />

      <HoverPreview
        preview={preview}
        esFavorito={preview ? favoritos.includes(preview.item.id) : false}
        onToggleFavorito={toggleFavorito}
        onPlay={reproducir}
        onInfo={abrirDetalle}
        onEnter={() => clearTimeout(leaveTimer.current)}
        onLeave={onHoverEnd}
      />

      <MediaModal
        item={selectedItem}
        onClose={cerrarModal}
        esFavorito={selectedItem ? favoritos.includes(selectedItem.id) : false}
        visto={selectedItem ? vistos.includes(selectedItem.id) : false}
        miCalificacion={selectedItem ? calificaciones[selectedItem.id] || 0 : 0}
        similares={similares}
        onToggleFavorito={toggleFavorito}
        onToggleVisto={toggleVisto}
        onCalificar={calificar}
        onPlay={reproducir}
        onSelect={abrirDetalle}
      />

      <Player reproduccion={reproduccion} onClose={cerrarPlayer} />
      <Toast mensajes={toasts} />
    </div>
  );
}
