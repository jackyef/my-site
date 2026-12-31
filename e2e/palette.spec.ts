import { test, expect } from '@playwright/test';

test('palette supports recent pages, literal highlights and keyboard navigation', async ({
  page,
}) => {
  await page.goto('/');
  await page.locator('.sidebar a[href="/blog"]').click();
  await expect(page.getByRole('searchbox')).toBeVisible();
  await page.keyboard.press('Control+k');
  const input = page.getByRole('combobox');
  await expect(input).toBeFocused();
  await expect(page.getByRole('option').first()).toHaveText('Home');
  await input.fill('[');
  await input.fill('theme');
  await expect(
    page.getByRole('option').first().locator('mark').first(),
  ).toHaveText('theme');
  await input.fill('');
  const rows = page.getByRole('option');
  await expect(rows.first()).toHaveAttribute('aria-selected', 'true');
  await input.press('ArrowDown');
  await expect(rows.nth(1)).toHaveAttribute('aria-selected', 'true');
  await input.press('ArrowUp');
  await input.press('Enter');
  await expect(page).toHaveURL('/');
  await expect(input).toBeHidden();
});
