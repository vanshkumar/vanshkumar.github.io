import { once } from 'node:events';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { expect, test as base } from '@playwright/test';
import sirv from 'sirv';

export const floorPlans = ['01', '02', '03'].map(n => `/assets/apartment-planning-${n}.png`);
const fonts = [
  ['Libre Caslon Text', '400', 'normal', '@fontsource/libre-caslon-text/files/libre-caslon-text-latin-400-normal.woff2'],
  ['Libre Caslon Text', '700', 'normal', '@fontsource/libre-caslon-text/files/libre-caslon-text-latin-700-normal.woff2'],
  ['Libre Caslon Text', '400', 'italic', '@fontsource/libre-caslon-text/files/libre-caslon-text-latin-400-italic.woff2'],
  ['Inter', '100 900', 'normal', '@fontsource-variable/inter/files/inter-latin-wght-normal.woff2'],
];
const files = new Map(fonts.map(([, , , file]) =>
  ['/' + file, readFileSync(new URL(import.meta.resolve(file)))]));

export async function fontsReady(page) {
  const loaded = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].some(face => face.family.includes('Libre Caslon Text') && face.status === 'loaded');
  });
  expect(loaded, 'Libre Caslon Text loaded').toBe(true);
}

// Index the assembled files once per worker. Each test still gets a fresh origin and cache.
let serve;
export const test = base.extend({
  // Keep Chromium's HTTP cache active. Playwright request routing disables it.
  delays: async ({}, use) => use({}),
  baseURL: async ({ delays }, use) => {
    serve ??= sirv(fileURLToPath(new URL('../site', import.meta.url)), { maxAge: 600 });
    const server = createServer(async (req, res) => {
      res.setHeader('Content-Security-Policy', "default-src 'self' 'unsafe-inline' data:");
      if (files.has(req.url)) {
        await delays.fonts;
        res.writeHead(200, { 'Content-Type': 'font/woff2', 'Cache-Control': 'max-age=600' });
        return res.end(files.get(req.url));
      }
      // Only gate the images above Window Place, leaving connections for the scripts.
      if (floorPlans.includes(req.url)) await delays.images;
      serve(req, res);
    });
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    try {
      await use(`http://127.0.0.1:${server.address().port}`);
    } finally {
      server.close();
      server.closeAllConnections();
    }
  },
  // Supply the same families locally while the CSP keeps Google Fonts and analytics offline.
  page: async ({ page }, use) => {
    await page.addInitScript(faces => {
      if (location.pathname.startsWith('/terminal-desires-ranker/')) return;
      for (const [family, weight, style, file] of faces) {
        document.fonts.add(new FontFace(family, `url("/${file}")`, { weight, style, display: 'swap' }));
      }
    }, fonts);
    await use(page);
  },
});
