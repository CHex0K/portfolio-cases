import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { chromium } from 'file:///C:/Users/alexz/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright/index.mjs';

// Capture the original supplier identity and price together. Never rewrite the source page.
const output = path.resolve('assets/sources/tender-price-justification/brand-visible-v2');
await fs.mkdir(output, { recursive: true });
const viewport = { width: 1440, height: 1500 };
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
try {
  const page = await browser.newPage({ viewport, deviceScaleFactor: 1 });
  const response = await page.goto('https://www.officemag.ru/catalog/goods/110086/', { waitUntil: 'commit', timeout: 30000 });
  await page.waitForFunction(() => document.body?.innerText.includes('SVETOCOPY'), undefined, { timeout: 30000 });
  await page.waitForTimeout(3500);
  await page.locator('h1').first().scrollIntoViewIfNeeded();
  await page.waitForTimeout(900);
  await page.evaluate(async () => {
    await Promise.all([...document.images].filter(img => img.getClientRects().length && img.complete).map(img => img.decode().catch(() => {})));
    scrollTo({ top: 0, behavior: 'instant' });
  });
  await page.waitForTimeout(500);
  const buyerPrompt = page.getByText('Юридическим лицам и ИП', { exact: true });
  if (await buyerPrompt.isVisible()) {
    const close = page.locator('.jqmClose:visible, .fancybox-close:visible, .popup-close:visible, .modal .close:visible').first();
    if (!await close.count()) {
      const parents = await buyerPrompt.evaluate(element => {
        const chain = [];
        for (let parent = element; parent && chain.length < 5; parent = parent.parentElement) chain.push({ tag: parent.tagName, class: parent.className, html: parent.outerHTML.slice(0, 1500) });
        return chain;
      });
      throw new Error(`Close control for buyer prompt must be inspected: ${JSON.stringify(parents)}`);
    }
    await close.click();
    await page.waitForTimeout(400);
    if (await buyerPrompt.isVisible()) throw new Error('Buyer popup is still visible: do not publish the obstructed screenshot');
  }
  const text = await page.locator('body').innerText();
  if (/Доступ запрещен|Web Page Blocked|Anti-DDoS/i.test(text)) throw new Error('Source blocked: do not use this capture');
  const digits = text.replace(/[\s,.]/g, '');
  if (!['39400', '38400', '37900'].every(price => digits.includes(price))) throw new Error('Prices changed: review observations before replacing the capture');
  const identity = await page.locator('img').evaluateAll(images => images.filter(img => /logo|офисмаг|officemag/i.test(`${img.alt} ${img.src} ${img.className}`)).map(img => ({ src: img.src, alt: img.alt, rect: img.getBoundingClientRect().toJSON() })));
  const file = path.join(output, 'officemag-header-and-price.png');
  const clip = { x: 15, y: 160, width: 1410, height: 1050 };
  await page.screenshot({ path: file, clip });
  const fragments = [
    { id: 'identity', file: 'officemag-identity.png', clip: { x: 15, y: 175, width: 400, height: 75 } },
    { id: 'product', file: 'officemag-product.png', clip: { x: 15, y: 475, width: 1410, height: 650 } },
  ];
  for (const fragment of fragments) {
    await page.screenshot({ path: path.join(output, fragment.file), clip: fragment.clip });
  }
  await fs.writeFile(path.join(output, 'officemag.txt'), text, 'utf8');
  const bytes = await fs.readFile(file);
  const record = {
    id: 'officemag', url: page.url(), capturedAt: new Date().toISOString(), timezone: 'Europe/Moscow',
    viewport, deviceScaleFactor: 1, scrollY: await page.evaluate(() => scrollY), clip, fragments,
    httpStatus: response?.status(), title: await page.title(), identity,
    file: path.relative(process.cwd(), file).replaceAll('\\', '/'), bytes: bytes.length,
    sha256: crypto.createHash('sha256').update(bytes).digest('hex'),
    preparation: 'Actual Chrome screenshot at the top of the product page, with original shop header and product price. No DOM or text changes.',
  };
  await fs.writeFile(path.join(output, 'capture.json'), JSON.stringify(record, null, 2) + '\n', 'utf8');
  console.log(JSON.stringify({ file: record.file, identity, price: '379 RUB from 10 packs', status: record.httpStatus }));
} finally { await browser.close(); }
