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
  await pill.evaluate((el) =>
    el.addEventListener(
      'transitionrun',
      () => el.setAttribute('data-moving', 'true'),
      { once: true },
    ),
  );
  await picker.getByTitle('Dark').click();
  await expect(pill).toHaveAttribute('data-moving', 'true');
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
  expect(await pill.evaluate((el) => el.getAnimations().length)).toBe(0);
  await expect.poll(aligned).toBe(true);
});

test('navigation follows the theme and shares one install prompt across layouts', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1200, height: 800 });
  await page.goto('/about');
  const sidebar = page.locator('.sidebar');
  await expect(sidebar.locator('.nav-choice').first()).toHaveCSS(
    'text-transform',
    'uppercase',
  );
  const track = sidebar.locator('.theme-control');
  const fills = new Set<string>();
  for (const theme of ['Dark', 'Dim', 'Light']) {
    await track.getByLabel('Switch to ' + theme).click();
    await expect(page.locator('html')).toHaveAttribute(
      'data-theme',
      theme.toLowerCase(),
    );
    await expect(track).toHaveCSS('background-image', 'none');
    await expect
      .poll(() =>
        track.evaluate((el) => {
          const probe = document.createElement('div');
          probe.style.backgroundColor = 'var(--color-surface-hover)';
          el.append(probe);
          const matches =
            getComputedStyle(el).backgroundColor ===
            getComputedStyle(probe).backgroundColor;
          probe.remove();
          return matches;
        }),
      )
      .toBe(true);
    fills.add(
      await track.evaluate((el) => getComputedStyle(el).backgroundColor),
    );
  }
  expect(fills.size).toBe(3);
  await page.evaluate(() => {
    const event = Object.assign(new Event('beforeinstallprompt'), {
      prompt() {
        document.body.dataset.prompted = 'true';
      },
      userChoice: Promise.resolve({ outcome: 'dismissed' }),
    });
    window.dispatchEvent(event);
  });
  const install = page.getByRole('button', { name: 'Install app' });
  await expect(install).toBeVisible();
  await page.setViewportSize({ width: 820, height: 780 });
  await expect(install).toHaveCSS('width', '44px');
  await page.setViewportSize({ width: 375, height: 780 });
  await expect(install).toBeHidden();
  await expect(
    page.getByRole('link', { name: 'Writing', exact: true }),
  ).toBeInViewport({ ratio: 1 });
  await page.getByLabel('Open navigation menu').click();
  await install.click();
  await expect(page.locator('body')).toHaveAttribute('data-prompted', 'true');
  await expect(install).toBeHidden();
});
