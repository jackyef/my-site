import { expect, test } from '@playwright/test';

test('Static Lab illustrations open the full experiment', async ({ page }) => {
  await page.goto('/experiments');
  await expect(page.getByRole('link', { name: 'View source' })).toHaveCount(4);
  await expect(
    page.getByRole('heading', { name: 'Things I build for fun.' }),
  ).toBeVisible();
  await expect(page.locator('[data-lab]')).toHaveCount(4);
  await expect(page.locator('[data-lab] :is(input,button)')).toHaveCount(0);
  const cover = await page.locator('[data-lab]').first().boundingBox();
  await page.mouse.click(
    cover!.x + cover!.width / 2,
    cover!.y + cover!.height / 2,
  );
  await expect(
    page.getByRole('heading', { name: 'Ballistic Slider' }),
  ).toBeVisible();
  await expect(page.getByRole('button', { name: /Debug mode/ })).toBeVisible();
  await page.getByRole('link', { name: /All experiments/ }).click();
  await expect(
    page.getByRole('link', { name: 'Code playground' }),
  ).toBeVisible();
});

test('Lab shares just the illustration in both directions', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const start = document.startViewTransition.bind(document);
    document.startViewTransition = (update) => {
      const transition = start(update);
      transition.ready.then(() => {
        const target = document.querySelector<HTMLElement>(
          '[style*="view-transition-name: lab-preview"]',
        );
        if (target?.hasAttribute('data-lab-stage')) {
          const fit = getComputedStyle(
            document.documentElement,
            '::view-transition-old(lab-preview)',
          ).objectFit;
          document.documentElement.dataset.labFit =
            location.pathname + ' ' + fit;
        }
      });
      return transition;
    };
  });
  await page.goto('/experiments');
  await page.locator('a[href="/experiments/claymorphism"]').click();
  await expect(page.locator('html')).toHaveAttribute(
    'data-lab-fit',
    '/experiments/claymorphism contain',
  );
  await expect(page.locator('html')).not.toHaveAttribute(
    'data-page-transition',
    'lab',
  );
  await page.goBack();
  await expect(page.locator('html')).toHaveAttribute(
    'data-lab-fit',
    '/experiments contain',
  );
});

test('the speech waveform hydrates on both direct entry points', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  for (const url of ['/experiments', '/experiments/speech-to-text']) {
    await page.goto(url);
    await expect(page.getByText(/Good morning, Jakarta/)).toBeVisible();
    await page.waitForLoadState('networkidle');
    expect(errors, url).toEqual([]);
  }
});
