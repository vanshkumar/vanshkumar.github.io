import { expect } from '@playwright/test';
import { fontsReady, test } from './site.mjs';

test.use({ viewport: { width: 320, height: 800 }, isMobile: true, hasTouch: true });

test('Stats keeps totals whole and makes room for the selected month', async ({ page }) => {
  await page.goto('/shelf/stats/');
  await fontsReady(page);

  async function checkNumbers() {
    const numbers = page.locator('.stats-summary dd, .stats-comparison-value');
    const broken = await numbers.evaluateAll(values => values.filter(value => {
      const range = document.createRange();
      range.selectNodeContents(value);
      const box = range.getBoundingClientRect();
      const container = value.parentElement.getBoundingClientRect();
      return range.getClientRects().length !== 1 || box.left < container.left || box.right > container.right;
    }).map(value => value.textContent));
    expect(broken).toEqual([]);
  }

  // Include a wide total even at the start of a new reading year.
  await page.locator('.stats-summary dd').nth(1).evaluate(el => { el.textContent = '12,250'; });
  await checkNumbers();

  const chart = page.locator('#stats-results .stats-trend-count');
  const months = chart.locator('[data-trend-column]');
  await months.nth(1).tap();
  await expect(months.nth(1).locator('.stats-trend-label')).toBeVisible();
  const edges = await chart.locator('.stats-trend-label:visible').evaluateAll(labels =>
    labels.map(el => el.getBoundingClientRect()).map(({ left, right }) => ({ left, right })));
  expect(edges.length).toBeGreaterThan(1);
  for (let i = 1; i < edges.length; i++) {
    expect(edges[i].left).toBeGreaterThan(edges[i - 1].right);
  }

  await page.locator('#stats-period select[name="year"]').selectOption('all');
  await checkNumbers();
});
