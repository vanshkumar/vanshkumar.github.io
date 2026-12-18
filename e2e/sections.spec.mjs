import { expect } from '@playwright/test';
import { floorPlans, fontsReady, test } from './site.mjs';

const outline = '.article-contents';
const links = outline + ' a';

async function highlighted(page, hash) {
  expect(new URL(page.url()).hash).toBe(hash);
  const active = page.locator(links + '[aria-current]');
  await expect(active).toHaveCount(1);
  await expect(active).toHaveAttribute('aria-current', 'location');
  await expect(active).toHaveAttribute('href', hash);
  // Allow one CSS pixel for integer scrollTop vs fractional line boxes.
  await expect(active).toBeInViewport();
  await expect.poll(() => active.evaluate(link => {
    const box = link.getBoundingClientRect();
    const nav = link.closest('nav').getBoundingClientRect();
    return Math.max(nav.top - box.top, box.bottom - nav.bottom);
  })).toBeLessThanOrEqual(1);
}

async function aligned(page, hash) {
  await expect(page.locator(outline)).toBeVisible();
  await expect.poll(() => page.locator(':target').evaluate(heading => {
    const top = parseFloat(getComputedStyle(document.querySelector('.article-contents')).top);
    return Math.abs(heading.getBoundingClientRect().top - top);
  })).toBeLessThanOrEqual(16);
  await highlighted(page, hash);
}

test('Window Place stays aligned through late floor plans, webfonts and a warm reload', async ({ page, delays }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const hash = '#180-window-place';
  const images = Promise.withResolvers();
  const fonts = Promise.withResolvers();
  delays.images = images.promise;
  delays.fonts = fonts.promise;
  try {
    await page.goto('/posts/apartment-planning/' + hash, { waitUntil: 'domcontentloaded' });
    await expect(page.locator(outline)).toBeVisible();
    await page.waitForFunction(() => window.scrollY > 0 && document.fonts.status === 'loading');
    const plans = page.locator(floorPlans.map(src => `img[src="${src}"]`).join(', '));
    await expect(plans).toHaveCount(floorPlans.length);
    expect(await plans.evaluateAll(nodes => nodes.every(img => !img.complete))).toBe(true);
    images.resolve();
    await plans.evaluateAll(nodes => Promise.all(nodes.map(img => img.decode())));
    expect(await page.evaluate(() => document.fonts.status)).toBe('loading');
  } finally {
    images.resolve();
    fonts.resolve();
  }

  for (const warm of [false, true]) {
    if (warm) await page.reload();
    await page.waitForLoadState('load');
    await fontsReady(page);
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'smooth');
    await aligned(page, hash);

    // Confirm that both response types actually came from cache on reload.
    const cached = await page.evaluate(() => {
      const resources = performance.getEntriesByType('resource');
      return ['apartment-planning-01.png', 'libre-caslon-text-latin-400-normal.woff2'].map(file => {
        const entry = resources.find(e => e.name.endsWith(file) && e.decodedBodySize > 0);
        return entry && entry.transferSize === 0;
      });
    });
    expect(cached).toEqual([warm, warm]);
  }
});

test('Annual Review follows adjacent headings and keeps the current link visible on resize', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/posts/2025-annual-review/');
  await fontsReady(page);
  const headings = page.locator('.prose > :is(h2, h3)[id]');
  const hashes = await headings.evaluateAll(nodes => nodes.map(h => '#' + encodeURIComponent(h.id)));
  const items = page.locator(links);
  await expect(items).toHaveCount(hashes.length);
  expect(await items.evaluateAll(nodes => nodes.map(a => a.hash))).toEqual(hashes);

  for (const i of [0, 1, hashes.length - 1]) {
    await items.nth(i).click();
    await aligned(page, hashes[i]);
  }
  await page.setViewportSize({ width: 1280, height: 420 });
  await aligned(page, hashes.at(-1));
  expect(await page.locator(outline).evaluate(nav => nav.scrollTop)).toBeGreaterThan(0);
});

test('Kuhn highlights both end fragments at the same scroll position', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1440 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/shelf/the-structure-of-scientific-revolutions/');
  await fontsReady(page);
  const items = page.locator(links);
  const bottom = () => page.evaluate(() => document.documentElement.scrollHeight - innerHeight - scrollY);
  let previous;
  for (const item of [items.nth(-2), items.last()]) {
    const hash = await item.getAttribute('href');
    await item.click();
    await expect.poll(bottom).toBeLessThanOrEqual(1);
    await expect(page.locator(':target')).toBeInViewport();
    await highlighted(page, hash);
    const y = await page.evaluate(() => scrollY);
    if (previous !== undefined) expect(y).toBe(previous);
    previous = y;
  }
});
