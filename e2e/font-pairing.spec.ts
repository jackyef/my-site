import { expect, test } from '@playwright/test';

test('the default pairing and the original pairing share control type', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const heading = page.locator('.hero-h1');
  const copy = page.locator('.intro-copy p').first();
  const action = page.locator('.intro-actions a > span');
  await expect(heading).toHaveCSS('font-family', /Bricolage Grotesque/);
  await expect(copy).toHaveCSS('font-family', /Figtree/);
  await expect(action).toHaveCSS('font-family', /Source Sans 3/);

  await page.getByRole('button', { name: /Reading font: Figtree/ }).click();
  await page.getByRole('option', { name: /^Source Sans 3/ }).click();
  await expect(heading).toHaveCSS('font-family', /Fraunces/);
  await page.reload();
  await expect(heading).toHaveCSS('font-family', /Fraunces/);
  await expect(copy).toHaveCSS('font-family', /Source Sans 3/);
  await expect(action).toHaveCSS('font-family', /Source Sans 3/);
});
