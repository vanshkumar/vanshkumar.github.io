import { defineConfig } from '@playwright/test';

export default defineConfig({
  workers: 2,
  reporter: 'list',
  use: {
    browserName: 'chromium',
    channel: process.env.PLAYWRIGHT_CHANNEL,
    reducedMotion: 'no-preference',
  },
});
