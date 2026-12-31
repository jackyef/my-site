import { expect, test } from '@playwright/test';

test('Lab previews work independently and open the full experiment', async ({
  page,
}) => {
  await page.goto('/experiments');
  await expect(page.getByRole('link', { name: 'View source' })).toHaveCount(4);
  for (const name of ['Launch angle', 'Rotation', 'Light angle']) {
    const slider = page.getByRole('slider', { name });
    const before = Number(await slider.inputValue());
    await slider.press('ArrowRight');
    await expect(slider).toHaveValue(String(before + 1));
  }
  await page.getByRole('button', { name: /Indonesian sample/ }).click();
  await expect(page.getByText('Selamat pagi, Jakarta.')).toBeVisible();
  await page.getByRole('link', { name: 'Ballistic Slider' }).click();
  await expect(
    page.getByRole('heading', { name: 'Ballistic Slider' }),
  ).toBeVisible();
  await expect(page.getByRole('button', { name: /Debug mode/ })).toBeVisible();
  await page.getByRole('link', { name: /All experiments/ }).click();
  await expect(page.getByRole('slider', { name: 'Rotation' })).toBeVisible();
});
