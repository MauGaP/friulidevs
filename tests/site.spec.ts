import { test, expect } from '@playwright/test';

test('/health responde 200 "ok" con cabeceras de seguridad', async ({ request }) => {
  const res = await request.get('/health');
  expect(res.status()).toBe(200);
  expect(await res.text()).toBe('ok');
  const headers = res.headers();
  expect(headers['content-security-policy']).toContain("script-src 'self'");
  expect(headers['x-content-type-options']).toBe('nosniff');
  expect(headers['referrer-policy']).toBeTruthy();
});

test('las páginas estáticas también llevan cabeceras de seguridad', async ({ request }) => {
  const res = await request.get('/');
  expect(res.headers()['content-security-policy']).toBeTruthy();
});

test('SEO e i18n de la home', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'it');
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute(
    'href',
    /\/en\/$/,
  );
  await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveCount(1);
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
  await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute('content', 'it_IT');
});

test('el selector de idioma enlaza a la misma página en el otro idioma', async ({ page }) => {
  await page.goto('/privacy/');
  const switcher = page.locator('[aria-current="true"][hreflang="it"]').first();
  await expect(switcher).toBeAttached();
  await expect(page.locator('a[hreflang="en"]').first()).toHaveAttribute('href', '/en/privacy/');
});

test('sin JS, el formulario envía a /contatti/ y muestra los errores', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/');
  await page.locator('#cf-nome').fill('Mario');
  await page.locator('#contatti .form__submit').click();
  await expect(page).toHaveURL(/\/contatti\/\?_action=contact/);
  await expect(page.locator('#cf-email')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#cf-nome')).toHaveValue('Mario');
  await context.close();
});

test('con JS, el formulario muestra los errores en línea', async ({ page }) => {
  await page.goto('/');
  await page.locator('#cf-email').fill('no-es-un-email');
  await page.locator('#contatti .form__submit').click();
  await expect(page.locator('[data-form-status]')).toHaveText('Controlla i campi evidenziati.');
  await expect(page.locator('#cf-email')).toHaveAttribute('aria-invalid', 'true');
  // El foco va al primer campo con error (Nome, vacío).
  await expect(page.locator('#cf-nome')).toBeFocused();
  await expect(page).toHaveURL(/\/$/);
});
