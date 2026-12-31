import { test, expect } from '@playwright/test';

test.describe('Blog page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/blog');
  });

  test('page loads with post list', async ({ page }) => {
    await expect(page.getByText('All writings.')).toBeVisible();

    // Should have at least one post row
    const posts = page.locator('a[href^="/posts/"]');
    await expect(posts.first()).toBeVisible();
  });

  test('an unknown tag can be cleared', async ({ page }) => {
    await page.goto('/blog?tags=nonexistent-test-tag');
    await expect(page.getByText(/No posts with these tags/)).toBeVisible();
    await page.getByRole('link', { name: /Clear filter/ }).click();
    await expect(page.getByText('All writings.')).toBeVisible();
    await expect(page.locator('main a[href^="/posts/"]').first()).toBeVisible();
  });

  test('clearing an empty search restores the list and focus', async ({
    page,
  }) => {
    const search = page.getByRole('searchbox', { name: /Search writings/ });
    const posts = page.locator('main a[href^="/posts/"]');
    await expect(posts.first()).toBeVisible();
    const count = await posts.count();
    await search.fill('nonexistent-test-title');
    await expect(page.getByText(/No matches\. Try another/)).toBeVisible();
    await expect(posts).toHaveCount(0);
    await search.press('Tab');
    await page.keyboard.press('Enter');
    await expect(search).toBeFocused();
    await expect(search).toHaveValue('');
    await expect(posts).toHaveCount(count);
  });
});
