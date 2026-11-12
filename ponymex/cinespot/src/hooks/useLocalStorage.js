import { useEffect, useState } from 'react';

// Igual que useState, pero guarda el valor en localStorage para que
// favoritos, calificaciones e historial no se pierdan al recargar.
export default function useLocalStorage(clave, valorInicial) {
  const [valor, setValor] = useState(() => {
    try {
      const guardado = localStorage.getItem(clave);
      return guardado !== null ? JSON.parse(guardado) : valorInicial;
    } catch {
      return valorInicial;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(clave, JSON.stringify(valor));
    } catch {
      /* almacenamiento no disponible: se ignora */
    }
  }, [clave, valor]);

  return [valor, setValor];
}
