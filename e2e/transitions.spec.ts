import { expect, test } from '@playwright/test';

test('article and Back share the title and restore the archive position', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const start = document.startViewTransition.bind(document);
    document.startViewTransition = (update) => {
      const source = document.querySelector<HTMLElement>(
        '[style*="view-transition-name: post-title"]',
      );
      const transition = start(update);
      transition.ready.then(() => {
        const target = document.querySelector<HTMLElement>(
          '[style*="view-transition-name: post-title"]',
        );
        if (
          source &&
          target &&
          source !== target &&
          source.textContent === target.textContent
        ) {
          document.documentElement.dataset.sharedTitle = target.tagName;
          if (target.tagName === 'H1') {
            const timing = (pseudo: string) =>
              document
                .getAnimations()
                .find(
                  (animation) =>
                    (animation.effect as KeyframeEffect)?.pseudoElement ===
                    pseudo,
                )
                ?.effect?.getComputedTiming();
            const title = timing('::view-transition-group(post-title)');
            const scale = document
              .getAnimations()
              .find(
                (animation) =>
                  animation instanceof CSSAnimation &&
                  animation.animationName === 'post-heading-in',
              )
              ?.effect?.getComputedTiming();
            const preview = timing('::view-transition-new(post-preview)');
            const body = timing('::view-transition-new(page-content)');
            if (
              title &&
              scale &&
              preview &&
              body &&
              Number(title.endTime) <= Number(scale.delay) + 0.01 &&
              Number(scale.endTime) <= Number(preview.delay) + 0.01 &&
              Number(preview.delay) < Number(body.delay)
            ) {
              document.documentElement.dataset.stagedArticle = 'true';
            }
          }
        }
      });
      return transition;
    };
  });
  await page.goto('/blog');
  const main = page.locator('#main-content');
  const row = main.locator('a[href^="/posts/"]').nth(6);
  await main.evaluate((el) => el.scrollTo({ top: 280, behavior: 'instant' }));
  await row.click();
  await expect(page.locator('html')).toHaveAttribute('data-shared-title', 'H1');
  await expect(page.locator('html')).toHaveAttribute(
    'data-staged-article',
    'true',
  );
  await expect(main).toHaveJSProperty('scrollTop', 0);
  await page.goBack();
  await expect(page.locator('html')).toHaveAttribute(
    'data-shared-title',
    'SPAN',
  );
  await expect(main).toHaveJSProperty('scrollTop', 280);
});

test('reduced motion skips page snapshots and preserves search on Back', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    document.startViewTransition = () => {
      throw new Error('unexpected snapshot');
    };
  });
  await page.goto('/blog');
  const input = page.getByRole('searchbox');
  await input.fill('1-billion');
  await page.locator('main a[href^="/posts/"]').first().click();
  await expect(page.locator('article h1')).toBeVisible();
  await page.goBack();
  await expect(input).toHaveValue('1-billion');
});

test('keyboard navigation bypasses page animation', async ({ page }) => {
  await page.goto('/');
  // Wait for AppShell to mount before sending keyboard input to the router.
  await expect(
    page.locator('button[aria-label="Open navigation menu"]'),
  ).toBeAttached();
  await page.locator('.sidebar a[href="/blog"]').press('Enter');
  await expect(page.getByRole('searchbox')).toBeVisible();
  await expect(page.locator('.sidebar [aria-current="page"]')).toHaveAttribute(
    'href',
    '/blog',
  );
  expect(
    await page.locator('html').getAttribute('data-page-transition'),
  ).toBeNull();
});

test('ordinary links still work without view transitions', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(document, 'startViewTransition', {
      value: undefined,
    });
  });
  await page.goto('/');
  await page.locator('.sidebar a[href="/blog"]').click();
  await expect(page.getByRole('searchbox')).toBeVisible();
  await expect(page.locator('.sidebar [aria-current="page"]')).toHaveAttribute(
    'href',
    '/blog',
  );
});
