import { pathToFileURL } from 'node:url';
import { chromium } from 'file:///C:/Users/alexz/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright/index.mjs';

const [source, destination, width, height] = process.argv.slice(2);
if (!source || !destination) throw new Error('Supply the source SVG and destination PNG');
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: Number(width), height: Number(height) }, deviceScaleFactor: 1 });
  await page.goto(pathToFileURL(source).href, { waitUntil: 'load', timeout: 90000 });
  await page.screenshot({ path: destination });
} finally {
  await browser.close();
}
