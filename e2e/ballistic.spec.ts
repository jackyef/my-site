import { test, expect } from '@playwright/test';

test('aim, release outside the track, reset, and launch with the keyboard', async ({
  page,
}) => {
  await page.goto('/experiments/ballistic-slider');
  const speaker = page.getByRole('slider', { name: 'Launch angle' });
  const volume = page.getByLabel('Volume', { exact: true });
  await speaker.hover();
  const rect = await speaker.boundingBox();
  await page.mouse.down();
  await page.mouse.move(rect!.x + 24 + 200, rect!.y + 24 - 200, { steps: 8 });
  await page.mouse.up();
  await expect(volume).toHaveText('100%');
  await page.getByRole('button', { name: 'Reset' }).click();
  await expect(volume).toHaveText('0%');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await speaker.press('End');
  for (let i = 0; i < 15; i++) await speaker.press('ArrowLeft');
  await speaker.press('Space');
  await expect(volume).toHaveText('50%');
  await page.getByRole('button', { name: /Debug mode/ }).click();
  await expect(page.getByText(/Peak height/)).toBeVisible();
});
