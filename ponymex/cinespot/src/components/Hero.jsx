import Icon from './Icon';
import React, { useEffect, useRef, useState } from 'react';
import { ytEmbed, ytThumb, ytComando, tipoLabel, colorDe } from '../utils/media';

const DURACION = 25; // segundos que dura cada película en pantalla antes de pasar a la siguiente

// Carrusel principal estilo plataforma de streaming:
// muestra películas destacadas del catálogo con su tráiler reproduciéndose de fondo.
// - Botón de sonido para escuchar el tráiler sin salir de la página.
// - Flechas, indicadores con barra de progreso y teclas ← → para cambiar de película.
// - Se pausa al pasar el cursor, al activar el sonido o al bajar con el scroll.
export default function Hero({ items, favoritos, onToggleFavorito, onPlay, onInfo }) {
  const [indice, setIndice] = useState(0);
  const [montarVideo, setMontarVideo] = useState(false);
  const [videoListo, setVideoListo] = useState(false);
  const [sonido, setSonido] = useState(false);
  const [hover, setHover] = useState(false);
  const [visible, setVisible] = useState(true);
  const seccion = useRef(null);
  const iframe = useRef(null);
  const item = items[indice];

  const total = items.length;
  const ir = (n) => setIndice(n);
  // Actualización funcional: varios clics seguidos avanzan correctamente.
  const siguiente = () => setIndice((i) => (i + 1) % total);
  const anterior = () => setIndice((i) => (i - 1 + total) % total);

  // Al cambiar de película: primero se ve la imagen y después de un momento entra el tráiler.
  useEffect(() => {
    setMontarVideo(false);
    setVideoListo(false);
    const t = setTimeout(() => setMontarVideo(true), 1200);
    return () => clearTimeout(t);
  }, [indice]);

  // Detecta si el banner está en pantalla para pausar el tráiler al hacer scroll.
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => setVisible(e.intersectionRatio > 0.35), { threshold: [0, 0.35, 1] });
    if (seccion.current) obs.observe(seccion.current);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!videoListo) return;
    ytComando(iframe.current, visible ? 'playVideo' : 'pauseVideo');
  }, [visible, videoListo]);

  useEffect(() => {
    if (videoListo) ytComando(iframe.current, sonido ? 'unMute' : 'mute');
  }, [sonido, videoListo]);

  // Flechas del teclado (solo si no se está escribiendo en el buscador).
  useEffect(() => {
    const tecla = (e) => {
      if (!visible || /input|textarea/i.test(document.activeElement?.tagName)) return;
      if (e.key === 'ArrowRight') siguiente();
      if (e.key === 'ArrowLeft') anterior();
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  });

  if (!item) return null;
  const esFav = favoritos.includes(item.id);
  const pausado = hover || sonido || !visible;

  // Antes de abrir el reproductor o el detalle, se silencia el tráiler de fondo.
  const silenciarYAbrir = (accion) => {
    setSonido(false);
    ytComando(iframe.current, 'pauseVideo');
    accion();
  };

  return (
    <section
      ref={seccion}
      className="hero"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      aria-roledescription="carrusel"
      aria-label="Películas destacadas"
    >
      <div
        className="hero-bg"
        key={item.id}
        style={{ background: `radial-gradient(circle at 75% 35%, hsl(${colorDe(item.titulo)} 70% 35%), #07080d 70%)` }}
      >
        <img
          src={ytThumb(item.trailer, 'maxresdefault')}
          onError={(e) => {
            const img = e.currentTarget;
            if (img.src.includes('maxres')) img.src = ytThumb(item.trailer, 'hqdefault');
            else img.style.display = 'none';
          }}
          alt=""
        />
        {montarVideo && item.trailer && (
          <iframe
            ref={iframe}
            className={`hero-video ${videoListo ? 'listo' : ''}`}
            src={ytEmbed(item.trailer, { mute: true, controles: false, loop: true, api: true })}
            title={`Tráiler de ${item.titulo}`}
            allow="autoplay; encrypted-media"
            tabIndex={-1}
            // Se espera un poco tras cargar para no mostrar la pantalla de carga de YouTube.
            onLoad={() => setTimeout(() => setVideoListo(true), 1800)}
          />
        )}
      </div>
      <div className="hero-shade" />

      <div className="hero-content" key={`c-${item.id}`}>
        <span className="hero-kicker">
          <span className="hero-brand">PONYMEX</span> · {tipoLabel(item.tipo)}
        </span>
        <h1 className="hero-title">{item.titulo}</h1>
        <div className="hero-meta">
          <span className="rating">★ {item.calificacion.toFixed(1)}</span>
          <span>{item.anio}</span>
          <span>{item.duracion}</span>
          <span className="pill">{item.genero}</span>
        </div>
        <div className="hero-buttons">
          <button className="btn btn-primary" onClick={() => silenciarYAbrir(() => onPlay(item, 'trailer'))}>
            <Icon name="play" size={22} /> Ver tráiler
          </button>
          <button className="btn btn-glass" onClick={() => silenciarYAbrir(() => onInfo(item))}>
            <Icon name="info" size={22} /> Más información
          </button>
          <button className={`btn btn-icon ${esFav ? 'active' : ''}`} onClick={() => onToggleFavorito(item.id)} title={esFav ? 'Quitar de Mi Lista' : 'Agregar a Mi Lista'}>
            <Icon name={esFav ? 'check' : 'plus'} size={22} />
          </button>
        </div>
        <p className="hero-sinopsis">{item.sinopsis}</p>
      </div>

      {items.length > 1 && (
        <>
          <button className="hero-arrow left" onClick={anterior} aria-label="Película anterior"><Icon name="left" size={34} /></button>
          <button className="hero-arrow right" onClick={siguiente} aria-label="Película siguiente"><Icon name="right" size={34} /></button>
        </>
      )}

      <div className="hero-side">
        {item.trailer && (
          <button
            className="hero-sound"
            onClick={() => setSonido(!sonido)}
            title={sonido ? 'Silenciar tráiler' : 'Escuchar tráiler'}
            aria-label={sonido ? 'Silenciar tráiler' : 'Escuchar tráiler'}
          >
            <Icon name={sonido ? 'volume' : 'mute'} size={20} />
          </button>
        )}
        <span className="hero-age">{item.clasificacion}</span>
      </div>

      {items.length > 1 && (
        <div className="hero-dots" role="tablist">
          {items.map((it, i) => (
            <button
              key={it.id}
              role="tab"
              aria-selected={i === indice}
              className={i === indice ? 'dot active' : 'dot'}
              onClick={() => ir(i)}
              aria-label={it.titulo}
              title={it.titulo}
            >
              {i === indice && (
                <span
                  key={item.id}
                  className="dot-progress"
                  style={{ animationDuration: `${DURACION}s`, animationPlayState: pausado ? 'paused' : 'running' }}
                  onAnimationEnd={siguiente}
                />
              )}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
