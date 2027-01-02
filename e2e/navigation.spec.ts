import { test, expect } from '@playwright/test';

test.describe('Navigation', () => {
  test('sidebar links navigate correctly', async ({ page }) => {
    // Start at homepage
    await page.goto('/');

    // Navigate to About
    await page.locator('nav a[href="/about"]').first().click();
    await expect(page).toHaveURL('/about');

    // Navigate to Blog
    await page.locator('nav a[href="/blog"]').first().click();
    await expect(page).toHaveURL('/blog');

    // Navigate back to Home
    await page.locator('nav a[href="/"]').first().click();
    await expect(page).toHaveURL('/');
  });

  test('theme switcher changes theme', async ({ page }) => {
    await page.goto('/');

    // Wait for client hydration
    await page
      .locator('.sidebar .theme-control .segment-pill')
      .waitFor({ state: 'attached' });

    const getTheme = () =>
      page.evaluate(() => document.documentElement.getAttribute('data-theme'));

    const initialTheme = await getTheme();
    expect(initialTheme).toBeTruthy();

    // Click the "Dim" theme button (visible at desktop width)
    const dimButton = page.getByRole('button', { name: 'Dim' });
    const dimVisible = await dimButton.isVisible().catch(() => false);

    if (dimVisible) {
      await dimButton.click();
      await expect.poll(() => getTheme()).toBe('dim');
    } else {
      // Compact theme button — click to cycle
      const themeButton = page.locator('button[aria-label*="theme"]');
      if ((await themeButton.count()) > 0) {
        const before = await getTheme();
        await themeButton.click();
        await expect.poll(() => getTheme()).not.toBe(before);
      }
    }
  });
});

test('the theme pill slides to the selected button and respects reduced motion', async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem('theme', 'light'));
  await page.goto('/');
  const picker = page.locator('.sidebar .theme-control');
  const pill = picker.locator('.segment-pill');
  await picker.evaluate((el) => {
    el.addEventListener('transitionrun', (event) => {
      if (
        !(event instanceof TransitionEvent) ||
        !(event.target instanceof HTMLElement)
      )
        return;
      const target = event.target;
      target.setAttribute('data-transition-' + event.propertyName, 'true');
    });
  });
  await picker.getByTitle('Dark').click();
  await expect(picker).toHaveAttribute(
    'data-transition-background-color',
    'true',
  );
  await expect(pill).toHaveAttribute('data-transition-transform', 'true');
  await expect(pill).toHaveAttribute(
    'data-transition-background-color',
    'true',
  );
  const aligned = () =>
    picker.evaluate((el) => {
      const thumb = el.querySelector('.segment-pill')!.getBoundingClientRect();
      const selected = el
        .querySelector('[aria-pressed=true]')!
        .getBoundingClientRect();
      return (
        Math.abs(thumb.left - selected.left) < 1 &&
        Math.abs(thumb.width - selected.width) < 1
      );
    });
  await expect.poll(aligned).toBe(true);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await picker.getByTitle('Light').click();
  expect(await picker.evaluate((el) => el.getAnimations().length)).toBe(0);
  expect(await pill.evaluate((el) => el.getAnimations().length)).toBe(0);
  await expect.poll(aligned).toBe(true);
});
