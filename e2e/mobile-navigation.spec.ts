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

test.describe('touch controls', () => {
  test.use({ hasTouch: true });

  test('matches footer heights and keeps installation inside the sheet', async ({
    page,
  }) => {
    await page.goto('/');
    const trigger = page.getByRole('button', { name: 'Open navigation menu' });
    const sheet = page.getByRole('dialog', { name: 'Navigation' });
    const install = page.getByRole('button', { name: 'Install app' });
    await expect(trigger).toBeVisible();
    await expect(install).toBeHidden();

    // The browser can offer installation before the sheet mounts.
    await page.evaluate(() => {
      window.dispatchEvent(
        Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
          prompt: () => document.body.setAttribute('data-prompted', 'true'),
          userChoice: Promise.resolve({ outcome: 'dismissed' }),
        }),
      );
    });
    await expect(
      page.locator('.sidebar [aria-label="Install app"]'),
    ).toBeAttached();
    await expect(install).toBeHidden();
    await trigger.tap();
    const font = sheet.getByRole('button', { name: /Reading font/ });
    const theme = sheet.locator('.theme-control');
    await expect(font).toBeVisible();
    expect(
      await theme.evaluate((el) => el.getBoundingClientRect().height),
    ).toBe(await font.evaluate((el) => el.getBoundingClientRect().height));
    expect(
      await theme
        .locator('button')
        .first()
        .evaluate((el) => el.getBoundingClientRect().height),
    ).toBeGreaterThanOrEqual(44);
    await sheet.getByRole('button', { name: 'Install app' }).tap();
    await expect(page.locator('body')).toHaveAttribute('data-prompted', 'true');
    await expect(install).toBeHidden();
  });
});
