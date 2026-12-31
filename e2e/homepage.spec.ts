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

test('selected projects respect reduced motion and link to the full collection', async ({
  page,
}) => {
  await page.goto('/');
  const section = page.getByRole('region', { name: 'Selected projects' });
  await expect(section.getByRole('link', { name: /Tranquil/ })).toHaveAttribute(
    'href',
    'https://tranquil.vercel.app',
  );
  await expect(section.getByRole('link', { name: /Kotla/ })).toHaveAttribute(
    'href',
    'https://kotla.vercel.app',
  );
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('.hero-grid')).toBeHidden();
  const card = section.locator('.card').first();
  await card.hover({ position: { x: 20, y: 20 } });
  await expect(card).toHaveCSS('transform', 'none');
  await section.getByRole('link', { name: /All projects/ }).click();
  await expect(page).toHaveURL('/about#projects');
  await expect(page.locator('#projects h2').first()).toBeInViewport();
});
