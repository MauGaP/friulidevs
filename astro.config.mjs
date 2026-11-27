// @ts-check
import { defineConfig, envField } from 'astro/config';
import node from '@astrojs/node';
import sitemap from '@astrojs/sitemap';

// [DOMINIO] — sustituir por el dominio definitivo (p. ej. https://friulidevs.it).
// `.example` es un TLD reservado: sirve de marcador hasta tener el dato.
const SITE = 'https://dominio.example';

export default defineConfig({
  site: SITE,
  output: 'static',
  adapter: node({ mode: 'standalone' }),
  server: { host: '0.0.0.0' },
  trailingSlash: 'ignore',
  // Sin scripts inline: así la CSP de server.mjs puede usar script-src 'self'.
  vite: { build: { assetsInlineLimit: 0 } },
  i18n: {
    locales: ['it', 'en'],
    defaultLocale: 'it',
    routing: { prefixDefaultLocale: false },
  },
  markdown: {
    // Tema con contraste AA también en los comentarios (github-dark se queda en 3:1).
    shikiConfig: { theme: 'github-dark-high-contrast' },
  },
  env: {
    schema: {
      // Formulario de contacto (API transaccional de Brevo). Opcionales para que el build
      // no dependa de ellas; si faltan en producción, el envío falla con un error genérico.
      BREVO_API_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      CONTACT_TO: envField.string({ context: 'server', access: 'secret', optional: true }),
      CONTACT_FROM: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },
  integrations: [
    sitemap({
      i18n: { defaultLocale: 'it', locales: { it: 'it', en: 'en' } },
    }),
  ],
});
