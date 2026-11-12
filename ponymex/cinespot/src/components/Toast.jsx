import React from 'react';

export default function Toast({ mensajes }) {
  return (
    <div className="toast-container" aria-live="polite">
      {mensajes.map((m) => (
        <div key={m.id} className="toast">{m.texto}</div>
      ))}
    </div>
  );
}
