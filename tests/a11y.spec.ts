import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const pages = [
  { name: 'home IT', path: '/' },
  { name: 'home EN', path: '/en/' },
  { name: 'magazine', path: '/magazine/' },
  { name: 'articolo', path: '/magazine/esempio-bozza/' },
  { name: 'privacy IT', path: '/privacy/' },
  { name: 'privacy EN', path: '/en/privacy/' },
  { name: 'termini', path: '/termini/' },
  { name: '404', path: '/pagina-inesistente/' },
];

// Con movimiento reducido todo está en su estado final: axe evalúa los colores reales
// y no los fotogramas intermedios de las animaciones ligadas al scroll.
test.use({ reducedMotion: 'reduce' });

for (const { name, path } of pages) {
  test(`axe sin violaciones WCAG 2.2 AA: ${name}`, async ({ page }) => {
    await page.goto(path);
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
  });
}

test('axe en el formulario con errores de validación', async ({ page }) => {
  await page.goto('/');
  await page.locator('#contatti .form__submit').click();
  await expect(page.locator('[data-form-status]')).toHaveText(/Controlla/);
  const results = await new AxeBuilder({ page }).include('#contatti').analyze();
  expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
});
