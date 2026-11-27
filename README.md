# FriuliDevs — sitio web

Astro 7 + TypeScript, prerenderizado y servido por un pequeño servidor Node (`server.mjs`)
en Railway. Italiano por defecto (`/`) e inglés en `/en/`.

## Desarrollo local

Requisitos: Node 24 (ver `.nvmrc`).

```sh
npm install
npm run dev          # http://localhost:4321 (muestra también los borradores del Magazine)
```

| Script                      | Qué hace                                                 |
| --------------------------- | -------------------------------------------------------- |
| `npm run build`             | Build de producción en `dist/`                           |
| `npm start`                 | Arranca el servidor de producción (`server.mjs`, `PORT`) |
| `npm run check`             | Comprobación de tipos (`astro check`)                    |
| `npm run lint`              | ESLint                                                   |
| `npm run format` / `:check` | Prettier                                                 |
| `npm run test:e2e`          | Playwright + axe (hace su propio build, con borradores)  |

La primera vez que se ejecuten los tests puede hacer falta `npx playwright install chromium`.
`npm run test:e2e` deja en `dist/` un build **con borradores**: antes de desplegar a mano,
vuelve a ejecutar `npm run build` (Railway siempre hace su propio build).

## Variables de entorno

Copia `.env.example` a `.env` (nunca se commitea):

| Variable        | Uso                                                            |
| --------------- | -------------------------------------------------------------- |
| `BREVO_API_KEY` | Clave de la API transaccional de Brevo                         |
| `CONTACT_TO`    | Buzón que recibe los mensajes del formulario                   |
| `CONTACT_FROM`  | Remitente (verificado en Brevo)                                |
| `PORT`          | Puerto del servidor (Railway lo define solo; por defecto 8080) |

Sin las variables de Brevo el sitio funciona, pero el formulario responde con un error
genérico. Los datos del formulario no se guardan ni se registran en los logs.

## Estructura

```
server.mjs               servidor de producción: cabeceras de seguridad + handler de Astro
src/
  actions/index.ts       Action del formulario (validación, antispam, Brevo)
  components/            secciones de la home, header, menú móvil, footer…
  components/hero-lines*.ts  geometría y animación de las líneas del hero
  config/site.ts         datos pendientes ([P.IVA], [EMAIL], [URL]…) en un solo sitio
  content/magazine/      artículos (Markdown), una carpeta por idioma
  i18n/{it,en}.json      textos; el inglés está marcado como borrador ("_status": "draft")
  layouts/               Base (SEO, JSON-LD) y Legal
  lib/                   Magazine, RSS, esquema del formulario
  pages/                 rutas (IT en la raíz, EN en /en/)
  styles/                tokens, base y movimiento
tests/                   Playwright + axe
```

## Textos e idiomas

- Todos los textos de interfaz y de la home están en `src/i18n/it.json` y `src/i18n/en.json`.
- Cada cadena inglesa es `{ "text": "…", "_status": "draft" }` hasta que se revise; al
  aprobarla, quita `_status` (o sustituye el objeto por la cadena).
- Si falta una clave en inglés, `npm run check` falla.
- El nombre de la sección editorial está en una sola clave: `magazine.name`.
- En el manifiesto, las palabras entre `*asteriscos*` terminan en color acento.

## Publicar un artículo

1. Crea `src/content/magazine/it/<slug>.md` (y, si hay traducción,
   `src/content/magazine/en/<slug>.md` con **el mismo `<slug>`**: así se enlazan entre sí).
2. Pon la portada junto al archivo (p. ej. `./mi-portada.jpg`, ideal 1600×900).
3. Frontmatter:

   ```yaml
   ---
   title: 'Título'
   description: 'Descripción breve (tarjetas, SEO y RSS)'
   category: 'Categoría'
   pubDate: 2026-12-01
   cover: ./mi-portada.jpg
   coverAlt: 'Descripción de la imagen'
   lang: it # o en
   draft: false
   ---
   ```

4. Con `draft: true` el artículo solo se ve en `npm run dev`.
5. Con el primer artículo publicado aparecen solos: `/magazine/`, la sección en la home, el
   enlace en la navegación y el feed (`/rss.xml`, `/en/rss.xml`). Sin artículos, no existen.

El artículo `it/esempio-bozza.md` es solo un ejemplo para probar la plantilla: no lo publiques.

## Despliegue en Railway

- `railway.json` ya define build (`npm run build`), arranque (`npm run start`), healthcheck
  (`/health`) y región EU West (Ámsterdam), para que los datos del formulario se procesen en la UE.
- Configura en Railway las variables de Brevo (ver arriba).
- Antes de salir a producción, sustituye `https://dominio.example` en `astro.config.mjs`
  por el dominio definitivo (canonical, sitemap, RSS y Open Graph dependen de él).

### Cabeceras

`server.mjs` añade CSP, `Referrer-Policy`, `X-Content-Type-Options`, HSTS y
`Permissions-Policy` a todas las respuestas. El adaptador de Node sirve `/_astro/*` (JS, CSS,
fuentes, imágenes) con `Cache-Control: immutable`. Si se añade analítica o un captcha, amplía la
CSP en `server.mjs` con sus dominios (y, para cookies no esenciales, un banner de consentimiento).

## Pendientes (no inventar: se completan con datos reales)

- Textos de identidad y "Chi siamo"; subtítulo del hero y textos del Metodo (provisionales).
- Revisión de la traducción inglesa y del italiano de los servicios.
- Nombre definitivo de la sección editorial (`magazine.name`).
- Logo definitivo, imagen OG (`public/og-default.png` es provisional), `[P.IVA]`, `[EMAIL]`,
  URL de LinkedIn (`src/config/site.ts`) y dominio (`astro.config.mjs`).
- Textos legales de privacy, cookie y términos.
