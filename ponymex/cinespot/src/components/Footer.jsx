import React from 'react';

export default function Footer({ total }) {
  return (
    <footer className="footer">
      <div className="footer-logo">PONY<span className="logo-highlight">MEX</span></div>
      <p>Explorador de películas y series · {total} títulos en el catálogo</p>
      <p className="footer-small">
        Proyecto T3 · Programación del lado del cliente · Hecho con React + Vite.
        Pósters: Wikipedia. Tráileres: YouTube (incrustados). Películas completas: solo contenido
        de dominio público o Creative Commons.
      </p>
    </footer>
  );
}
