import { chromium } from 'file:///C:/Users/alexz/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const errors = [];
try {
  for (const [label, width, height] of [['desktop', 1280, 795], ['tablet', 768, 900], ['mobile', 390, 820], ['compact', 320, 820]]) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2 });
    page.on('pageerror', error => errors.push(error.message));
    for (const [file, hash] of [['routing', 'routing'], ['reserve', 'providers'], ['operations', 'operations']]) {
      await page.goto(`http://127.0.0.1:5173/mockups/payments/index.html#${hash}`, { waitUntil: 'domcontentloaded' });
      await page.locator('#workspace h1').waitFor();
      await page.evaluate(() => document.fonts.ready);
      await page.locator('#workspace').evaluate(element => element.scrollTop = 0);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${label}: overflow`);
      assert.ok(await page.locator('.app-footer').evaluate(element => element.getBoundingClientRect().bottom <= innerHeight + 1), `${label}: footer`);
      await page.screenshot({ path: `artifacts/product-payments-${file}${label === 'desktop' ? '' : '-' + label}.png` });
    }
    await page.close();
  }
  assert.deepEqual(errors, []);
  console.log('Captured12 native operator screens; no runtime errors or horizontal overflow.');
} finally { await browser.close(); }
