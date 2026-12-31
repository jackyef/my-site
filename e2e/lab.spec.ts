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
