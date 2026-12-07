# GalaxyTrail — Recreación educativa en Astro

Sitio web de práctica inspirado en [galaxytrail.com](https://galaxytrail.com), el estudio indie de juegos retro de plataformas y acción. Está pensado para aprender arquitectura con Astro, colecciones de contenido, consumo de APIs externas y diseño responsivo con Tailwind CSS.

> **Aviso:** es una recreación con fines educativos. No está afiliada a GalaxyTrail, LLC. Los textos son originales escritos para practicar; los títulos de juegos y las imágenes son de sus respectivos titulares.

## Funcionalidades

- **Catálogo de juegos** (`/juegos/`) con filtros por género y estado.
- **Detalle de juego** (`/juegos/[slug]`) con noticias y juegos relacionados.
- **Blog** (`/blog/`) con filtros por etiqueta y juego, y detalle de publicación (`/blog/[slug]`).
- **Ofertas en vivo** (`/ofertas/`) con precios de PC desde la API pública de [CheapShark](https://apidocs.cheapshark.com/). Permite filtrar por precio máximo y ordenar resultados. Muestra estados de carga, vacío y error, con reintento.
- **Páginas estáticas:** Sobre Nosotros, Prensa, Contacto (formularios de demostración) y Política de Privacidad.
- **Navegación fluida** entre páginas con `ClientRouter` de Astro, sin recargas completas.
- **Página 404** para rutas inexistentes.

## Stack

| Área | Tecnología |
| --- | --- |
| Framework | [Astro 7](https://astro.build) (salida estática) |
| Estilos | [Tailwind CSS 4.3](https://tailwindcss.com) con `@import "tailwindcss"` y tokens en `@theme` |
| Contenido | Content Collections: juegos desde JSON (`file()`), publicaciones desde Markdown (`glob()`), validadas con zod |
| API externa | CheapShark (sin clave de API) |

## Requisitos

- **Node.js 22.23.4 o superior** (requerido por Astro 7).
- npm (incluido con Node.js).

## Instalación

```bash
git clone https://github.com/<tu-usuario>/<tu-repositorio>.git
cd <tu-repositorio>
npm install
```

## Modo de uso

Desde la carpeta del proyecto, ejecuta:

```bash
npm install
npm run dev
```

Luego abre `http://localhost:4321` en el navegador. Para revisar la versión de producción, usa `npm run build` seguido de `npm run preview`.

## Comandos

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo en `http://localhost:4321` |
| `npm run build` | Genera el sitio estático en `dist/` |
| `npm run preview` | Sirve `dist/` localmente para revisar el build |

## Estructura

```
src/
├── components/   # Piezas reutilizables: GameCard, PostCard, PageHero, DealsPanel…
├── content.config.ts   # Definición de colecciones (games, posts) y sus esquemas
├── content/posts/      # Publicaciones en Markdown
├── data/games.json     # Catálogo de juegos
├── layouts/      # BaseLayout (documento) y PageLayout (header + main + footer)
├── lib/          # Helpers de contenido, cliente de CheapShark, widget de ofertas
├── pages/        # Rutas: estáticas y dinámicas ([slug]) con getStaticPaths
└── styles/       # global.css: @import de Tailwind y tokens de diseño
public/images/    # Imágenes estáticas
```

### Cómo se conectan las secciones

Cada juego tiene un `id` (slug). Las publicaciones referencian a un juego con `reference('games')`, así que el detalle de juego lista sus noticias, el blog enlaza a su juego y las ofertas se consultan usando los títulos del catálogo.

## Diseño y tokens

Los colores, sombras, tipografías y gradientes están definidos como variables en el bloque `@theme` de `src/styles/global.css`. Para cambiar la paleta, edita solo ese bloque.

## Licencia y créditos

Código con fines educativos. Las imágenes de `public/images/` pertenecen a sus autores y deben reemplazarse antes de reutilizar el proyecto con fines comerciales.
