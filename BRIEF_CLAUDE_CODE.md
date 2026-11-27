# FriuliDevs — Brief técnico para construir el sitio

Este documento es la especificación para construir el sitio web de FriuliDevs. Va acompañado de:

- `prototipo-homepage.dc.html` — prototipo validado de la homepage (dirección visual "Strati"). Es la **referencia visual y de comportamiento**. Está escrito en el formato de una herramienta de diseño: `{{variable}}` son valores, `<sc-for>` son bucles, `<sc-if>` condicionales y la clase `Component` al final contiene los datos y la lógica. **Hay que portarlo a componentes Astro, no copiarlo tal cual.** Los estilos inline del prototipo deben pasar a CSS con tokens.
- `brief-diseno-contenido-web.md` — brief de contenido aprobado (en español). Manda sobre cualquier texto del prototipo.

Trabaja por etapas (ver §14), con un commit por etapa, y para preguntarme antes de tomar decisiones que contradigan este documento.

---

## 1. Reglas que no se negocian

- **No inventar contenido.** Nada de textos de marca, artículos, proyectos, clientes, cifras o miembros del equipo inventados. Donde falte un dato, usar un placeholder visible entre corchetes: `[P.IVA]`, `[EMAIL]`.
- **Portfolio y equipo: fuera.** No crear secciones ni páginas vacías tipo "Próximamente". La arquitectura debe permitir añadirlos más adelante.
- **Tono:** profesional pero cercano, tuteo en italiano (_tu_, no _voi_), sin tecnicismos innecesarios ni promesas exageradas. **No empezar frases negando** ("Non partiamo da…", "non solo X, ma Y"): suena a texto generado.
- **No cambiar** las animaciones ni la composición validadas en el prototipo sin preguntar.
- Accesibilidad AA, `prefers-reduced-motion` respetado en todo, y buen rendimiento (objetivo Lighthouse ≥ 95 en las cuatro categorías, en móvil).

## 2. Stack

| Pieza       | Elección                                                                                                                                                                                       |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework   | **Astro** (última versión estable) + **TypeScript** estricto                                                                                                                                   |
| Adaptador   | `@astrojs/node` en modo `standalone` (hosting en Railway)                                                                                                                                      |
| Renderizado | `output: 'static'` con adaptador: todo prerenderizado, salvo la Action del formulario y `/health`                                                                                              |
| Estilos     | CSS propio con custom properties (tokens). Sin Tailwind ni librerías de UI                                                                                                                     |
| Animaciones | CSS scroll-driven animations (`animation-timeline: view()/scroll()`, ya Baseline en Chrome, Safari y Firefox 159+) + un módulo TS vanilla para el hero. **Sin GSAP ni librerías de animación** |
| Menú móvil  | Elemento nativo `<dialog>`                                                                                                                                                                     |
| Contenido   | Astro Content Collections (Markdown) para el Magazine                                                                                                                                          |
| Imágenes    | `astro:assets`                                                                                                                                                                                 |
| Fuentes     | Self-hosted con `@fontsource-variable/archivo`, `@fontsource-variable/inter`, `@fontsource-variable/jetbrains-mono` (no cargar Google Fonts remoto: RGPD)                                      |
| Formulario  | Astro Actions + validación zod (`astro:schema`) + envío por API de **Brevo** (proveedor UE)                                                                                                    |
| SEO         | `@astrojs/sitemap`, `@astrojs/rss`, JSON-LD hecho a mano                                                                                                                                       |
| Calidad     | ESLint, Prettier, `@astrojs/check`, Playwright + `@axe-core/playwright`                                                                                                                        |

Mantener las dependencias al mínimo. Si propones añadir alguna otra, justifícala antes.

## 3. Internacionalización

- Italiano por defecto **sin prefijo** (`/`), inglés con prefijo (`/en/`). Usar el i18n routing nativo de Astro (`i18n: { locales: ['it','en'], defaultLocale: 'it', routing: { prefixDefaultLocale: false } }`).
- Textos de interfaz en diccionarios `src/i18n/it.json` y `src/i18n/en.json`, con un helper `t(locale, key)` tipado.
- **Las traducciones al inglés están pendientes.** Crea la versión EN como borrador de traducción fiel del italiano y marca cada cadena del diccionario EN con un comentario o una clave `_status: "draft"` para revisarla. No adaptes ni amplíes contenido al traducir.
- Cada página: `<html lang>`, `<link rel="alternate" hreflang="it|en|x-default">`, canonical, `og:locale`, título y descripción por idioma.
- Selector IT/EN visible en el header y en el menú móvil: enlaza a **la misma página** en el otro idioma (no a la home) y marca el actual con `aria-current="true"`.
- Rutas: la home es una sola página con anclas (§6); el Magazine vive en `/magazine/` y `/en/magazine/`.

## 4. Tokens de diseño

Extraídos del prototipo. Definirlos en `src/styles/tokens.css`.

```css
:root {
  /* Superficies */
  --bg: #0e1013;
  --surface: #121519; /* tarjetas de servicios */
  --surface-2: #14171b; /* sección Metodo, tarjetas Magazine */
  --surface-3: #1b1f24; /* placeholder de imagen */
  /* Líneas */
  --line-1: #23272d; /* bordes de sección y tarjeta */
  --line-2: #2a2e34; /* separadores de lista */
  --line-3: #343941; /* bordes de controles */
  --line-4: #3a3f47; /* botón secundario, líneas del método */
  --rail: #262a30; /* fondo de la barra del método */
  /* Texto */
  --text: #ece8e1;
  --text-2: #c4c0b8;
  --muted: #9a9690;
  --muted-2: #8c8882;
  /* Acento "piedra" */
  --accent: #c9b48a;
  --accent-light: #e4d3ae; /* líneas bajo la lupa del hero */
  --on-accent: #0e1013;
  --on-accent-2: #2a2620; /* texto secundario sobre fondo piedra */
  /* Formulario (sobre fondo piedra) */
  --field-bg: #d9c9a6;
  --field-line: #6e6352;
  --field-hint: #3e382e;

  --font-display:
    'Archivo Variable', system-ui, sans-serif; /* titulares, con font-stretch 106–125% */
  --font-body: 'Inter Variable', system-ui, sans-serif;
  --font-mono: 'JetBrains Mono Variable', ui-monospace, monospace; /* etiquetas en mayúsculas */

  --container: 1280px;
  --gutter: clamp(20px, 4vw, 48px);
  --section-y: clamp(80px, 10vw, 140px);
  --radius: 2px;
  --ease: cubic-bezier(0.2, 0.8, 0.2, 1);
}
```

Tipografía (ver prototipo para cada caso):

- H1 hero: Archivo 600, `font-stretch: 118%`, `clamp(44px, 7.4vw, 104px)`, `line-height: .98`, `letter-spacing: -0.035em`.
- H2 de sección: Archivo 600, `font-stretch: 112%`, `clamp(34px, 4.4vw, 58px)`, `line-height: 1.04`, `letter-spacing: -0.03em`.
- Eyebrow: JetBrains Mono 13px, mayúsculas, `letter-spacing: .14em`, color `--accent`.
- Cuerpo: Inter 17px / 1.6.

Isotipo (SVG inline, trazo `--accent`, 2.4px, `stroke-linecap: square`), viewBox `0 0 30 30`:
`M5 4v22` · `M5 4h14` · `M5 13h10` · `M11 22h5a8 8 0 0 0 8-8V4`. Junto al texto "FriuliDevs" en Archivo 700, `font-stretch: 112%`. Es provisional: el logo final sigue abierto.

## 5. Estructura de archivos sugerida

```
src/
  components/
    Header.astro          # logo, nav, selector de idioma, barra de progreso, botón hamburguesa
    MobileMenu.astro      # <dialog>
    Hero.astro            # hero anclado + manifiesto
    hero-lines.ts         # módulo de animación del hero
    Services.astro
    Method.astro
    Audience.astro        # "Per chi lavoriamo"
    MagazinePreview.astro
    ContactForm.astro
    Footer.astro
    Logo.astro
  content/
    magazine/it/*.md
    magazine/en/*.md
  content.config.ts
  i18n/{it,en}.json, i18n/utils.ts
  layouts/Base.astro      # head, SEO, fuentes, JSON-LD
  pages/
    index.astro, en/index.astro
    magazine/index.astro, magazine/[slug].astro
    en/magazine/index.astro, en/magazine/[slug].astro
    privacy.astro, en/privacy.astro
    404.astro
    health.ts             # prerender = false, devuelve 200 "ok"
    rss.xml.ts
  actions/index.ts        # Action del formulario
  styles/{tokens,base,motion}.css
```

## 6. Homepage (una página con anclas)

Orden y contenido **en italiano**, tal como quedó validado:

### Header (sticky)

- Fondo `rgba(14,16,19,.86)` con `backdrop-filter: blur(10px)` y borde inferior `--line-1`.
- Enlaces: Servizi (`#servizi`), Metodo (`#metodo`), Magazine (`/magazine/`), Contatti (`#contatti`).
- Selector IT/EN tipo píldora (JetBrains Mono 13px); el activo con fondo `--accent`.
- **Barra de progreso de lectura**: 2px `--accent` en el borde inferior del header, `scaleX` ligado a `animation-timeline: scroll(root)`.
- **≤ 860px**: se ocultan enlaces y selector, aparece un botón hamburguesa de 48×48 (`aria-label="Apri menu"`, `aria-expanded`, `aria-controls`). Abre `MobileMenu`.
- Importante: el `<dialog>` debe quedar **fuera** del `<header>` (el `backdrop-filter` del header crea un containing block que rompería el `position: fixed`).

### Menú móvil (`<dialog>` modal)

- Panel desde la derecha, `width: min(86vw, 400px)`, fondo `--surface`, borde izquierdo `--line-1`, entrada con `transform` 450ms `--ease`. `::backdrop` `rgba(8,9,11,.6)` con `blur(2px)`.
- Contenido: etiqueta "Menu", botón ✕ (48×48, `aria-label="Chiudi menu"`), los cuatro enlaces en Archivo 600 30px con flecha `→` en `--accent`, y abajo el CTA "Parliamo delle tue idee" y el selector IT/EN.
- Cierra con ✕, Escape (nativo de `<dialog>`), clic en el backdrop o al elegir un enlace. El foco vuelve a la hamburguesa.

### Hero anclado + manifiesto (`#top`)

Es la pieza clave. Estructura:

```
<section id="top">                         ← alto total ≈ 1 pantalla de hero + bloque del manifiesto
  <div class="stage" sticky top:0 height:min(100vh,960px) overflow:hidden aria-hidden>
     svg base (22 líneas)  · svg "lupa" (mismas líneas, enmascaradas) · línea de acento
  </div>
  <div class="content" margin-top: calc(min(100vh,960px) * -1)>
     bloque hero (min-height: calc(min(100vh,960px) - 66px), centrado verticalmente)
     bloque manifiesto (min-height: min(85vh,800px), texto alineado arriba)
  </div>
</section>
```

Contenido del hero:

- Eyebrow en dos bloques que **nunca se parten por dentro**: `Ingegneria del software` · `Friuli-Venezia Giulia`. Contenedor flex con wrap, `column-gap: 1.8em`, `overflow: hidden`. Cada bloque con `white-space: nowrap`. El "·" es un `::before` del segundo bloque, posicionado en el hueco, de modo que si el bloque baja de línea el punto queda recortado.
- H1: `Risolviamo problemi.` / `Creiamo software.` (la segunda línea en `--muted`). Cada línea entra al cargar deslizándose desde abajo dentro de una máscara (`overflow: hidden`), 1.1s `--ease`, la segunda con 160ms de retraso.
- Subtítulo (**provisional**): `Software su misura, automazione e modernizzazione per aziende che vogliono lavorare meglio.`
- CTA primario `Parliamo delle tue idee →` (fondo `--accent`, enlaza a `#contatti`) y secundario `Cosa facciamo` (borde `--line-4`, enlaza a `#servizi`). Altura mínima 52px.
- Indicador "Scorri" con una línea vertical de 1px que pulsa.

Animación de las líneas (`hero-lines.ts`): portar la lógica del prototipo (`line()`, `loop()`, `sm()`):

- 22 polilíneas en un viewBox `1440×900` con `preserveAspectRatio="xMidYMid slice"`, puntos cada 20px de x = -40 a 1480.
- Estado "problema" (t = 0): cada línea `i` tiene base `yb = 110 + i*32 + sin(i*1.31)*46` y amplitud `amp = 26 + (1 - i/22)*92` (más caótico arriba, como montañas, y más calmo abajo, como la llanura). Ruido = suma de tres senos con fase dependiente de `i` y del tiempo, así que se mueven despacio y siempre.
- Estado "solución" (t = 1): líneas rectas paralelas `yo = 142 + i*29`.
- Progreso `p` = cuánto se ha recorrido del tramo anclado (`-rect.top / (rect.height - stage.offsetHeight)`, acotado entre 0 y 1). `t = smoothstep(0, 0.8, p)`. Cada línea se resuelve con un desfase de arriba abajo: `ti = smoothstep(0, 1, t*1.4 - (i/22)*0.4)`.
- La línea 13 tiene un duplicado en `--accent` (2px) cuya opacidad sube al final (`smoothstep(0.7, 1, ti13)`).
- Las líneas base van a `--accent` con `stroke-opacity: .22` y se dibujan al cargar (`stroke-dasharray`/`dashoffset`, 2.8s, escalonado).
- **Lupa** (solo con puntero fino, complemento opcional): una segunda copia en `--accent-light` al 85%, con `mask-image: radial-gradient(circle 240px at var(--mx) var(--my), #000, transparent 72%)`. `--mx`/`--my` se actualizan en `pointermove` sobre la sección.
- Rendimiento: actualizar con `requestAnimationFrame` **solo mientras la sección es visible** (`IntersectionObserver`). Si en móviles modestos va justo, pasar a `<canvas>` manteniendo el mismo aspecto.
- Con `prefers-reduced-motion: reduce`: dibujar una vez el estado ordenado (t = 1) y no animar.
- **No** hay rótulos de "problema/solución": se eliminaron a propósito.

Manifiesto (texto **definitivo**), tres párrafos, Archivo 500, `font-stretch: 108%`, `clamp(26px, 3.2vw, 44px)`, `line-height: 1.2`, con `text-shadow: 0 0 24px var(--bg), 0 0 8px var(--bg)` para legibilidad sobre las líneas:

> Crediamo che la tecnologia debba rendere la vita più semplice.
>
> Ogni azienda lavora a modo suo. Prima capiamo la tua; poi costruiamo ciò di cui hai bisogno per andare avanti.
>
> Così puoi dedicare meno tempo alle attività ripetitive e più alle persone, alle idee e a ciò che conta davvero.

Cada palabra es un `<span>` que pasa de `#363A41` a `--text` con `animation-timeline: view(); animation-range: cover 10% cover 38%`. Las palabras `semplice.` y `davvero.` terminan en `--accent` (usar otro keyframe: un color inline no sirve porque la animación lo sobrescribe). Sin soporte o con movimiento reducido: texto en su color final.

Ajuste de tiempos validado: el manifiesto asoma ya en la primera pantalla y termina centrado justo cuando las líneas quedan ordenadas; el tramo anclado dura unos 700px de scroll. Si al portar cambia la sensación, prioriza esa coreografía sobre los números exactos.

### Servizi (`#servizi`)

- Eyebrow `Servizi` (**sin numeración**: no numerar secciones).
- H2: `Un partner tecnologico per progetti di ogni tipo.` · texto lateral: `Dal sito web al software gestionale, con lo stesso rigore di ingegneria.`
- 10 tarjetas (fondo `--surface`, borde `--line-1`, sin número; arriba un guion de 18×2px en `--accent` y una flecha que aparece al hover). Hover: fondo `--surface-2` y una línea `--accent` de 1px que recorre el borde superior (`scaleX`, 600ms).
- Textos (traducción al italiano del brief, borrador a revisar):
  1. **Software su misura**: Creiamo applicazioni e sistemi adattati al modo in cui funziona la tua attività, risolvendo i problemi in base alle tue esigenze.
  2. **Sviluppo e modernizzazione web**: Progettiamo e sviluppiamo siti web che riflettono l’identità della tua azienda e facilitano il contatto con i tuoi clienti.
  3. **Automazione dei processi**: Automatizziamo le attività ripetitive della tua azienda, così puoi dedicare il tuo tempo a ciò che conta davvero.
  4. **Intelligenza artificiale**: Integriamo l’intelligenza artificiale nei tuoi processi per sfruttare meglio le informazioni, semplificare le attività e scoprire nuove possibilità.
  5. **Integrazione di sistemi**: Colleghiamo applicazioni, piattaforme e dispositivi perché lavorino insieme e condividano informazioni senza interventi manuali superflui.
  6. **Modernizzazione tecnologica**: Facciamo evolvere i tuoi sistemi esistenti perché accompagnino la crescita della tua attività, valorizzando ciò che già funziona.
  7. **Consulenza tecnologica**: Ti aiutiamo a prendere decisioni tecnologiche e a trovare le soluzioni più adatte alle esigenze della tua azienda.
  8. **Qualità del software**: Individuiamo i problemi e miglioriamo affidabilità, prestazioni e qualità delle tue applicazioni con strategie di testing e automazione.
  9. **Sviluppo di app mobile**: Portiamo i tuoi prodotti e servizi sui dispositivi che i tuoi clienti e collaboratori usano ogni giorno.
  10. **Design ed esperienza utente**: Progettiamo esperienze digitali intuitive, curando sia l’identità del tuo marchio sia le esigenze di chi usa i tuoi prodotti.
- Rejilla y entrada lateral **según el número de columnas** (no por índice fijo):
  - < 700px: 1 columna; impares entran desde la izquierda, pares desde la derecha.
  - 700–1049px: 2 columnas; columna izquierda desde la izquierda, derecha desde la derecha.
  - ≥ 1050px: 3 columnas; `3n+1` izquierda, `3n+2` sube desde abajo, `3n` derecha.
  - Keyframes: `translateX(±140px) rotate(±1.5deg)` + opacidad 0 → reposo, `animation-timeline: view(); animation-range: entry 0% cover 32%`. El contenedor de página lleva `overflow-x: clip` para que no aparezca scroll horizontal.
  - Con 10 tarjetas la última fila queda con una sola en 3 columnas; está aceptado por ahora.

### Metodo (`#metodo`) — textos **provisionales**

- Fondo `--surface-2`. Eyebrow `Metodo`, H2 `Strato dopo strato, dal problema alla soluzione.`
- Cuatro pasos (aquí sí van números, porque es una secuencia): `01 Capire — Ascoltiamo, osserviamo come lavori e definiamo il problema reale.` · `02 Progettare — Scegliamo l’architettura più semplice che risolve il problema.` · `03 Costruire — Sviluppo iterativo, rilasci frequenti, qualità verificata a ogni passo.` · `04 Evolvere — Manutenzione e miglioramento continuo, insieme a te.`
- Barra vertical a la izquierda (2px, `--rail`) con relleno `--accent` que crece con el scroll (`scaleY`, `view()`, `cover 12% → cover 70%`). Cada paso entra desde la izquierda y su línea separadora se traza (`scaleX`).

### Per chi lavoriamo

- Eyebrow `Per chi lavoriamo`, H2 `Per aziende che vogliono lavorare meglio, ogni giorno.`
- Lista que entra desde la derecha: Piccole e medie imprese · Industria e manifattura · Aziende che modernizzano i propri sistemi · Organizzazioni che digitalizzano i processi · Chi cerca soluzioni personalizzate.

### Magazine (preview en home)

- Eyebrow `Magazine` (**nombre pendiente de confirmar**: dejarlo en un solo lugar del diccionario para poder cambiarlo), H2 `Tecnologia, idee e opinioni dal settore.`, enlace `Tutti gli articoli →`.
- Las tres últimas publicaciones, con la misma regla de entrada lateral que Servizi. Tarjeta: portada 16:9, categoría (mono, `--accent`), título, descripción breve y fecha.
- **Si no hay artículos publicados, la sección no se renderiza** (ni en home ni en el menú). No publicar artículos de ejemplo.

### Contatti (`#contatti`)

- Fondo `--accent` con las líneas del hero en oscuro (`stroke-opacity: .12`) derivando muy despacio.
- H2 `Parliamo delle tue idee.` · texto `Raccontaci cosa hai in mente. Vediamo cosa possiamo fare insieme.`
- Formulario (ver §8).

### Footer

`© FriuliDevs · Friuli-Venezia Giulia, Italia · P.IVA [P.IVA]` · enlaces Privacy, Cookie, LinkedIn (`[URL]`).

## 7. Magazine

Content collection `magazine` con schema zod:

```ts
{ title: string, description: string, category: string, pubDate: date,
  cover: image(), coverAlt: string, lang: 'it' | 'en', draft: boolean (default false) }
```

- Las rutas excluyen `draft: true`. Crea **un único artículo de ejemplo con `draft: true`** para probar la plantilla, claramente marcado como tal.
- Índice `/magazine/`: mosaico de artículos (diseño libre dentro del lenguaje del sitio: el brief pide "mosaico"), sin filtros, comentarios, suscripciones ni cuentas.
- Página de artículo: portada, categoría, fecha (`Intl.DateTimeFormat` por idioma), título, cuerpo con buena tipografía de lectura (≈ 68ch), JSON-LD `Article` y enlace al otro idioma si existe la traducción.
- RSS en `/rss.xml` (y `/en/rss.xml`).

## 8. Formulario de contacto

Campos (etiquetas visibles, nunca solo placeholder):

| Campo                                                                      | Placeholder                     | Obligatorio        |
| -------------------------------------------------------------------------- | ------------------------------- | ------------------ |
| Nome                                                                       | Il tuo nome                     | Sí                 |
| Email                                                                      | La tua email                    | Sí (formato email) |
| Telefono `(facoltativo)`                                                   | +39                             | No                 |
| Azienda `(facoltativo)`                                                    | La tua azienda                  | No                 |
| Messaggio                                                                  | Raccontaci di cosa hai bisogno… | Sí                 |
| ☐ Ho letto e accetto l’**informativa sulla privacy** (enlace a `/privacy`) | —                               | Sí                 |

Botón: `Invia messaggio →`. **No** pedir presupuesto, plazos, tecnologías ni elegir servicio.

Implementación:

- Astro Action `contact` (servidor, `prerender = false` implícito), validación zod, mensajes de error por campo, accesibles (`aria-describedby`, `aria-invalid`) y traducidos.
- Antispam: campo trampa oculto + tiempo mínimo de envío. Dejar preparado (desactivado) el hueco para Friendly Captcha o Cloudflare Turnstile.
- Envío con la API transaccional de Brevo (`fetch`, sin SDK). Variables de entorno: `BREVO_API_KEY`, `CONTACT_TO`, `CONTACT_FROM`. `reply-to` = email del visitante.
- **No guardar** los datos en ninguna base de datos ni loguear su contenido.
- Mejora progresiva: funciona sin JS (POST normal) y con JS muestra los estados de envío, éxito (`Grazie! Ti risponderemo al più presto.`) y error en línea, con `role="status"`.
- Estilo: campos de 48px, fondo `--field-bg`, borde `--field-line`, radio 2px, sobre el fondo piedra. Botón oscuro `--bg` con texto `--text`.
- `privacy.astro`: página con placeholder `[Testo dell’informativa da redigere e revisionare]`. El texto legal está pendiente de revisión: **no redactar uno**.

## 9. Animación y movimiento: reglas generales

- Todo lo ligado al scroll en CSS dentro de `@supports (animation-timeline: view())`. Sin soporte, los elementos se muestran en su estado final (nunca ocultos).
- `@media (prefers-reduced-motion: reduce)`: sin animaciones ni transiciones, el hero en estado ordenado y las líneas dibujadas.
- Solo se animan `transform` y `opacity` (y el `color` de las palabras del manifiesto).
- La interacción con el cursor (lupa, hovers) es siempre un complemento: nada depende de ella.

## 10. SEO

- `<title>` y `meta description` por página e idioma (en el diccionario). OG y Twitter cards con una imagen OG por defecto (placeholder hasta tener la definitiva).
- JSON-LD `Organization` en el layout (nombre, `url`, `areaServed: "IT"`, `address` con región Friuli-Venezia Giulia; sin datos inventados).
- `@astrojs/sitemap` con las alternativas i18n, `robots.txt` y canonical.
- Un solo `<h1>` por página y jerarquía de encabezados correcta.

## 11. Deploy en Railway

- `astro.config.mjs`: `site: 'https://[DOMINIO]'`, `adapter: node({ mode: 'standalone' })`, `server: { host: '0.0.0.0' }`. El servidor debe escuchar en el `PORT` que da Railway.
- `package.json`: `"start": "node ./dist/server/entry.mjs"`; Node LTS fijado en `engines` y en `.nvmrc`.
- `railway.json` en la raíz:

```json
{
  "$schema": "https://railway.com/railway.schema.json",
  "build": { "buildCommand": "npm run build" },
  "deploy": {
    "startCommand": "npm run start",
    "healthcheckPath": "/health",
    "restartPolicyType": "ON_FAILURE",
    "multiRegionConfig": { "europe-west4-drams3a": { "numReplicas": 1 } }
  }
}
```

Región EU West (Ámsterdam), para que los datos del formulario se procesen en la UE.

- Cabeceras: `Cache-Control` largo e inmutable para `/_astro/*` y fuentes, y cabeceras de seguridad básicas (CSP razonable, `Referrer-Policy`, `X-Content-Type-Options`), vía middleware.
- `.env.example` con las variables de §8. Nunca commitear `.env`.
- README con: desarrollo local, variables, cómo publicar un artículo y cómo desplegar.

## 12. Accesibilidad

- Contraste AA (los colores de los tokens ya lo cumplen sobre sus fondos; verificar `--muted-2` en textos pequeños).
- Foco visible en todos los controles (outline `--accent`, 2px, offset 3px).
- Áreas táctiles ≥ 44px. Enlace "Salta al contenuto" al inicio.
- SVG decorativos con `aria-hidden="true"`.
- Test automático con axe en home (IT y EN), Magazine, artículo y privacy.

## 13. Pendientes que NO debes resolver tú

Déjalos como placeholders o en un solo lugar fácil de cambiar:

- Textos originales de identidad, "Chi siamo", filosofía y propuesta de valor (por recuperar).
- Subtítulo del hero y textos del Metodo: provisionales.
- Traducción definitiva al inglés (y revisión del italiano de los servicios).
- Nombre de la sección editorial ("Magazine" sin confirmar).
- Logo definitivo, `[P.IVA]`, `[EMAIL]`, `[DOMINIO]`, URL de LinkedIn, imagen OG.
- Texto legal de privacidad y del checkbox.

## 14. Plan de trabajo

Un commit por etapa. Al final de cada una, resume lo hecho y lo que queda.

1. **Base:** proyecto Astro + TS, adaptador Node, i18n, tokens, fuentes, layout con SEO, header, menú móvil, footer, `/health`, `railway.json`, lint/format.
2. **Homepage estática:** todas las secciones con su contenido en IT y EN (borrador), sin animaciones.
3. **Movimiento:** hero anclado (`hero-lines.ts`), manifiesto, entradas laterales, barra de progreso, rail del método, hovers, movimiento reducido.
4. **Magazine:** colección, índice en mosaico, página de artículo, RSS, preview condicional en home.
5. **Contacto:** Action, validación, Brevo, antispam, estados y página de privacy.
6. **Calidad:** Playwright + axe, Lighthouse en móvil, revisión de rendimiento del hero en móvil, README.
