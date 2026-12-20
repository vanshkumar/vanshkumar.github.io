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
  const headings = page.locator('.prose > :is(h2, h3, h4, h5)[id]');
  const hashes = await headings.evaluateAll(nodes => nodes.map(h => '#' + encodeURIComponent(h.id)));
  const items = page.locator(links);
  await expect(items).toHaveCount(hashes.length);
  expect(await items.evaluateAll(nodes => nodes.map(a => a.hash))).toEqual(hashes);

  for (const i of [0, 1]) {
    await items.nth(i).click();
    await aligned(page, hashes[i]);
  }
  await page.locator(outline + ' button').last().click();
  await items.last().click();
  await aligned(page, hashes.at(-1));
  await page.setViewportSize({ width: 1280, height: 420 });
  await aligned(page, hashes.at(-1));
  expect(await page.locator(outline).evaluate(nav => nav.scrollTop)).toBeGreaterThan(0);
});

test('third-level links fold independently and follow the active section', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/posts/2025-annual-review/');
  await fontsReady(page);
  const nav = page.locator(outline);
  // Derive fragments from the article so editing a heading doesn't break the test.
  const [parentHash, childHash, siblingHash] = await page.locator('.prose > :is(h2, h3, h4, h5)[id]').evaluateAll(headings => {
    const child = headings.findIndex(h => h.tagName === 'H4');
    const sibling = headings.slice(child + 1).find(h => h.tagName === 'H3');
    return [headings[child - 1], headings[child], sibling].map(h => '#' + encodeURIComponent(h.id));
  });
  const parent = nav.locator(`a[href="${parentHash}"]`);
  const sibling = nav.locator(`a[href="${siblingHash}"]`);
  const child = nav.locator(`a[href="${childHash}"]`);
  const toggle = nav.getByRole('button').first();
  await expect(parent).toBeVisible();
  await expect(sibling).toBeVisible();
  await expect(child).toBeHidden();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.press('Enter');
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(child).toBeVisible();
  await expect(nav.locator('button').last()).toHaveAttribute('aria-expanded', 'false');
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await page.keyboard.press('Tab');
  await expect(parent).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(child).toBeFocused();
  await child.click();
  await aligned(page, childHash);
  await toggle.press('Space');
  await expect(child).toBeHidden();
  await expect(parent).toHaveAttribute('aria-current', 'location');
  expect(new URL(page.url()).hash).toBe(childHash);

  await page.reload();
  await fontsReady(page);
  await aligned(page, childHash);
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await child.focus();
  await sibling.evaluate(link => document.getElementById(decodeURIComponent(link.hash.slice(1))).scrollIntoView());
  await expect(child).toBeHidden();
  await expect(toggle).toBeFocused();
  await expect(sibling).toHaveAttribute('aria-current', 'location');
  await sibling.click();
  await highlighted(page, siblingHash);
  await expect(child).toBeHidden();
  await parent.click();
  await aligned(page, parentHash);
  await expect(child).toBeVisible();
});

test('H5 links fold under H4 and stay visible when their group reopens', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 420 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  // Exercise a long nested group without depending on the in-progress review's headings.
  await page.route('**/posts/2025-annual-review/', async route => {
    const response = await route.fetch();
    const questions = Array.from({ length: 12 }, (_, i) => `<h5 id="question-${i}">Question ${i}</h5>`).join('');
    await route.fulfill({ response, body: (await response.text()).replace('</h4>', '</h4>' + questions) });
  });
  await page.goto('/posts/2025-annual-review/');
  await fontsReady(page);
  const nav = page.locator(outline);
  const outer = nav.locator('button').first();
  const inner = nav.locator('.contents-children button').first();
  const hash = '#question-11';
  const last = nav.locator(`a[href="${hash}"]`);
  await expect(inner).toBeHidden();
  await outer.click();
  await expect(last).toBeHidden();
  await inner.click();
  await last.click();
  await aligned(page, hash);
  await page.reload();
  await fontsReady(page);
  await aligned(page, hash);
  await inner.click();
  await expect(last).toBeHidden();
  await expect(nav.locator('.contents-children .contents-row a').first()).toHaveAttribute('aria-current', 'location');
  await inner.click();
  await aligned(page, hash);
});

test('Contents switches between a collapsed inline list and the sticky margin', async ({ page }) => {
  await page.setViewportSize({ width: 1279, height: 800 });
  await page.goto('/posts/apartment-planning/');
  const nav = page.locator(outline);
  const summary = nav.locator('summary');
  const first = nav.locator('a').first();
  await expect(summary).toBeVisible();
  await expect(first).toBeHidden();
  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(summary).toBeHidden();
  await expect(first).toBeVisible();
  await expect(nav).toHaveCSS('position', 'sticky');
  await page.setViewportSize({ width: 1279, height: 800 });
  await expect(summary).toBeVisible();
  await expect(first).toBeHidden();
  await summary.press('Enter');
  await expect(first).toBeVisible();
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
