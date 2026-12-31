import { test, expect } from '@playwright/test';

const article = '/posts/leveraging-ai-for-the-rest-of-us';

test('reading progress resumes after a visit and clears at the article end', async ({
  page,
}) => {
  await page.goto(article);
  const pane = page.locator('#main-content');
  const bar = page.getByRole('progressbar', { name: 'Reading progress' });
  await expect(bar).toHaveAttribute('aria-valuenow', '0');
  await expect(page.locator('article .prose h2').first()).toBeVisible();
  await pane.evaluate((el) => el.scrollTo({ top: 1600, behavior: 'instant' }));
  await expect(bar).not.toHaveAttribute('aria-valuenow', '0');
  const previous = await bar.getAttribute('aria-valuenow');
  await page.reload();
  await page.getByRole('button', { name: /Resume \d+%/ }).click();
  await expect(bar).toHaveAttribute('aria-valuenow', previous!);
  await pane.evaluate((el) =>
    el.scrollTo({ top: el.scrollHeight, behavior: 'instant' }),
  );
  await expect(bar).toHaveAttribute('aria-valuenow', '100');
  await page.reload();
  await expect(page.locator('article footer')).toBeVisible();
  await expect(page.getByRole('button', { name: /Resume \d+%/ })).toHaveCount(
    0,
  );
});

test('small screens have accessible contents and persistent typography', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(article);
  const prefs = page.getByRole('button', { name: 'Reading preferences' });
  const body = page.locator('article .prose');
  await prefs.click();
  await page.getByRole('button', { name: 'Increase text size' }).click();
  await page.getByRole('button', { name: 'Increase line spacing' }).click();
  await page.getByRole('button', { name: /Reading font:/ }).click();
  await page.getByRole('option').nth(1).click();
  const font = await body.evaluate((el) => getComputedStyle(el).fontFamily);
  await page.reload();
  await expect(body).toHaveCSS('font-size', '17px');
  await expect(body).toHaveCSS('line-height', '31.875px');
  await expect(body).toHaveCSS('font-family', font);
  const contents = page.getByRole('button', { name: 'Table of contents' });
  await contents.click();
  await page
    .getByRole('link', { name: 'Write better skills', exact: true })
    .click();
  await expect(contents).toHaveAttribute('aria-expanded', 'false');
  await expect(page).toHaveURL(/#write-better-skills$/);
  await expect(page.locator('#write-better-skills')).toBeInViewport();
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test('footer copies and shares the canonical article and links to other writing', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', {
      value: async (data: ShareData) => {
        document.documentElement.dataset.shared = data.url;
      },
    });
  });
  await page.goto(article);
  const footer = page.locator('article footer');
  await footer.getByRole('button', { name: 'Copy link' }).click();
  await expect(footer.getByText('Copied')).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    'https://jackyef.com' + article,
  );
  await footer.getByRole('button', { name: 'Share' }).click();
  await expect(page.locator('html')).toHaveAttribute(
    'data-shared',
    'https://jackyef.com' + article,
  );
  const next = footer.locator('a[href^="/posts/"]');
  await expect(next).toHaveCount(2);
  await expect(
    footer.getByRole('link', { name: 'All writings' }),
  ).toHaveAttribute('href', '/blog');
  const href = await next.first().getAttribute('href');
  expect(href).not.toBe(article);
  await next.first().click();
  await expect(page).toHaveURL(href!);
  await expect(page.locator('article h1')).toContainText('senior');
});
