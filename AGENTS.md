# AGENTS.md - ProyectoAstro

## De qué trata la web
Migración a **Astro 7** de la recreación con fines educativos inspirada en `galaxytrail.com` (GalaxyTrail, LLC).
- Estudio indie fundado en 2011, conocido por juegos retro de plataformas/acción.
- Secciones: navbar fija (Sobre Nosotros, Blog, Prensa, Juegos, Contacto), hero "Desarrolladores Independientes de Videojuegos / Te traemos lo mejor en juegos de estilo retro" + botón Saber más, Sobre Nosotros, Nuestros Juegos (Freedom Planet 1, Freedom Planet 2, Grapple Force Rena), Blog, Contacto y Política de Privacidad como vistas separadas, footer Sobre Nosotros/Contáctanos/Enlaces. Todo el contenido visible está en español.
- No usar assets originales (logo, banners, videos, textos extensos) por copyright. Todo es código y texto propio para practicar layout.

## Estructura actual (Astro)
```
ProyectoAstro/
├── AGENTS.md
├── package.json            # astro ^7.4.13 + scripts dev/build/preview
├── package-lock.json
├── astro.config.mjs
├── tsconfig.json
├── .gitignore
├── public/
│   └── images/             # todas las imágenes (.svg, .png, .jpg, .apng)
├── src/
│   ├── content.config.ts    # colecciones: games (JSON) y posts (Markdown) con esquema zod
│   ├── content/posts/       # publicaciones en Markdown (frontmatter + cuerpo)
│   ├── data/games.json      # catálogo de juegos (loader file(); id = slug)
│   ├── lib/
│   │   ├── content.ts       # helpers: refId, byDateDesc, toGameCard, toPostCard
│   │   ├── cheapshark.ts    # cliente de la API externa (timeout, validación, escape HTML)
│   │   └── deals-panel.ts   # widget de ofertas: carga, vacío, error, reintento, caché
│   ├── layouts/
│   │   ├── BaseLayout.astro # <html>, <head>, CSS global, <slot /> y <script> del router
│   │   └── PageLayout.astro # BaseLayout + SiteHeader + <main> + SiteFooter (las páginas usan este)
│   ├── components/
│   │   ├── SiteHeader.astro, SiteFooter.astro
│   │   ├── GameCard.astro   # tarjeta de juego (variant full | compact)
│   │   ├── PostCard.astro   # tarjeta de publicación
│   │   ├── PageHero.astro   # cabecera de páginas internas
│   │   ├── StatusPill.astro # estado Disponible / En desarrollo
│   │   └── DealsPanel.astro # ofertas: estados + script (filters opcional)
│   ├── styles/
│   │   └── global.css       # copia de styles.css (tema espacial claro)
│   ├── pages/
│   │   ├── index.astro      # home: hero, Sobre Nosotros, destacados, novedades y ofertas
│   │   ├── nosotros/ prensa/ contacto/ privacidad/   # páginas propias (prensa y contacto con formularios demo)
│   │   ├── juegos/ (index + [slug]), blog/ (index + [slug]), ofertas/, 404.astro
│   └── assets/              # carpeta general (reservada; vacía)
└── dist/                    # generado por npm run build
```

### Rutas de assets en Astro
- Las imágenes están en `public/images/` y se referencian como `/images/nombre.ext` (ruta absoluta desde la raíz del sitio).
- El CSS se importa en el frontmatter de `BaseLayout.astro` (`import '../styles/global.css'`); Astro lo empaqueta y emite el `<link>` con hash. Ya no existe el `<link>` manual a `src/css/styles.css`.
- El JS de reveal y menú móvil va en un `<script>` al final de `BaseLayout.astro`; Astro lo empaqueta como módulo diferido. El `<script is:inline>` del `<head>` añade la clase `js` antes del pintado para evitar flash en los `.reveal`, y se restaura tras cada navegación en `astro:after-swap`.

### Navegación entre páginas
- Cada vista es una ruta real (`/`, `/juegos/`, `/blog/`, `/ofertas/`, `/prensa/`, `/contacto/`, `/privacidad/`). Ya no hay secciones ocultas ni router por hash.
- `BaseLayout.astro` incluye `<ClientRouter />` de `astro:transitions`: los clics en enlaces internos reemplazan el contenido sin recargar el documento. Los formularios de prensa y contacto usan `bindDemoForm()` (`src/lib/demo-form.ts`): no hay backend, solo resetean y muestran `.form-ok` por 4 s.
- Como `ClientRouter` no vuelve a ejecutar los scripts de cada página, cada script se engancha a `document.addEventListener('astro:page-load', ...)`. Los listeners de `window` (scroll/resize del `.reveal`) se registran una sola vez.
- `SiteHeader` marca el link activo con `.active` + `aria-current="page"` según su prop `active`; el footer es único y compartido.
- `.reveal` se vuelve a revisar en cada navegación (`astro:page-load`).

## Convenciones
- HTML en español (`lang="es"` en `BaseLayout.astro`). Estilos con Tailwind v4: utilidades en las plantillas; `src/styles/global.css` solo define tokens en `@theme`, variantes propias (`js:`, `revealed:`, `open:`) y `@utility` compartidas (`btn`, `kicker`, `tag`, `input-base`, `empty-state`, etc.). No usar CSS inline ni clases tradicionales nuevas. JS vanilla dentro de `<script>` de Astro.
- Imágenes nuevas van en `public/images/`.
- Para ver la web: `npm run dev` (http://localhost:4321). Para producción: `npm run build` y `npm run preview`. Ya no se abre `index.html` con `file://` porque las rutas `/images` requieren servidor HTTP.

## Historial de cambios
- [2026-12-06] Datos integrados con Content Collections: `games` desde `src/data/games.json` (`file()`) y `posts` desde `src/content/posts/*.md` (`glob()`), con relación `game: reference('games')`. Nueva página `/ofertas/` con la API externa de CheapShark (filtros de precio y orden que re-consultan la API, caché, estados de carga/vacío/error con reintento). Filtro por juego en el blog, detalle de post renderizado con `render()`, y estados vacíos cuando no hay juegos o publicaciones. Se eliminó `src/data/posts.json`, que había quedado sin uso tras migrar las publicaciones a Markdown.
- [2026-12-04] Instalado **Tailwind CSS 4.3.5** con `@tailwindcss/vite` 4.3.5: plugin añadido en `astro.config.mjs` (`vite.plugins`) y `@import "tailwindcss/theme.css"` + `@import "tailwindcss/utilities.css"` al inicio de `src/styles/global.css`. Se omite el preflight a propósito para no alterar los estilos base existentes; las clases de utilidad de Tailwind ya están disponibles en las páginas.
- [2026-11-23] Migrado el proyecto HTML a Astro 7.4.13: creado `ProyectoAstro/` con `package.json`, `astro.config.mjs`, `tsconfig.json`, `.gitignore`; copiadas las imágenes a `public/images/`; CSS a `src/styles/global.css`; convertido `index.html` en `src/pages/index.astro` con `BaseLayout.astro` (CSS importado, script inline de clase `js` y router empaquetado). El proyecto original `mi-proyecto-html/` se conserva sin cambios.
- [2026-11-23] Traducido todo el contenido visible al español: navbar, hero, About Us, Our Games, Press (texto, etiquetas y placeholders), Blog (Read More), Contact, Privacy Policy (8 párrafos) y footer. Se mantuvieron los hashes, IDs y rutas para no romper el router.

## Pendiente / ideas
- Agregar más iconos sociales si se piden.
- Agregar imágenes propias de juegos en `public/images/`.
- Mejorar responsive y hero con video propio.
