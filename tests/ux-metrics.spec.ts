import { test, expect } from '@playwright/test';

test('UX payloads contain only allowed categories and never form values; errors remain usable', async ({
  page,
}) => {
  const events: string[] = [];
  const payloads: unknown[] = [];
  await page.route('**/api/metrics', async (route) => {
    if (route.request().method() === 'POST') {
      const payload = route.request().postDataJSON();
      payloads.push(payload);
      events.push(payload.metric);
      expect(Object.keys(payload)).toEqual(['metric']);
      expect(route.request().headers()['referer']).toBeUndefined();
      expect(route.request().headers()['cookie']).toBeUndefined();
    }
    await route.fulfill({ status: 204 });
  });
  await page.goto('/');
  await expect.poll(() => events.includes('home_view')).toBe(true);
  await page.locator('[data-ux-card="1"]').click();
  await page.locator('[data-ux-card="1"]').click();
  await page.locator('#cf-email').fill('private-invalid-email');
  await page.locator('#cf-email').fill('private-invalid-email-edited');
  await page.locator('.form__submit').click();
  await expect(page.locator('[data-form-status]')).toHaveText('Controlla i campi evidenziati.');
  await expect.poll(() => events.includes('error_email')).toBe(true);
  expect(events.filter((event) => event === 'card_1_click')).toHaveLength(1);
  expect(events.filter((event) => event === 'form_start')).toHaveLength(1);
  expect(events.filter((event) => event === 'field_email')).toHaveLength(1);
  expect(events).toContain('form_attempt');
  expect(events).not.toContain('form_success');
  expect(JSON.stringify(payloads)).not.toContain('private-invalid');
  expect(await page.context().cookies()).toHaveLength(0);
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0]);
});

test('privacy signal prevents collection and leaves contact form available', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'doNotTrack', { get: () => '1' }),
  );
  let calls = 0;
  await page.route('**/api/metrics', async (route) => {
    calls++;
    await route.fulfill({ status: 204 });
  });
  await page.goto('/en/');
  await page.locator('#cf-email').fill('invalid');
  await page.locator('.form__submit').click();
  await expect(page.locator('#cf-email')).toHaveAttribute('aria-invalid', 'true');
  expect(calls).toBe(0);
});

test('collector failure does not break contact validation', async ({ page }) => {
  await page.route('**/api/metrics', (route) => route.abort());
  await page.goto('/');
  await page.locator('.form__submit').click();
  await expect(page.locator('#cf-nome')).toHaveAttribute('aria-invalid', 'true');
});
