import { test, expect as baseExpect, type Page } from '@playwright/test';

const expect = baseExpect.configure({ timeout: 15_000 });

/**
 * The 3D room only renders where WebGL is available, and CI runners vary.
 * These specs assert what must hold either way, and only reach into the
 * room once we've confirmed it actually rendered.
 */
async function waitForResume(page: Page): Promise<'room' | 'text'> {
  await page.waitForFunction(
    () =>
      Boolean(document.querySelector('canvas')) ||
      Boolean(document.body.textContent?.includes('The quiet, readable')),
    undefined,
    { timeout: 20_000 },
  );
  return (await page.locator('canvas').count()) > 0 ? 'room' : 'text';
}

/** The chip row duplicates the in-scene labels; the chips come last. */
const chip = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true }).last();

test.describe('Resume page', () => {
  // Keep camera flights out of screen-coordinate assertions. The player
  // still walks, crouches and jumps with reduced motion enabled.
  test.use({
    contextOptions: { reducedMotion: 'reduce' },
    // Stay above the desktop breakpoint while limiting software rasterization.
    viewport: { width: 900, height: 600 },
  });

  // CI renders WebGL in software. Simulation steps are capped at 66ms,
  // so the same movement can take much longer than on a GPU.
  test.slow();

  test.beforeEach(async ({ page }) => {
    await page.goto('/resume');
  });

  test('page loads with its heading', async ({ page }) => {
    await expect(
      page.getByRole('heading', { name: /cozy little resume/i }),
    ).toBeVisible();
  });

  test('offers a readable resume with every section', async ({ page }) => {
    if ((await waitForResume(page)) === 'room') {
      await page.getByRole('button', { name: 'Prefer plain text?' }).click();
    }

    for (const section of ['About me', 'Career', 'Projects', 'Say hello']) {
      await expect(
        page.getByRole('heading', { name: section, exact: true }),
      ).toBeVisible();
    }
    // The content itself, not just the headings
    await expect(page.getByText('Sticker Mule').first()).toBeVisible();
  });

  for (const section of [
    'About me',
    'Career',
    'Projects',
    'Selected writing',
    'Say hello',
  ]) {
    test(`opens and closes the ${section} section`, async ({ page }) => {
      test.skip((await waitForResume(page)) !== 'room', 'needs WebGL');

      await chip(page, section).click();
      const dialog = page.getByRole('dialog');
      await expect(dialog).toBeVisible();
      await expect(
        dialog.getByRole('heading', { name: section }),
      ).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden();
    });
  }

  test('sections are deep-linkable', async ({ page }) => {
    test.skip((await waitForResume(page)) !== 'room', 'needs WebGL');

    await page.goto('/resume#career');
    await waitForResume(page);
    await expect(
      page.getByRole('dialog').getByRole('heading', { name: 'Career' }),
    ).toBeVisible();

    // Opening a section records it in the URL, and back steps out
    await chip(page, 'Projects').click();
    await expect(page).toHaveURL(/#projects$/);
    await page.goBack();
    await expect(page).toHaveURL(/#career$/);
  });

  test('opening a section moves focus into it and returns it on close', async ({
    page,
  }) => {
    test.skip((await waitForResume(page)) !== 'room', 'needs WebGL');

    const career = chip(page, 'Career');
    await career.focus();
    await career.press('Enter');

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator(':focus')).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(career).toBeFocused();
  });

  test('the room is reachable by keyboard', async ({ page }) => {
    test.skip((await waitForResume(page)) !== 'room', 'needs WebGL');

    const room = page.getByRole('group', { name: /Interactive 3D room/i });
    await room.focus();
    await expect(room).toBeFocused();
  });

  test('walking moves the player, keeps the room fixed and resets', async ({
    page,
  }) => {
    test.skip((await waitForResume(page)) !== 'room', 'needs WebGL');
    const room = page.getByRole('group', { name: /Interactive 3D room/i });
    const player = page.getByRole('button', { name: 'Open About me' });
    const desk = room.getByRole('button', { name: 'Projects', exact: true });
    await expect(player).toBeVisible({ timeout: 45_000 });
    await expect(desk).toBeVisible();
    await room.focus();
    const start = (await player.boundingBox())!;
    const fixed = (await desk.boundingBox())!;
    await page.keyboard.down('ArrowLeft');
    try {
      await expect
        .poll(async () => (await player.boundingBox())?.x)
        .toBeLessThan(start.x - 15);
    } finally {
      await page.keyboard.up('ArrowLeft');
    }
    expect((await desk.boundingBox())!.x).toBeCloseTo(fixed.x, 0);
    await page.getByRole('button', { name: 'Reset position' }).click();
    await expect
      .poll(async () => (await player.boundingBox())?.x)
      .toBeCloseTo(start.x, 0);
  });

  test('crouching lowers the player and jumping returns to the floor', async ({
    page,
  }) => {
    test.skip((await waitForResume(page)) !== 'room', 'needs WebGL');
    const player = page.getByRole('button', { name: 'Open About me' });
    await expect(player).toBeVisible({ timeout: 45_000 });
    await page.getByRole('group', { name: /Interactive 3D room/i }).focus();
    const height = async () => (await player.boundingBox())!.y;
    const standing = await height();
    await page.keyboard.down('Control');
    try {
      await expect.poll(height).toBeGreaterThan(standing + 3);
    } finally {
      await page.keyboard.up('Control');
    }
    await expect.poll(height).toBeCloseTo(standing, 0);
    await page.keyboard.press('Space');
    await expect.poll(height, { intervals: [40] }).toBeLessThan(standing - 8);
    await expect.poll(height).toBeCloseTo(standing, 0);
  });

  test('crouch walking works in either key order', async ({ page }) => {
    test.skip((await waitForResume(page)) !== 'room', 'needs WebGL');
    const player = page.getByRole('button', { name: 'Open About me' });
    await expect(player).toBeVisible({ timeout: 45_000 });
    const position = async () => (await player.boundingBox())!;
    await page.getByRole('button', { name: 'Reset position' }).click();
    const start = await position();
    await page.keyboard.down('Control');
    try {
      await page.keyboard.down('a');
      await expect
        .poll(async () => (await position()).x)
        .toBeLessThan(start.x - 12);
      await page.keyboard.up('a');
      await page.keyboard.up('Control');
      await page.keyboard.down('d');
      await page.keyboard.down('Control');
      await expect
        .poll(async () => (await position()).y)
        .toBeGreaterThan(start.y + 3);
      const crouched = await position();
      await expect
        .poll(async () => (await position()).x)
        .toBeGreaterThan(crouched.x + 12);
      expect((await position()).y).toBeGreaterThan(start.y + 3);
    } finally {
      await page.keyboard.up('a');
      await page.keyboard.up('d');
      await page.keyboard.up('Control');
    }
  });

  test('prints the resume rather than the room', async ({ page }) => {
    await waitForResume(page);
    await page.emulateMedia({ media: 'print' });

    // Identity block for paper, and no interactive chrome
    await expect(
      page.getByRole('heading', { name: 'Jacky Efendi' }),
    ).toBeVisible();
    await expect(page.locator('.sidebar')).toBeHidden();
    await expect(page.getByText('Sticker Mule').first()).toBeVisible();
  });
});

test('career train visits each milestone and returns to the start', async ({
  page,
}) => {
  await page.goto('/resume/journey');
  const stops = page
    .getByRole('navigation', { name: 'Career stops' })
    .getByRole('button');
  await expect(stops).toHaveCount(11);
  await expect(
    page.getByRole('button', { name: 'Previous stop' }),
  ).toBeDisabled();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('heading', { name: 'Programmer' })).toBeVisible();
  await page.getByText('Read the full story').click();
  await expect(page.getByRole('dialog')).toContainText('probation');
  await page.keyboard.press('Escape');
  await stops.last().click();
  await page.getByRole('button', { name: 'Ride again' }).click();
  await expect(stops.first()).toHaveAttribute('aria-current', 'step');
});
