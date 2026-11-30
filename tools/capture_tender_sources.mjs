import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { chromium } from 'file:///C:/Users/alexz/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright/index.mjs';

// Public pages only: no account session, CAPTCHA bypass or DOM/text replacement.
const output = path.resolve('assets/sources/tender-price-justification');
await fs.mkdir(output, { recursive: true });
const viewport = { width: 1440, height: 1000 };
const sources = [
  { id: 'tektorg', url: 'https://www.tektorg.ru/procedures', query: 'бумаги для офисной техники' },
  { id: 'b2b', url: 'https://www.b2b-center.ru/search/number/l32616592545-1/', clip: { x: 110, y: 318, width: 1220, height: 590 } },
  { id: 'officemag', url: 'https://www.officemag.ru/catalog/goods/110086/' },
];
const selectedSources = process.argv[2] ? sources.filter(source => source.id === process.argv[2]) : sources;
if (!selectedSources.length) throw new Error('Unknown capture source');
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
try {
  const results = await Promise.allSettled(selectedSources.map(async source => {
    const page = await browser.newPage({ viewport, deviceScaleFactor: 1 });
    try {
      const response = await page.goto(source.url, { waitUntil: 'commit', timeout: 25000 });
      if (source.query) {
        await page.locator('input[name="name"]').waitFor({ timeout: 25000 });
        await page.locator('input[name="name"]').fill(source.query);
        await page.getByRole('button', { name: 'Найти', exact: true }).last().click({ noWaitAfter: true });
        await page.waitForTimeout(6000);
      } else {
        await page.waitForFunction(() => document.body?.innerText.includes('Бумага') || document.body?.innerText.includes('Поставка бумаги'), undefined, { timeout: 25000 });
        await page.waitForTimeout(3500);
      }
      if (source.id === 'officemag') {
        await page.locator('h1').first().evaluate(heading => scrollTo({ top: scrollY + heading.getBoundingClientRect().top - 170, behavior: 'instant' }));
        await page.waitForTimeout(500);
      }
      const text = await page.locator('body').innerText();
      if (/Доступ запрещен|Web Page Blocked|Anti-DDoS/i.test(text)) throw new Error('Source is blocked; do not publish an error screen');
      const digits = text.replace(/[\s,.]/g, '');
      const expectedPrices = source.id === 'tektorg' ? ['51893425'] : source.id === 'b2b' ? ['12516700'] : ['39400', '38400', '37900'];
      if (!expectedPrices.every(price => digits.includes(price))) throw new Error('Observed prices changed; review the data and source captures together before replacing evidence');
      const file = path.join(output, `${source.id}.png`);
      await page.screenshot({ path: file, ...(source.clip ? { clip: source.clip } : {}) });
      await fs.writeFile(path.join(output, `${source.id}.txt`), text, 'utf8');
      const bytes = await fs.readFile(file);
      return {
        id: source.id, url: page.url(), requestedUrl: source.url, title: await page.title(),
        capturedAt: new Date().toISOString(), timezone: 'Europe/Moscow', viewport,
        deviceScaleFactor: 1, scrollY: await page.evaluate(() => scrollY),
        clip: source.clip ?? null, query: source.query ?? null,
        httpStatus: response?.status(), file: path.relative(process.cwd(), file).replaceAll('\\', '/'),
        bytes: bytes.length, sha256: crypto.createHash('sha256').update(bytes).digest('hex'),
        preparation: 'Real Chrome screenshot. Normal search or scroll only; page content unchanged.',
      };
    } finally { await page.close(); }
  }));
  const captures = results.filter(result => result.status === 'fulfilled').map(result => result.value);
  const previous = await fs.readFile(path.join(output, 'captures.json'), 'utf8').then(JSON.parse).catch(error => {
    if (error.code === 'ENOENT') return [];
    throw error;
  });
  const combined = [...previous.filter(record => !captures.some(capture => capture.id === record.id)), ...captures];
  await fs.writeFile(path.join(output, 'captures.json'), JSON.stringify(combined, null, 2) + '\n', 'utf8');
  for (const [index, result] of results.entries()) if (result.status === 'rejected') console.error(selectedSources[index].id, result.reason.message);
  console.log(JSON.stringify(captures.map(({ id, url, bytes }) => ({ id, url, bytes }))));
  if (captures.length !== selectedSources.length) process.exitCode = 1;
} finally { await browser.close(); }
