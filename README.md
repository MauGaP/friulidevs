# FriuliDevs — sitio web

Astro 7 + TypeScript, prerenderizado y servido por un pequeño servidor Node (`server.mjs`)
en Railway. Italiano por defecto (`/`) e inglés en `/en/`.

## Desarrollo local

Requisitos: Node 24 (ver `.nvmrc`).

```sh
npm install
npm run dev          # http://localhost:4321 (oculta los borradores)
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
  config/site.ts         titular, dominio y contactos públicos
  content/magazine/      artículos (Markdown), una carpeta por idioma
  i18n/{it,en}.json      textos; el inglés está marcado como borrador ("_status": "draft")
  data/legal-content.ts  textos legales públicos IT/EN, sin notas internas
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

4. El artículo queda oculto con `draft: true` o si se omite `draft`. Para revisarlo:
   `MAGAZINE_INCLUDE_DRAFTS=1 npm run dev`. Nunca configurar esta variable en Railway.
5. Con el primer artículo publicado aparecen solos: `/magazine/`, la sección en la home, el
   enlace en la navegación y el enlace al feed. Sin artículos, no se genera el índice ni
   la sección; los feeds RSS permanecen vacíos y sin enlaces visibles.

El artículo `it/esempio-bozza.md` es solo un ejemplo para probar la plantilla: no lo publiques.

## Despliegue en Railway

- Servicio `friulidevs-web`, conectado a `MauGaP/friulidevs`, rama `main`, con despliegue automático.
- Configuración aplicada en el panel: build `npm run build`, arranque `npm run start`,
  healthcheck `/health`, EU West (Ámsterdam), una réplica y volumen `/data`.
  Railway ya no permite activar `railway.json` en servicios nuevos; el archivo es una
  referencia heredada. La región no garantiza que todos los tratamientos se limiten a la UE.
- Variables de Brevo vinculadas a las compartidas de production; métricas en
  `METRICS_DB_PATH=/data/ux-metrics.sqlite`.
- Dominio canónico: `https://www.friulidevs.com` (canonical, sitemap, RSS y Open Graph).
  DNSSEC se mantiene activo. Squarespace redirige `friulidevs.com` a `www` con 301
  y conserva las rutas. Verificar propagación DNS y certificados tras los cambios.

### Cabeceras

`server.mjs` añade CSP, `Referrer-Policy`, `X-Content-Type-Options`, HSTS y
`Permissions-Policy` a todas las respuestas. El adaptador de Node sirve `/_astro/*` (JS, CSS,
fuentes, imágenes) con `Cache-Control: immutable`. Si se añade analítica o un captcha, amplía la
CSP en `server.mjs` con sus dominios (y, para cookies no esenciales, un banner de consentimiento).

## Plan de trabajo y pendientes internos

Esta es la lista única de decisiones y tareas. Las páginas públicas contienen únicamente
texto dirigido al visitante: no deben llevar avisos de borrador, placeholders, tareas de
configuración ni explicaciones sobre lo que se decidirá después. Cada cambio funcional debe
actualizar también su texto legal; el despliegue no debe requerir una limpieza editorial.

### Decisiones confirmadas

- [x] Titular: Mauro Gabriel Pedano Parola; marca: FriuliDevs.
- [x] Dominio comprado: friulidevs.com. Dominio público configurado en el código.
- [x] Correo público: mauro@friulidevs.com. Buzón activado en Zoho por el titular.
- [x] Contacto exclusivamente para responder y dar seguimiento al proyecto; sin marketing.
- [x] Sin checkbox de aceptación. Se mantiene un aviso informativo y enlace a privacidad.
- [x] Consultas que no se convierten en un trabajo: borrar datos y mensajes dentro de los
      12 meses de la última comunicación. Plazo confirmado por el titular.
- [x] Partita IVA todavía no asignada; el campo vacío no se muestra. Añadir el número cuando
      corresponda. No confundir esta tarea con determinar cuándo debe iniciarse la actividad fiscal.
- [x] Créditos del mapa en un desplegable discreto al final de contacto.
- [x] Textos legales IT/EN separados de las notas internas, con contacto y conservación definidos.

### Proveedores: decisiones y pendientes

- [x] Brevo confirmado para enviar los mensajes del formulario únicamente al correo de Mauro.
      Se mantiene la integración existente; no se migra a Resend.
- [x] Zoho Mail elegido como buzón de mauro@friulidevs.com para recibir y responder desde
      su web o app, sin redirección a Gmail. Buzón activado por el titular.
- [x] Railway confirmado como hosting de producción, con la configuración existente
      en EU West (Ámsterdam). Servicio desplegado y healthcheck superado.

### Despliegue: dominio, correo y formulario (diferidos por el titular)

- [x] Buzón mauro@friulidevs.com activado por el titular; MX, SPF y DKIM de Zoho EU configurados.
- [ ] Verificar recepción de emails externos y respuesta desde la dirección pública; probar
      también una solicitud de derechos de privacidad. El correo debe funcionar antes del lanzamiento.
- [x] Remitente Brevo verificado, autenticación de dominio y secretos vinculados al servicio.
- [ ] Verificar propagación de www, certificado HTTPS y redirección 301 del dominio raíz.
- [ ] Probar entrega del formulario, Reply-To, errores y reintentos, con y sin JavaScript.
- [ ] Configurar o documentar el borrado de consultas a 12 meses, también en el buzón y sus copias.
      Confirmar retención de proveedores y backups; no dejar datos recuperables más allá de lo necesario.

### Protección de datos y aviso legal

- [x] Domicilio de contacto confirmado y publicado en privacidad y aviso legal IT/EN:
      Via Alessandro Manzoni 5A, 33100 Udine (UD), Friuli-Venezia Giulia, Italia.
- [ ] Formalizar los acuerdos de tratamiento con hosting, envío y buzón. Railway
      requiere completar su DPA: disponer del documento público no demuestra que esté firmado.
- [ ] Verificar subencargados, localización, acceso desde otros países y garantías aplicables.
      La configuración regional europea no elimina posibles transferencias a Estados Unidos.
- [ ] Documentar el interés legítimo y su ponderación para consultas generales y seguridad;
      limitar los datos recogidos a lo necesario. Las solicitudes precontractuales usan art. 6.1.b.
- [ ] Confirmar categorías y retención de logs técnicos según el proveedor y plan reales;
      minimizar IP y metadatos, no registrar cuerpos del formulario. Revisar excepciones por incidentes.
- [ ] Mantener un procedimiento para acceso, rectificación, borrado, oposición y demás derechos.
- [ ] Mantener los contratos de proyectos separados del aviso del sitio, incluidos entregables,
      mantenimiento, pagos, propiedad intelectual y conservación administrativa/fiscal aplicable.

### Seguridad y medición: tratar de a una

- [ ] Seguridad básica: límites de peticiones y envíos, protección DDoS/WAF, protección del
      origen y control de errores y cuotas del proveedor de correo.
- [x] Alcance de analítica solicitado: visitas, interacciones, clics en elementos no interactivos
      y formularios iniciados que no terminan en envío, para mejorar UI/UX.
- [x] Nivel inicial: métricas propias agregadas, sin PostHog, cookies, identificadores,
      almacenamiento en el navegador ni grabaciones. Solo vocabulario fijo y contadores diarios.
- [x] Implementados clics en tarjetas, secciones alcanzadas, tiempo visible hasta contacto,
      inicio/progreso del formulario (sin valores), intento, errores y confirmación mostrada.
- [ ] Segundo nivel opcional, no implementado: recorridos o grabaciones solo con consentimiento
      previo, rechazo y retirada accesibles; revisar proveedor y actualizar políticas al incorporarlo.
- [ ] Antes de activar las métricas en producción: verificar el alcance real contra el apartado
      7.2 del Garante, la configuración de logs de Railway y el tratamiento del proveedor. No basta
      con no usar cookies: no combinar los contadores con datos personales ni usarlos para perfilar.
- [ ] Inventariar cookies y almacenamiento en el dominio de producción, incluyendo servicios
      añadidos por hosting o proxy. Si aparecen tecnologías nuevas, actualizar el inventario público
      en el mismo cambio; no dejar notas futuras en la página.
- [ ] CAPTCHA adaptativo: evaluar más adelante, verificar en servidor y ofrecer alternativa accesible.

### Resto del sitio

- [ ] Revisar identidad/Chi siamo, traducciones IT/EN y nombre editorial.
- [ ] Revisar logo e imagen OG. El artículo de ejemplo permanece como borrador interno del Magazine.
- [ ] Incorporar LinkedIn cuando haya URL válida; mientras tanto no se muestra el enlace.
- [ ] Revisión final de funcionamiento, accesibilidad, móvil, enlaces, email y documentación
      operativa. No usar esta revisión como una fase de limpieza de textos temporales.

### Referencias para decisiones internas

- GDPR: https://eur-lex.europa.eu/eli/reg/2016/679/oj
- Garante, cookies: https://www.garanteprivacy.it/home/docweb/-/docweb-display/docweb/9677876
- Railway DPA: https://railway.com/legal/dpa (incluye transferencias y proceso de firma).
- Brevo DPA: https://help.brevo.com/hc/en-us/articles/15403782599570-Where-can-I-find-the-Data-Processing-Agreement-DPA
- Zoho Mail: https://www.zoho.com/mail/compare/overview.html

## Métricas UX agregadas

El recolector propio no depende de servicios de analítica externos. Está desactivado cuando
`METRICS_DB_PATH` está vacío. Para activarlo en Railway, montar un volumen persistente en `/data`
y definir `METRICS_DB_PATH=/data/ux-metrics.sqlite` en el servicio Node. Mantener una sola réplica;
SQLite no se comparte entre réplicas. No guardar la base en el sistema efímero del contenedor.

Solo se miden la home y la página de contacto (IT/EN combinados). Cada métrica cuenta una vez
por carga de página: un clic repetido sobre la misma tarjeta no suma de nuevo. Son cargas e
interacciones, no visitantes únicos. La primera entrada en un campo cuenta como interacción,
no demuestra que se completó. No se leen ni transmiten valores de campos para analítica.
El tiempo hasta contacto comienza al habilitarse el recolector y excluye pestañas en segundo plano.
La confirmación del formulario mide la respuesta mostrada en el navegador, no entrega al buzón.
No se mide el formulario sin JavaScript. Los bloqueadores, preferencias de privacidad, cierres,
recargas y fallos de red afectan los totales; la diferencia entre inicios y confirmaciones es solo
un indicador de fricción, no un porcentaje exacto de abandono ni un embudo individual.

La API solo acepta un nombre de métrica permitido; rechaza propiedades extra, orígenes ajenos
y cuerpos superiores a 128 bytes. Hay un límite global de 1.000 incrementos por minuto, sin
identificar IPs. No es protección DDoS ni evita que un cliente falsifique conteos: son métricas
orientativas. DNT y GPC desactivan la captura del navegador. No hay reintentos ni colas persistentes.
La base contiene exclusivamente `day, metric, total`, sin IPs, encabezados, URLs, horas individuales
ni eventos brutos. Se conservan 90 días UTC; la limpieza se realiza al abrir/escribir/leer y cada
hora mientras el almacén está abierto. Auditar separadamente los logs y backups del hosting.

Para consultar los datos, ejecutar en el contenedor con acceso al volumen (o sobre una copia
consistente de SQLite):

```sh
node scripts/export-ux-metrics.mjs /data/ux-metrics.sqlite > ux-metrics.csv
```

El CSV contiene `day,metric,total` de los últimos 90 días. No existe un endpoint público de
lectura ni un panel de administración. El script es de solo lectura. Para detener la captura,
retirar `METRICS_DB_PATH` y redesplegar; eliminar también el archivo y sus backups cuando corresponda.
La configuración de producción y los informes quedan fuera del repositorio. Antes del lanzamiento,
comprobar volumen, exportación, reinicio sin pérdida y limpieza; la política pública ya describe
el alcance implementado sin notas de configuración ni borradores.

### Estado de configuración externa — 28/11/2026

- Zoho Mail activado por Mauro. DNS observados: MX de Zoho EU, SPF y DKIM de Zoho.
- Brevo: friulidevs.com autenticado; mauro@friulidevs.com figura como remitente verificado.
  Añadidos TXT de verificación y CNAME brevo1/brevo2._domainkey en Squarespace.
  DMARC inicial: p=none, con informes dirigidos a mauro@friulidevs.com; no a terceros.
- Railway: proyecto friulidevs, entorno production, servicio friulidevs-web desplegado en
  Ámsterdam desde main. Volumen persistente montado en /data para SQLite.
  CONTACT_FROM, CONTACT_TO y BREVO_API_KEY vinculadas a las variables compartidas.
  La clave no se guarda en el repositorio ni en esta documentación.
- Dominio: CNAME www hacia Railway y TXT _railway-verify.www añadidos en Squarespace.
  Redirección raíz → https://www.friulidevs.com guardada, permanente y conservando rutas;
  Squarespace indica hasta 24–48 horas para activarla. DNSSEC y registros de correo preservados.
- Clave Brevo creada tras la verificación telefónica, con nombre
  FriuliDevs Railway production contact y acceso restringido a Transactional email (All,
  mínimo disponible que permite enviar); ningún permiso en campañas, contactos o cuenta.
  Expiración: 28/11/2027 o 90 días de inactividad. Pendiente operativo: renovar antes de vencer
  y comprobar que sigue activa si el lanzamiento se retrasa más de 90 días.
- Pendientes: confirmar dominio/HTTPS y probar entrega. No se enviaron mensajes de prueba.
- Protección de main recomendada: pull requests, checks de CI y bloqueo de force push/borrado.
  Pendiente de configurar; la visibilidad pública no concede permisos de escritura.

## Flujo editorial confirmado

Se usan archivos y repositorio, sin CMS ni editor web. Las actualizaciones pasan por revisión
antes de incorporarse a la rama que despliega producción.

- Artículos: Markdown en `src/content/magazine/it/` y `en/`, con imágenes junto al artículo.
- Home, servicios y textos de interfaz: `src/i18n/it.json` y `en.json`.
- Datos de contacto: `src/config/site.ts`. Políticas: `src/data/legal-content.ts`.
- Empezar cada artículo con `draft: true` (también es el valor predeterminado). Revisar título,
  portada, texto alternativo, fecha, enlaces e idiomas con la vista previa local de borradores.
- Publicar solo al aprobar el contenido: cambiar a `draft: false`, ejecutar `npm run check`
  y `npm run build`, revisar el resultado y subir el cambio a la rama de despliegue.
- `pubDate` es una fecha editorial, no un programador de publicaciones. Mantener en borrador
  cualquier artículo que todavía no deba publicarse. La traducción puede publicarse después;
  Magazine aparece únicamente en los idiomas con contenido visible.
- Los archivos de contenido se incorporan en el build. No se suben por FTP ni al volumen de
  estadísticas: cada actualización requiere un nuevo despliegue. Para retirar un artículo,
  volver a `draft: true` y desplegar; para corregirlo, editar el archivo y repetir la revisión.
- El ejemplo `esempio-bozza.md` debe permanecer siempre como borrador. No usarlo para estrenar
  la sección. El primer artículo real publicado habilita Magazine automáticamente.
