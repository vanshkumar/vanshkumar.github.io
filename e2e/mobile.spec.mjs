import { expect } from '@playwright/test';
import { fontsReady, test } from './site.mjs';

test.use({ isMobile: true, hasTouch: true, viewport: { width: 320, height: 800 } });

test('mobile Contents opens inline and preserves the list on Back', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/posts/2025-annual-review/');
  await fontsReady(page);
  const nav = page.locator('.article-contents');
  const summary = nav.locator('summary');
  const first = nav.locator('a').first();
  const child = nav.locator('.contents-children a').first();
  await expect(summary).toBeVisible();
  await expect(first).toBeHidden();
  await expect(page.locator('.prose > .review-toc')).toBeHidden();
  await summary.tap();
  await expect(first).toBeVisible();
  await expect(child).toBeHidden();
  await nav.locator('button').first().tap();
  await expect(child).toBeVisible();
  await fits(page, '.article-contents');

  const hash = await child.getAttribute('href');
  await child.tap();
  await expect(page.locator('.prose > :target')).toHaveAttribute('id', decodeURIComponent(hash.slice(1)));
  await expect(page.locator('.prose > :target')).toBeInViewport();
  await page.goBack();
  await expect(child).toBeInViewport();
  await summary.tap();
  await expect(first).toBeHidden();
});

async function fits(page, selector) {
  await expect(page.locator(selector).first()).toBeVisible();
  const widths = await page.locator(selector).evaluateAll(nodes =>
    [document.documentElement, ...nodes].map(el => ({
      element: el.className || el.tagName,
      overflow: el.scrollWidth - el.clientWidth,
      left: Math.round(el.getBoundingClientRect().left),
      right: Math.round(el.getBoundingClientRect().right),
    })));
  const width = page.viewportSize().width;
  const outside = widths.filter(w => w.overflow > 1 || w.left < -1 || w.right > width + 1);
  expect(outside, `${selector} at ${width}px`).toEqual([]);
}

for (const width of [320, 390, 680]) {
  test(`article prose fits and shares the page margins at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    for (const [path, sample] of [
      ['/shelf/the-invention-of-nature/', 'figcaption'],
      ['/notes/is-montessori-more-effective-than-traditional-schooling/', 'li li:not(:has(a))'],
      ['/posts/virtue-should-stay-its-own-reward/', 'li p a'],
      ['/posts/how-do-we-learn-dec-2025-aliveline/logs/day-19/', 'li'],
    ]) {
      await test.step(path, async () => {
        await page.goto(path);
        await fontsReady(page);
        await expect(page.locator('.article > .prose ' + sample).first()).toBeVisible();
        await fits(page, '.article > .prose');
        const gutter = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));
        for (const selector of ['.site-header-inner', '.article-header h1', '.article > .prose', '.site-footer-inner']) {
          const box = await page.locator(selector).boundingBox();
          expect(box.x, selector).toBeCloseTo(gutter, 0);
          expect(width - box.x - box.width, selector).toBeCloseTo(gutter, 0);
        }
      });
    }
  });
}

test('a long Note title keeps words whole and leaves room for prose at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/notes/metacognition-may-be-the-most-important-skill/');
  await fontsReady(page);
  const splitWords = await page.locator('.article-header h1').evaluate(heading => {
    const text = heading.firstChild;
    const range = document.createRange();
    return [...text.textContent.matchAll(/\S+/g)].filter(match => {
      range.setStart(text, match.index);
      range.setEnd(text, match.index + match[0].length);
      return range.getClientRects().length > 1;
    }).map(match => match[0]);
  });
  expect(splitWords).toEqual([]);
  await expect(page.locator('.prose > p').first()).toBeInViewport();
});

test('adjacent footnotes have separate tap areas and return to the chosen reference', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/shelf/blindsight/');
  await fontsReady(page);
  const refs = page.locator('[data-footnote-ref]');
  const boxes = await refs.evaluateAll(links => links.slice(0, 3).map(el => el.getBoundingClientRect().toJSON()));
  for (const [i, box] of boxes.entries()) {
    expect(box.width).toBeGreaterThanOrEqual(24);
    expect(box.height).toBeGreaterThanOrEqual(24);
    if (i && box.top === boxes[i - 1].top) expect(box.left).toBeGreaterThanOrEqual(boxes[i - 1].right);
  }
  // Two passages point to note 1. The second arrow should return to the second passage.
  const repeated = page.locator('[data-footnote-ref][href="#user-content-fn-1"]');
  await repeated.nth(1).tap();
  const note = page.locator('[data-footnotes] li:target');
  await expect(note).toBeInViewport();
  await expect(note).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await note.locator('[data-footnote-backref]').nth(1).tap();
  await expect(repeated.nth(1)).toBeInViewport();
  await expect(page.locator(':target')).toHaveId(await repeated.nth(1).getAttribute('id'));
});

test('reading log dates stay beside titles except on narrow screens', async ({ page }) => {
  await page.goto('/shelf/');
  await fontsReady(page);
  const entries = page.locator('.reading-log-entry');
  await expect(entries.first()).toBeVisible();
  for (const width of [320, 375, 376, 390, 1024]) {
    await page.setViewportSize({ width, height: 800 });
    const misplaced = await entries.evaluateAll((rows, stacked) => rows.filter(row => {
      const date = row.querySelector('.reading-log-date').getBoundingClientRect();
      const book = row.querySelector('.reading-log-book').getBoundingClientRect();
      if (stacked) return book.top < date.bottom || book.width !== row.getBoundingClientRect().width;
      return book.left <= date.right || book.top >= date.bottom || book.bottom <= date.top;
    }).map(row => row.textContent.trim()), width < 376);
    expect(misplaced, `Reading log at ${width}px`).toEqual([]);
  }
});

test('a quotation between paragraphs has even spacing', async ({ page }) => {
  await page.goto('/posts/impact/');
  await fontsReady(page);
  const quote = page.locator('.prose > p + blockquote:not(.callout):has(+ p)').first();
  const [above, below] = await quote.evaluate(el => {
    const box = el.getBoundingClientRect();
    return [box.top - el.previousElementSibling.getBoundingClientRect().bottom,
      el.nextElementSibling.getBoundingClientRect().top - box.bottom];
  });
  expect(above).toBeGreaterThan(0);
  expect(below).toBeCloseTo(above, 0);
});

test('Word Garden labels and focused tooltips fit on small screens', async ({ page }) => {
  await page.goto('/');
  await fontsReady(page);
  const days = page.locator('.word-garden-plot[tabindex]');
  for (const day of [days.first(), days.last()]) {
    await day.focus();
    await expect(day.locator('.word-garden-tooltip')).toHaveCSS('opacity', '1');
  }
  await fits(page, '.word-garden-tooltip, .word-garden-month:not(:empty), .word-garden-weekdays span:not(:empty)');
});

test('ranker fits at 320px through entry, comparison and results', async ({ page }) => {
  const button = name => page.getByRole('button', { name, exact: true });
  const name = 'W'.repeat(50);
  const description = 'Z'.repeat(120);
  const heading = page.getByRole('heading', { name, exact: true });

  async function restartFits() {
    // The fixed-height button can hide a two-line label even when the page fits.
    const lines = await button('Restart').evaluate(el => {
      const range = document.createRange();
      range.selectNodeContents(el);
      return range.getClientRects().length;
    });
    expect(lines).toBe(1);
  }

  await page.goto('/terminal-desires-ranker/');
  await fits(page, '.add-desire-form, .add-button');
  const remove = button('Remove desire');
  await expect(remove.first()).toBeVisible();
  // Leave one seed so a single choice always finishes, regardless of shuffle order.
  for (let i = await remove.count(); i > 1; i--) await remove.last().press('Enter');
  await page.getByLabel('Desire name').fill(name);
  await page.getByLabel('Desire description').fill(description);
  await fits(page, '.add-desire-form, .add-button');
  await button('Add desire').click();
  await expect(heading).toBeVisible();
  await fits(page, '.card, .start-button');

  await button('Start').click();
  await expect(page.locator('.comparison-card')).toHaveCount(2);
  await expect(heading).toBeVisible();
  await fits(page, '.comparison-card, .button-group button');
  await restartFits();

  await heading.click();
  await expect(page.locator('.results-list .content').getByText(description, { exact: true })).toBeVisible();
  await expect(heading).toBeVisible();
  for (const action of ['Restart', 'Copy Results', 'Take Screenshot']) {
    await expect(button(action)).toBeVisible();
  }
  await fits(page, '.result-item .content, .results-page button');
  await restartFits();
});
