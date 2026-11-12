# 🍿 PONYMEX — Explorador de Películas y Series

**Materia:** Programación del Lado del Cliente · **Tema 3:** Manejo de Frameworks
**Institución:** Instituto Tecnológico de Morelia (TecNM)

| Integrante | Rol |
|---|---|
| Oscar Aramis Valadez Ayala | Desarrollo |
| _Integrante 2_ | Desarrollo |
| _Integrante 3_ | Desarrollo |

---

## 🚀 Tecnología seleccionada
**React 18** con **Vite**. React construye la interfaz con **componentes** reutilizables que reciben
datos por **props**, guardan información con **estado** (`useState`) y reaccionan a **eventos**
(clics, escritura, cursor).

## 🛠️ Instalación y ejecución
Requisito: Node.js 18 o superior.

```bash
git clone https://github.com/ORGANIZACION/ponymex.git
cd ponymex
npm install
npm run dev        # abre http://localhost:5173
```

Otros comandos:

| Comando | Qué hace |
|---|---|
| `npm run build` | Genera la versión de producción en `dist/` |
| `npm run preview` | Sirve la versión de producción |
| `npm run posters` | Descarga los pósters reales desde Wikipedia a `public/posters/` (para que funcionen sin internet en la demo) |
| `npm run verificar` | Revisa que todos los tráileres de YouTube existan y se puedan incrustar |

## ✅ Requisitos funcionales cubiertos
1. **Catálogo de 69 títulos** en un arreglo de objetos (`src/data/mediaData.js`).
2. **Tarjetas** con póster real, título, género, año, tipo y calificación.
3. **Búsqueda** por título (también por director o actor). Atajo: tecla `/`.
4. **Filtros** por tipo, género, década y calificación + ordenamiento.
5. **Detalle** al seleccionar una tarjeta: tráiler incrustado, sinopsis, año, duración/temporadas, reparto, títulos similares.
6. **Favoritos**: marcar y desmarcar (se guardan en `localStorage`).
7. **Sección "Mi Lista"**: favoritos, vistos, calificaciones y estadísticas.

### Extras
- 🎞️ **Vista previa al pasar el cursor**: tras ~0.6 s aparece una tarjeta flotante con el tráiler reproduciéndose en silencio (botón para activar el sonido).
- ▶️ **Tráileres dentro del portal** (YouTube incrustado), sin redirigir a YouTube.
- 🆓 **Cine Libre**: películas **completas** reproducibles en la página (dominio público / Creative Commons).
- 🏆 Top 10, estrenos, filas por género, banner destacado con tráiler de fondo.
- 👁 Marcar como visto · ★ Calificación personal · 🎲 "Sorpréndeme" · 🕑 Vistos recientemente · notificaciones.
- 📱 Diseño adaptable (celular, tableta, escritorio).

## 🧩 Componentes

```
src/
├── App.jsx                 Estado global, navegación, filtrado y acciones
├── data/mediaData.js       Catálogo (arreglo de objetos)
├── hooks/
│   ├── useLocalStorage.js  useState que se guarda en el navegador
│   └── usePoster.js        Obtiene el póster real (local → Wikipedia → respaldo)
├── utils/media.js          URLs de YouTube / Internet Archive
├── components/
│   ├── Navbar.jsx          Logo, secciones, buscador, botón Sorpréndeme
│   ├── Hero.jsx            Banner principal rotativo con tráiler de fondo
│   ├── MediaRow.jsx        Carrusel horizontal de tarjetas
│   ├── MediaGrid.jsx       Cuadrícula de tarjetas
│   ├── MediaCard.jsx       Tarjeta individual (póster, título, género, favorito)
│   ├── HoverPreview.jsx    Vista previa flotante con tráiler al pasar el cursor
│   ├── Filters.jsx         Chips de género + selects de década/calificación/orden
│   ├── MediaModal.jsx      Detalle del título con tráiler incrustado
│   ├── Player.jsx          Reproductor a pantalla completa (tráiler o película)
│   ├── StarRating.jsx      Calificación personal de 1 a 5 estrellas
│   ├── Poster.jsx          Imagen del póster con diseño de respaldo
│   ├── Toast.jsx           Notificaciones
│   └── Footer.jsx
└── views/
    ├── Inicio.jsx          Banner + filas por categoría
    ├── Catalogo.jsx        Películas / Series / resultados de búsqueda
    ├── CineLibre.jsx       Películas completas legales
    └── MiLista.jsx         Favoritos, vistos, calificaciones y estadísticas
```

**Comunicación entre componentes:** `App` guarda el estado (favoritos, filtros, título seleccionado…)
y lo pasa hacia abajo con *props*; los hijos avisan cambios llamando funciones recibidas por props
(`onToggleFavorito`, `onSelect`, `onPlay`).

## ➕ Cómo agregar un título
Agrega un objeto a `src/data/mediaData.js`:

```js
{
  id: 70, titulo: 'Nombre', tipo: 'pelicula', genero: 'Drama', anio: 2024, duracion: '2h 00m',
  calificacion: 8.0, clasificacion: 'B', director: '...', reparto: ['...'],
  sinopsis: '...',
  wiki: 'Título exacto del artículo en Wikipedia en inglés',   // para el póster
  trailer: 'ID_DE_YOUTUBE',                                     // lo que va después de watch?v=
}
```

## ⚖️ Nota sobre videos
Los tráileres se **incrustan** con el reproductor oficial de YouTube (permitido por YouTube).
No se descargan videos de YouTube porque sus términos de uso lo prohíben y los archivos harían
el repositorio enorme. Las películas completas de **Cine Libre** son de dominio público o
Creative Commons. Para agregar otra película completa, solo usa contenido con esas licencias o
subido gratis por el propio estudio a su canal oficial:
`completa: { fuente: 'youtube', src: 'ID', licencia: 'Gratis · Canal oficial' }`.
