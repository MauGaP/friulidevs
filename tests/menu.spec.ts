import { test, expect } from '@playwright/test';

test.describe('menú móvil', () => {
  test.use({ viewport: { width: 390, height: 800 } });

  test('abre, cierra con Escape y devuelve el foco', async ({ page }) => {
    await page.goto('/');
    const burger = page.locator('#fd-burger');
    const dialog = page.locator('#fd-menu');
    await expect(burger).toBeVisible();
    await burger.click();
    await expect(dialog).toBeVisible();
    await expect(burger).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(burger).toHaveAttribute('aria-expanded', 'false');
    await expect(burger).toBeFocused();
  });

  test('se cierra con ✕ y al elegir un enlace', async ({ page }) => {
    await page.goto('/');
    await page.locator('#fd-burger').click();
    await page.locator('[data-menu-close]').click();
    await expect(page.locator('#fd-menu')).toBeHidden();
    await page.locator('#fd-burger').click();
    await page.locator('#fd-menu [data-menu-link]').first().click();
    await expect(page.locator('#fd-menu')).toBeHidden();
    await expect(page).toHaveURL(/#servizi$/);
  });

  test('se cierra al pulsar el fondo', async ({ page }) => {
    await page.goto('/');
    await page.locator('#fd-burger').click();
    await expect(page.locator('#fd-menu')).toBeVisible();
    await page.mouse.click(10, 400);
    await expect(page.locator('#fd-menu')).toBeHidden();
  });
});

test('en escritorio no hay hamburguesa y sí enlaces', async ({ page }) => {
  test.skip(test.info().project.name === 'mobile', 'solo escritorio');
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await expect(page.locator('#fd-burger')).toBeHidden();
  await expect(page.locator('.header__links')).toBeVisible();
});
