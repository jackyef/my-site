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

test('the grid follows the mouse below the hero', async ({ page }) => {
  await page.goto('/');
  const grid = page.locator('.grid-highlight');
  const writings = page.getByText('Featured writings');
  await writings.hover();
  await expect(grid).toHaveCSS('opacity', '1');
  await expect
    .poll(() =>
      grid.evaluate((layer) => {
        const rect = layer.getBoundingClientRect();
        const x =
          rect.left + parseFloat(layer.style.getPropertyValue('--pointer-x'));
        const y =
          rect.top + parseFloat(layer.style.getPropertyValue('--pointer-y'));
        return (
          Number.isFinite(x + y) && document.elementFromPoint(x, y)?.textContent
        );
      }),
    )
    .toBe('Featured writings');
});

test('the blueprint effect respects reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.grid-highlight')).toBeHidden();
  await expect(page.locator('.portrait-piece')).toHaveCSS('opacity', '1');
});

test('the portrait materializes even without WebGL', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'WebGL2RenderingContext', {
      value: undefined,
    });
  });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const portrait = page.locator('.portrait-piece');
  const intro = page.locator('.hero-intro');
  await expect(intro).not.toHaveAttribute('data-ripple');
  await expect(portrait).toHaveCSS('opacity', '0');
  await expect(intro).toHaveAttribute('data-ripple', 'true', {
    timeout: 10000,
  });
  await expect(intro).toHaveAttribute('data-solid', 'true', { timeout: 10000 });
  await expect(intro).toHaveAttribute('data-landed', 'true');
  await expect(portrait).toHaveCSS('opacity', '1', {
    timeout: 10000,
  });
});

test('portrait controls replay and copy the selected settings', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/?debug=avatar');
  const travel = page.getByRole('slider', { name: /Travel/ });
  const momentum = page.getByRole('slider', { name: /Throw momentum/ });
  await momentum.fill('180');
  await travel.fill('1280');
  await page.getByRole('button', { name: 'Replay all' }).click();
  const intro = page.locator('.hero-intro');
  await expect(intro).toHaveCSS('--travel', '1280ms', { timeout: 15000 });
  await expect(intro).toHaveAttribute('data-solid', 'true', { timeout: 15000 });
  await page.getByRole('button', { name: 'Replay ripple' }).click();
  await expect(intro).not.toHaveAttribute('data-solid');
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.getByRole('button', { name: 'Copy JSON' }).click();
  await expect(page.getByRole('button', { name: 'Copied!' })).toBeVisible();
  const json = await page.evaluate(() => navigator.clipboard.readText());
  expect(JSON.parse(json)).toMatchObject({
    travelMs: 1280,
    stiffness: 840,
    damping: 17,
    throwMomentum: 180,
  });
  await page.getByRole('button', { name: 'Reset' }).click();
  await expect(travel).toHaveValue('1620');
  await expect(momentum).toHaveValue('140');
});

test('the portrait keeps its shadow and reveals its bounds only at contact', async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, 'WebGL2RenderingContext', {
      value: undefined,
    }),
  );
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const piece = page.locator('.portrait-piece');
  const bounds = page.locator('.portrait-bounds');
  const handle = page.getByRole('button', { name: /Move portrait/ });
  await expect(handle).toBeVisible({ timeout: 15000 });
  const shadow = piece.locator('.portrait-shadow');
  await shadow.evaluate(async (node) => {
    await Promise.all(node.getAnimations().map((a) => a.finished));
  });
  await expect(shadow).toBeVisible();
  await expect(shadow).toHaveCSS('filter', /blur/);
  expect(
    await shadow.evaluate(
      (node) => getComputedStyle(node, '::before').maskImage,
    ),
  ).toContain('resume-face.webp');
  const rect = (await handle.boundingBox())!;
  const x = rect.x + rect.width / 2;
  const y = rect.y + rect.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 6, y + 5);
  await expect(bounds).toBeHidden();
  await page.mouse.move(x - rect.width, y);
  await expect(bounds).toBeVisible();
  expect(
    Math.abs((await handle.boundingBox())!.x - (await bounds.boundingBox())!.x),
  ).toBeLessThan(2);
  await page.mouse.move(x, y);
  await expect(bounds).toBeHidden();
  await page.mouse.up();
  await handle.press('Escape');
  await handle.press('ArrowRight');
  await expect
    .poll(() =>
      piece.evaluate((node) =>
        Math.abs(parseFloat(node.style.getPropertyValue('--roll'))),
      ),
    )
    .toBeGreaterThan(0.03);
  await expect(bounds).toBeVisible();
  await expect(bounds).toBeHidden();
  // The head must travel back off the wall after the collision.
  await expect
    .poll(async () => (await handle.boundingBox())!.x)
    .toBeLessThan(rect.x);
  await handle.press('Escape');
  await expect
    .poll(async () => (await handle.boundingBox())!.x)
    .toBeCloseTo(rect.x, 0);
});
