import { defineConfig, devices } from '@playwright/test';

/**
 * Tests end-to-end contra el servidor de producción (server.mjs).
 * El build de los tests incluye los borradores del Magazine (MAGAZINE_INCLUDE_DRAFTS=1)
 * para poder probar el índice y la plantilla de artículo con el artículo de ejemplo.
 * ⚠️ Deja en dist/ un build con borradores: ejecuta `npm run build` antes de desplegar a mano.
 */
const PORT = 4329;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: `MAGAZINE_INCLUDE_DRAFTS=1 npm run build && PORT=${PORT} node server.mjs`,
    url: `http://localhost:${PORT}/health`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
