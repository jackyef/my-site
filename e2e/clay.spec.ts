import { test, expect } from '@playwright/test';

test('clay controls update the shapes and exported shadow together', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/experiments/claymorphism');
  const code = page.locator('[data-lab] pre');
  const initial = await code.innerText();
  const shape = page.locator('[data-lab] span[style*="box-shadow"]').first();
  const shadow = () => shape.evaluate((el) => getComputedStyle(el).boxShadow);
  const original = await shadow();
  await page.getByRole('slider', { name: 'Light angle' }).press('Home');
  await expect(code).not.toHaveText(initial);
  await page.getByRole('slider', { name: 'Elevation' }).press('End');
  await expect(code).toContainText('60.00px');
  await page.getByLabel('Shadow color').fill('#0ac805');
  await expect(code).toContainText('rgba(10, 200, 5');
  expect(await shadow()).not.toBe(original);
  await page.getByRole('button', { name: 'Copy CSS' }).click();
  const css = await page.evaluate(() => navigator.clipboard.readText());
  expect(css).toBe(await code.textContent());
  expect(
    await shape.evaluate((el, css) => {
      const sample = document.createElement('div');
      sample.style.cssText = css;
      return sample.style.boxShadow === (el as HTMLElement).style.boxShadow;
    }, css),
  ).toBe(true);
  await page.getByRole('button', { name: 'Reset', exact: true }).click();
  await expect(code).toHaveText(initial);
  expect(await shadow()).toBe(original);
});
