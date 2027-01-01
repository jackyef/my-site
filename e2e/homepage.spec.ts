import { test, expect } from '@playwright/test';

test.describe('Homepage', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('has correct title', async ({ page }) => {
    await expect(page).toHaveTitle(/Jacky/i);
  });

  test('hero section renders with name', async ({ page }) => {
    await expect(page.getByText('Jacky Efendi')).toBeVisible();
  });

  test('hero section renders role text', async ({ page }) => {
    await expect(
      page.getByText('Product Engineer, Frontend & beyond.'),
    ).toBeVisible();
  });

  test('widget grid is visible', async ({ page }) => {
    const widgetGrid = page.locator('.widget-grid');
    await expect(widgetGrid).toBeVisible();
  });

  test('featured writings section renders', async ({ page }) => {
    await expect(page.getByText('Featured writings')).toBeVisible();
    await expect(page.getByText('All writings')).toBeVisible();
  });
});

test('the résumé face loads and the action respects reduced motion', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const portrait = page.locator('.portrait img');
  await expect(portrait).toHaveAttribute('src', /resume-face/);
  await expect
    .poll(() => portrait.evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBeGreaterThan(0);
  await expect(portrait).toHaveCSS('outline-style', 'none');
  const action = page.locator('.intro-actions a').first();
  await action.hover();
  await expect(action.locator('span').first()).toHaveCSS('translate', 'none');
});

test('portrait responds to the pointer and keeps theme lighting with reduced motion', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  test.skip(
    !(await page.evaluate(() =>
      Boolean(document.createElement('canvas').getContext('webgl2')),
    )),
    'WebGL2 unavailable',
  );
  const face = page.locator('.portrait-live[data-ready=true] canvas');
  await expect(face).toBeVisible({ timeout: 10000 });
  await expect(page.locator('.portrait-live')).toHaveCSS('opacity', '1');
  const box = (await face.boundingBox())!;
  // Sample inside the face so a change in the page background cannot pass this test.
  const capture = () =>
    page.screenshot({
      clip: {
        x: box.x + box.width * 0.35,
        y: box.y + box.height * 0.4,
        width: box.width * 0.3,
        height: box.height * 0.25,
      },
    });
  const initial = await capture();
  await page.mouse.move(1270, 600);
  await expect.poll(async () => (await capture()).equals(initial)).toBe(false);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect.poll(async () => (await capture()).equals(initial)).toBe(true);
  await page.mouse.move(20, 20);
  expect((await capture()).equals(initial)).toBe(true);
  const current = await page.locator('html').getAttribute('data-theme');
  await page
    .locator('.sidebar')
    .getByLabel(current === 'dark' ? 'Switch to Light' : 'Switch to Dark')
    .click();
  await expect.poll(async () => (await capture()).equals(initial)).toBe(false);
});
