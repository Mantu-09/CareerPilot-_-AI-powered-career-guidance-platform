import { test, expect, type Page } from '@playwright/test';

async function assertGrievanceSectionVisibleBelowNavbar(page: Page) {
  const heading = page.locator('#grievance-officer h2', { hasText: 'Grievance Officer' });
  await expect(heading).toBeVisible({ timeout: 15_000 });

  await expect
    .poll(
      async () =>
        page.evaluate(() => {
          const el = document.querySelector('#grievance-officer h2');
          const header = document.querySelector('header');
          if (!el) return null;
          const rect = el.getBoundingClientRect();
          const headerBottom = header ? header.getBoundingClientRect().bottom : 0;
          return {
            inViewport: rect.top >= headerBottom - 2 && rect.bottom <= window.innerHeight,
            top: Math.round(rect.top),
            headerBottom: Math.round(headerBottom),
          };
        }),
      { timeout: 10_000 }
    )
    .toMatchObject({ inViewport: true });
}

test.describe.configure({ mode: 'serial' });

test.describe('Hash anchor navigation and scroll restoration', () => {
  const crossPageSources = [
    { route: '/', selector: 'footer a[href="/privacy-policy#grievance-officer"]', name: 'footer on /' },
    { route: '/contact', selector: 'main a[href="/privacy-policy#grievance-officer"]', name: '/contact' },
    { route: '/copyright', selector: 'main a[href="/privacy-policy#grievance-officer"]', name: '/copyright' },
    { route: '/corrections', selector: 'main a[href="/privacy-policy#grievance-officer"]', name: '/corrections' },
  ];

  for (const src of crossPageSources) {
    test(`clicking Grievance Officer link from ${src.name} scrolls #grievance-officer heading into viewport`, async ({
      page,
    }) => {
      await page.goto(src.route, { waitUntil: 'load' });
      const link = page.locator(src.selector).first();
      await expect(link).toBeVisible({ timeout: 20_000 });
      await link.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' as ScrollBehavior }));
      await link.click();

      await expect(page).toHaveURL(/\/privacy-policy#grievance-officer$/, { timeout: 20_000 });
      await assertGrievanceSectionVisibleBelowNavbar(page);
    });
  }

  test('same-page TOC #grievance-officer link on /privacy-policy scrolls section below sticky navbar', async ({
    page,
  }) => {
    await page.goto('/privacy-policy', { waitUntil: 'load' });
    const tocLink = page.locator('a[href="#grievance-officer"]').first();
    await expect(tocLink).toBeVisible({ timeout: 20_000 });
    await tocLink.click();

    await expect(page).toHaveURL(/\/privacy-policy#grievance-officer$/, { timeout: 20_000 });
    await assertGrievanceSectionVisibleBelowNavbar(page);
  });

  test('no-hash navigation resets scrollY to 0', async ({ page }) => {
    await page.goto('/contact', { waitUntil: 'load' });
    const targetLink = page.locator('footer a[href="/terms"]').first();
    await expect(targetLink).toBeVisible({ timeout: 20_000 });

    await page.evaluate(() => window.scrollTo({ top: 1200, behavior: 'instant' as ScrollBehavior }));
    await expect.poll(() => page.evaluate(() => Math.round(window.scrollY))).toBeGreaterThan(400);

    await targetLink.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' as ScrollBehavior }));
    await targetLink.click();

    await expect(page).toHaveURL(/\/terms$/, { timeout: 20_000 });
    // Wait for lazy chunk paint & instant scroll-to-top to settle stably at y === 0
    await expect(page.locator('h1')).toBeVisible({ timeout: 15_000 });
    await page.waitForFunction(() => Math.round(window.scrollY) === 0, null, { timeout: 10_000 });
    const settledY = await page.evaluate(() => Math.round(window.scrollY));
    expect(settledY).toBe(0);
  });

  test('browser back and forward across same-page hashes preserves hash scrolling and top return', async ({
    page,
  }) => {
    await page.goto('/privacy-policy', { waitUntil: 'load' });
    await page.locator('a[href="#cookies"]').first().click();
    await expect(page).toHaveURL(/\/privacy-policy#cookies$/);

    await page.locator('a[href="#grievance-officer"]').first().click();
    await expect(page).toHaveURL(/\/privacy-policy#grievance-officer$/);
    await assertGrievanceSectionVisibleBelowNavbar(page);

    await page.goBack();
    await expect(page).toHaveURL(/\/privacy-policy#cookies$/);
    const cookiesHeading = page.locator('#cookies h2');
    await expect.poll(
      async () =>
        page.evaluate(() => {
          const el = document.querySelector('#cookies h2');
          const header = document.querySelector('header');
          if (!el) return false;
          const r = el.getBoundingClientRect();
          const hb = header ? header.getBoundingClientRect().bottom : 0;
          return r.top >= hb - 2 && r.bottom <= window.innerHeight;
        }),
      { timeout: 10_000 }
    ).toBe(true);
    await expect(cookiesHeading).toBeVisible();

    await page.goForward();
    await expect(page).toHaveURL(/\/privacy-policy#grievance-officer$/);
    await assertGrievanceSectionVisibleBelowNavbar(page);
  });
});
