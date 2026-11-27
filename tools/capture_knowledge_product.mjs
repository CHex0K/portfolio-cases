import { chromium } from 'file:///C:/Users/alexz/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright/index.mjs';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';

// Browser plugin unavailable; use the installed Chrome without new dependencies.
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const records = [];
try {
  for (const profile of [
    { name: 'desktop', width: 1280, height: 760, suffix: '' },
    { name: 'mobile', width: 390, height: 880, suffix: '-mobile' },
  ]) {
    const page = await browser.newPage({ viewport: profile, deviceScaleFactor: 2, reducedMotion: 'reduce' });
    for (const view of ['library', 'document', 'search']) {
      await page.goto(`http://127.0.0.1:5173/mockups/knowledge/index.html#${view}`, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      const info = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth > innerWidth,
        footer: document.querySelector('.product-footer')?.getBoundingClientRect().bottom,
        title: document.title,
      }));
      assert.equal(info.overflow, false, `${profile.name}/${view}: horizontal overflow`);
      await page.screenshot({ path: `artifacts/product-knowledge-${view}${profile.suffix}.png`, fullPage: profile.name === 'mobile' });
      records.push({ view, ...profile, ...info });
    }
    await page.close();
  }
  await fs.writeFile('.impeccable/review/knowledge-desk-product-captures.json', `${JSON.stringify({ records }, null, 2)}\n`, 'utf8');
  console.log(`Captured ${records.length} native product screens.`);
} finally {
  await browser.close();
}
