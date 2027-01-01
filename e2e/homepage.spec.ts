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

test('the blueprint effect respects reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.hero-grid')).toBeHidden();
  await expect(page.locator('.hero-portrait img')).toHaveCSS('opacity', '1');
});

test('the portrait materializes even without WebGL', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'WebGL2RenderingContext', {
      value: undefined,
    });
  });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const portrait = page.locator('.hero-portrait');
  const intro = page.locator('.hero-intro');
  await expect(intro).not.toHaveAttribute('data-ripple');
  await expect(portrait.locator('img')).toHaveCSS('opacity', '0');
  await expect(intro).toHaveAttribute('data-ripple', 'true', {
    timeout: 10000,
  });
  await expect(intro).toHaveCSS('animation-name', 'hero-wave');
  await expect(portrait).toHaveCSS('animation-name', 'portrait-pop');
  await expect(portrait.locator('img')).toHaveCSS('opacity', '1', {
    timeout: 10000,
  });
});
