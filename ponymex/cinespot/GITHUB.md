# 🐙 Guía del repositorio en GitHub

## 1. Crear una organización (necesario para dar permiso de "solo lectura" a la maestra)
En un repositorio **personal** todos los colaboradores pueden editar; no existe el rol de solo
lectura. Por eso se usa una **organización gratuita**:

1. En GitHub: **+ (arriba a la derecha) → New organization → Free**.
2. Nombre sugerido: `ponymex-tecnm` (o el que quieran).
3. Invitar a los 3 integrantes como **Members** (uno queda como **Owner**).

## 2. Crear el repositorio y subir el proyecto
En la organización: **New repository** → nombre `ponymex` → **sin** README ni .gitignore.
Después, en la carpeta del proyecto:

```bash
git remote add origin https://github.com/ponymex-tecnm/ponymex.git
git push -u origin main
```

## 3. Permisos
**Repositorio → Settings → Collaborators and teams → Add people / Add teams**

| Persona | Rol | Puede |
|---|---|---|
| 3 integrantes | **Write** (o **Maintain**) | Subir cambios, crear ramas, aprobar PRs |
| Maestra | **Read** | Ver código, historial, issues, **descargar ZIP** y clonar. No puede modificar |

> Consejo: crea dos *teams* en la organización (`desarrolladores` → Write, `docentes` → Read).
> Si el repositorio es **privado**, la maestra solo lo ve si se le invita con rol Read.

## 4. Proteger la rama `main` (opcional, recomendado)
**Settings → Branches → Add rule** → `main` → ✔ *Require a pull request before merging* (1 aprobación).

## 5. Flujo de trabajo del equipo
```bash
git pull origin main                 # 1. traer lo último
git checkout -b feature/mi-cambio    # 2. rama para tu cambio
# ... editar ...
git add .
git commit -m "Agrega filtro por década"
git push -u origin feature/mi-cambio # 3. subir y abrir Pull Request en GitHub
```
Un compañero revisa el Pull Request y lo fusiona a `main`. Así queda la evidencia de trabajo
de cada integrante en el historial (*Insights → Contributors*).

## 6. Publicar la página (opcional): GitHub Pages
1. En `vite.config.js` agrega `base: '/ponymex/'`.
2. `npm run build` y sube la carpeta `dist` con la acción **Deploy static content to Pages**
   (*Settings → Pages → Source: GitHub Actions*).
