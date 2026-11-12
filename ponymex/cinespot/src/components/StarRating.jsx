import React, { useState } from 'react';

// Calificación personal del usuario (1 a 5 estrellas).
export default function StarRating({ valor = 0, onChange }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="star-rating" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          className={(hover || valor) >= n ? 'star on' : 'star'}
          onMouseEnter={() => setHover(n)}
          onClick={() => onChange(valor === n ? 0 : n)}
          aria-label={`${n} estrellas`}
        >
          ★
        </button>
      ))}
      <span className="star-label">{valor ? `Tu calificación: ${valor}/5` : 'Califica este título'}</span>
    </div>
  );
}
