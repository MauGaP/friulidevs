// Servidor de producción: el handler de Astro (adaptador Node, modo standalone)
// envuelto para añadir cabeceras de seguridad a TODAS las respuestas, incluidas
// las páginas prerenderizadas, que el middleware de Astro no llega a ver.
// La caché inmutable de /_astro/* (JS, CSS, fuentes) la pone el propio adaptador.
import http from 'node:http';

// Evita que entry.mjs arranque su propio servidor al importarlo.
process.env.ASTRO_NODE_AUTOSTART = 'disabled';
const { handler } = await import('./dist/server/entry.mjs');

// Ampliar aquí cuando se añadan analítica o captcha (Friendly Captcha / Turnstile).
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "object-src 'none'",
].join('; ');

const SECURITY_HEADERS = {
  'Content-Security-Policy': CSP,
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Content-Type-Options': 'nosniff',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
};

const port = Number(process.env.PORT ?? 8080);
const host = process.env.HOST ?? '0.0.0.0';

const server = http.createServer((req, res) => {
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) res.setHeader(name, value);
  handler(req, res);
});

server.listen(port, host, () => console.log(`FriuliDevs escuchando en http://${host}:${port}`));

// Railway envía SIGTERM al redesplegar: cerrar limpiamente.
process.on('SIGTERM', () => server.close(() => process.exit(0)));
