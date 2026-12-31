import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 375, height: 760 } });
test('mobile navigation supports dismissal, dragging and quick actions', async ({
  page,
}) => {
  await page.goto('/');
  const trigger = page.getByRole('button', { name: 'Open navigation menu' });
  const sheet = page.getByRole('dialog', { name: 'Navigation' });
  await trigger.click();
  await expect(sheet).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await trigger.click();
  const heading = sheet.getByRole('heading');
  await heading.hover();
  const box = await heading.boundingBox();
  await page.mouse.down();
  await page.mouse.move(80, box!.y + 170, { steps: 12 });
  await page.mouse.up();
  await expect(sheet).toBeHidden();
  await page.setViewportSize({ width: 580, height: 320 });
  await trigger.click();
  await sheet.getByText('Quick actions').click();
  await expect(page.getByRole('combobox')).toBeFocused();
  await page.keyboard.press('Escape');
  await trigger.click();
  await sheet.getByRole('link', { name: 'Blog' }).click();
  await expect(page.getByRole('searchbox')).toBeVisible();
});
