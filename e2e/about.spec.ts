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

  test('gantt chart renders with bars', async ({ page }) => {
    // Bars have id="career-bar-{i}" and aria-pressed
    const bars = page.locator('button[id^="career-bar-"]');
    const count = await bars.count();
    expect(count).toBeGreaterThan(0);

    // Last bar (most recent) should be selected by default
    const lastBar = page.locator(`#career-bar-${count - 1}`);
    await expect(lastBar).toHaveAttribute('aria-pressed', 'true');
  });

  test('the full timeline fits a phone and supports stepping and keyboard selection', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 375, height: 812 });
    const timeline = page.getByRole('group', { name: 'Timeline' });
    const bars = timeline.locator('[aria-pressed]');
    const count = await bars.count();
    expect(
      await timeline.evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
    await expect(bars.first()).toBeInViewport();
    await expect(bars.last()).toBeInViewport();
    await timeline.getByRole('button', { name: 'Previous period' }).click();
    await expect(bars.nth(count - 2)).toHaveAttribute('aria-pressed', 'true');
    await bars.nth(count - 2).press('Home');
    await expect(bars.first()).toBeFocused();
    await expect(
      timeline.getByRole('button', { name: 'Previous period' }),
    ).toBeDisabled();
    await bars.first().press('ArrowRight');
    await expect(bars.nth(1)).toBeFocused();
    await expect(bars.nth(1)).toHaveAttribute('aria-pressed', 'true');
    await expect(
      page
        .locator('[role="listitem"]')
        .nth(count - 2)
        .getByTestId('career-details'),
    ).toBeVisible();
    await bars.nth(1).press('End');
    await expect(bars.last()).toBeFocused();
    await expect(
      timeline.getByRole('button', { name: 'Next period' }),
    ).toBeDisabled();
  });

  test('career list renders with items', async ({ page }) => {
    const listItems = page.locator('[role="listitem"]');
    const count = await listItems.count();
    expect(count).toBeGreaterThan(0);
  });

  test('clicking a bar selects it and expands the corresponding card', async ({
    page,
  }) => {
    // Click the first bar (oldest career entry)
    const firstBar = page.locator('#career-bar-0');
    await firstBar.click();

    // Bar should become selected
    await expect(firstBar).toHaveAttribute('aria-pressed', 'true');

    // The corresponding list item's expanded details should be visible
    // First bar (index 0 in chart = last item in list)
    const listItems = page.locator('[role="listitem"]');
    const lastListItem = listItems.last();
    await expect(lastListItem.getByTestId('career-details')).toBeVisible();
  });

  test('clicking a different bar switches selection', async ({ page }) => {
    const bars = page.locator('button[id^="career-bar-"]');
    const count = await bars.count();

    // Click bar 0
    await page.locator('#career-bar-0').click();
    await expect(page.locator('#career-bar-0')).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    // Previously selected bar should be deselected
    await expect(page.locator(`#career-bar-${count - 1}`)).toHaveAttribute(
      'aria-pressed',
      'false',
    );

    // Click a middle bar
    const midIndex = Math.floor(count / 2);
    await page.locator(`#career-bar-${midIndex}`).click();
    await expect(page.locator(`#career-bar-${midIndex}`)).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    // Previous selection should be cleared
    await expect(page.locator('#career-bar-0')).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  test('clicking a list card selects the corresponding bar', async ({
    page,
  }) => {
    // Click the first list item (newest career entry = last chart bar)
    const firstListButton = page
      .locator('[role="listitem"]')
      .first()
      .locator('button');
    await firstListButton.click();

    const bars = page.locator('button[id^="career-bar-"]');
    const count = await bars.count();

    // Last bar in chart corresponds to first item in list (newest)
    await expect(page.locator(`#career-bar-${count - 1}`)).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  test('expanded card shows details content', async ({ page }) => {
    // The most recent item should be expanded by default
    const firstListItem = page.locator('[role="listitem"]').first();

    // Check that expanded details content is visible
    const details = firstListItem.getByTestId('career-details');
    await expect(details).toBeVisible();
  });

  test('clicking the selected role keeps its details visible', async ({
    page,
  }) => {
    // Click a different card first to change selection
    const secondListButton = page
      .locator('[role="listitem"]')
      .nth(1)
      .locator('button');
    await secondListButton.click();

    // Card should be expanded
    const secondListItem = page.locator('[role="listitem"]').nth(1);
    await expect(secondListItem.getByTestId('career-details')).toBeVisible();

    // Click same card again — should still be selected (toggles via chart sync)
    await secondListButton.click();
    await expect(secondListItem.getByTestId('career-details')).toBeVisible();
  });
});
