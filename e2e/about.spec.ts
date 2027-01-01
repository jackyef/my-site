import { test, expect } from '@playwright/test';

test.describe('About page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/about');
  });

  // These were written against role="tab"/"tabpanel", which the section bar no
  // longer claims: all four sections are visible at once and the bar scrolls
  // between them, so it is a nav of anchor links and says so.
  const sectionNav = (page: import('@playwright/test').Page) =>
    page.getByRole('navigation', { name: 'Sections' });

  test('page loads', async ({ page }) => {
    await expect(
      sectionNav(page).getByRole('link', { name: 'Bio' }),
    ).toBeVisible();
  });

  test('section links mark the current section', async ({ page }) => {
    const sections = ['Bio', 'Career', 'Projects', 'Writing'];

    for (const name of sections) {
      const link = sectionNav(page).getByRole('link', { name });
      await link.click();
      await expect(link).toHaveAttribute('aria-current', 'location');
    }
  });

  test('Writing scrolls only the content pane and Bio remains reachable', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await sectionNav(page).getByRole('link', { name: 'Writing' }).click();
    await expect(page.locator('#writings')).toBeFocused();
    await expect
      .poll(() =>
        page
          .locator('#writings')
          .evaluate((el) => Math.round(el.getBoundingClientRect().top)),
      )
      .toBe(80);
    const dockBottom = await sectionNav(page).evaluate(
      (el) => el.getBoundingClientRect().bottom,
    );
    expect(dockBottom).toBeLessThanOrEqual(80);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    await expect(page.locator('.sidebar')).toBeInViewport({ ratio: 1 });
    await sectionNav(page).getByRole('link', { name: 'Bio' }).click();
    await expect(page.locator('#main-content')).toHaveJSProperty(
      'scrollTop',
      0,
    );
  });

  test('every section is present and reachable', async ({ page }) => {
    const ids = ['bio', 'career', 'projects', 'writings'];

    for (const id of ids) {
      await expect(page.locator(`section#${id}`)).toBeAttached();
      await expect(sectionNav(page).locator(`a[href="#${id}"]`)).toBeAttached();
    }
  });

  test('sections are not hidden from each other', async ({ page }) => {
    // The tab roles promised one visible panel at a time. Nothing hides them,
    // and this is the assertion that keeps the markup honest about it.
    for (const id of ['bio', 'career', 'projects', 'writings']) {
      await expect(page.locator(`section#${id}`)).toBeVisible();
    }
  });
});

test.describe('Career timeline', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/about');
    // Navigate to career section
    await page
      .getByRole('navigation', { name: 'Sections' })
      .getByRole('link', { name: 'Career' })
      .click();
  });

  test('groups consecutive roles by employer and keeps the career break', async ({
    page,
  }) => {
    const career = page.locator('#career');
    await expect(career.locator('header > h3')).toHaveText([
      'Sticker Mule',
      'Tokopedia',
      'Early career',
    ]);
    for (const [name, count] of [
      ['Sticker Mule', 3],
      ['Tokopedia', 4],
    ] as const) {
      const employer = career.getByRole('heading', { name }).locator('../..');
      await expect(employer.locator('details')).toHaveCount(count);
    }
    await expect(career.locator('summary')).toHaveCount(11);
    await expect(
      career.getByText('Taking a break', { exact: false }).first(),
    ).toBeVisible();
  });

  test('role descriptions open independently with keyboard and touch-sized layouts', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    const roles = page.locator('#career details');
    await roles.first().locator('summary').press('Enter');
    await roles.nth(1).locator('summary').click();
    await expect(roles.first().locator('p').first()).toBeVisible();
    await expect(roles.nth(1).locator('p').first()).toBeVisible();
    await roles.first().locator('summary').press('Space');
    await expect(roles.first().locator('p').first()).toBeHidden();
    expect(
      await page
        .locator('#career')
        .evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
  });
});
