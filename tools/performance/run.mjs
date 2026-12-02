import { mkdir, readFile } from 'node:fs/promises';
import { resolve, dirname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, preview } from 'vite';
import { chromium } from 'playwright';
import { collectVisibleAssets } from './visible-assets.mjs';
import { writeReport } from './report.mjs';
import { imageInfo } from './image-info.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const config = JSON.parse(await readFile(resolve(root, 'tools/performance/budgets.json'), 'utf8'));
const args = process.argv.slice(2);
function option(name, fallback) {
  const inline = args.find(argument => argument.startsWith(name + '='));
  if (inline) return inline.slice(name.length + 1);
  const index = args.indexOf(name);
  if (index < 0) return fallback;
  if (!args[index + 1] || args[index + 1].startsWith('--')) throw new Error(`Missing value: ${name}`);
  return args[index + 1];
}
const profiles = {
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
  mobile: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
};
const selectedProfiles = option('--profiles', 'desktop,mobile').split(',');
const network = Number(option('--network-mbps', config.networkMbps));
if (!Number.isFinite(network) || network <= 0) throw new Error('--network-mbps must be positive');
config.networkMbps = network;
for (const name of selectedProfiles) if (!profiles[name]) throw new Error(`Unknown profile: ${name}`);
const filter = option('--case', '').split(',').filter(Boolean);
const repeats = Number(option('--repeats', '1'));
if (!Number.isInteger(repeats) || repeats < 1 || repeats > 10) throw new Error('--repeats must be an integer between 1 and 10');
const output = resolve(root, option('--report-dir', 'artifacts/performance/latest'));
await mkdir(output, { recursive: true });
let server, browser;
async function bounded(promise, timeout) {
  let timer;
  try {
    return await Promise.race([promise, new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(`Image decode timeout after ${timeout} ms`)), timeout); })]);
  } finally { clearTimeout(timer); }
}
try {
  let base = option('--url', '');
  if (!base) {
    await build({ root, logLevel: 'warn' });
    server = await preview({ root, logLevel: 'error', preview: { host: '127.0.0.1', port: 0 } });
    base = server.resolvedUrls.local[0];
  }
  if (!/^https?:\/\//.test(base)) throw new Error('--url must be an HTTP(S) address');
  base = base.replace(/\/?$/, '/');
  try { browser = await chromium.launch({ headless: true, ...(process.env.PLAYWRIGHT_CHANNEL ? { channel: process.env.PLAYWRIGHT_CHANNEL } : {}) }); }
  catch (error) {
    if (process.env.PLAYWRIGHT_CHANNEL) throw error;
    try { browser = await chromium.launch({ headless: true, channel: 'chrome' }); }
    catch { throw new Error('Cannot launch Chromium. Run npx playwright install chromium, or set PLAYWRIGHT_CHANNEL=chrome for installed Chrome.', { cause: error }); }
  }
  const discovery = await browser.newPage({ reducedMotion: 'reduce' });
  await discovery.goto(base, { waitUntil: 'domcontentloaded' });
  await discovery.waitForSelector('[data-project-id]');
  let cases = await discovery.locator('[data-project-id]').evaluateAll(elements => {
    const imageSelectors = [];
    function inspectRules(rules) {
      for (const rule of rules) {
        if (rule.selectorText && rule.style && [...rule.style.cssText.matchAll(/url\(["']?([^"')]+)["']?\)/g)].some(match => !match[1].startsWith('data:'))) {
          imageSelectors.push(rule.selectorText.replace(/::[\w-]+(?:\([^)]*\))?/g, ''));
        }
        if (rule.cssRules) inspectRules(rule.cssRules);
      }
    }
    for (const sheet of document.styleSheets) inspectRules(sheet.cssRules);
    return elements.map(element => ({ id: element.id, caseId: element.dataset.projectId,
      title: element.querySelector('h2,h3')?.textContent.trim() || element.id,
      hasImages: Boolean(element.querySelector('img, svg image')) || imageSelectors.some(selector => element.matches(selector) || element.querySelector(selector)),
    }));
  });
  await discovery.close();
  if (filter.length) {
    const unknown = filter.filter(id => !cases.some(item => item.id === id || item.caseId === id));
    if (unknown.length) throw new Error(`Unknown cases: ${unknown.join(', ')}`);
    cases = cases.filter(item => filter.includes(item.id) || filter.includes(item.caseId));
  }
  cases = Array.from({ length: repeats }, (_, index) => cases.map(item => ({ ...item, run: index + 1 }))).flat();
  const report = { createdAt: new Date().toISOString(), base, runtime: { node: process.version, browser: browser.version(), platform: process.platform }, conditions: { ...config, repeats, cache: 'empty isolated context, then retained-page revisit', externalPlayers: 'blocked with CDP; not measured', timing: 'first viewport, full vertical case scan, warm revisit; active gallery tab only' }, results: [] };
  for (const profile of selectedProfiles) {
    for (const item of cases) {
      if (!item.hasImages) {
        report.results.push({ ...item, profile, readyMs: null, allImagesReadyMs: null, warmReadyMs: null, imageBytes: 0, assets: [], failures: [], warnings: [], skipped: 'No images in this text-only case' });
        continue;
      }
      const context = await browser.newContext({ ...profiles[profile], reducedMotion: 'reduce' });
      // Isolate site-image timing from the cross-origin video service.
      const page = await context.newPage();
      const session = await context.newCDPSession(page);
      await session.send('Network.enable');
      // Playwright routing disables the HTTP cache. CDP blocking preserves a real warm revisit.
      await session.send('Network.setBlockedURLs', { urls: ['*://drive.google.com/*'] });
      const failures = [], warnings = [];
      page.on('pageerror', error => failures.push(error.message));
      page.on('response', response => { if (response.url().startsWith(base) && response.status() >= 400) failures.push(`HTTP ${response.status()}: ${response.url()}`); });
      const selector = `[data-project-id="${item.caseId}"]`;
      let assets = [], readyMs = config.timeoutMs, allImagesReadyMs = null, warmReadyMs = null, unexpectedInitializedCases = [], failureDetails = null, start;
      async function inspectViewport() {
        const broken = await bounded(page.evaluate(collectVisibleAssets, { selector, decode: true }), config.timeoutMs);
        if (broken.length) failures.push(...broken.map(url => `Image decode failed: ${url}`));
        const visible = await page.evaluate(collectVisibleAssets, selector);
        await page.waitForFunction(urls => urls.every(url => performance.getEntriesByName(url).some(entry => entry.responseEnd > 0)), visible.map(asset => asset.url), { timeout: config.timeoutMs });
        await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
        return visible;
      }
      try {
        await page.goto(base, { waitUntil: 'domcontentloaded', timeout: 45000 });
        await page.waitForFunction(() => document.querySelector('.hero-person-image')?.complete && document.querySelector('[data-nav-case]'));
        // The benchmark starts from a ready shell; throttle the measured transition only.
        await session.send('Network.emulateNetworkConditions', { offline: false, latency: config.latencyMs, downloadThroughput: config.networkMbps * 1000000 / 8, uploadThroughput: 125000 });
        await session.send('Emulation.setCPUThrottlingRate', { rate: config.cpuSlowdown });
        start = await page.evaluate(() => performance.now());
        await page.locator(`[data-nav-case="${item.caseId}"]`).evaluate(link => link.click());
        await page.waitForFunction(selector => document.querySelector(selector)?.dataset.caseReady === 'true', selector);
        // This scene deliberately hides its surfaces until its main photograph loads.
        await page.waitForFunction(selector => {
          const root = document.querySelector(selector);
          return root.dataset.grounded !== 'true' || root.dataset.groundedReady !== 'false';
        }, selector, { timeout: config.timeoutMs });
        await page.waitForTimeout(100);
        // Resolve responsive currentSrc after decode; the img fallback may never be requested.
        assets = await inspectViewport();
        readyMs = Math.round(await page.evaluate(() => performance.now()) - start);
        unexpectedInitializedCases = await page.evaluate(selector => [...document.querySelectorAll('[data-case-ready="true"]')].filter(element => {
          if (element.matches(selector) || !element.querySelector('img')) return false;
          const rect = element.getBoundingClientRect();
          return rect.bottom < -innerHeight * 2 || rect.top > innerHeight * 3;
        }).map(element => element.id), selector);
        if (unexpectedInitializedCases.length) failures.push(`Загружены далёкие кейсы: ${unexpectedInitializedCases.join(', ')}`);
        const geometry = await page.locator(selector).evaluate(element => ({ top: element.getBoundingClientRect().top + scrollY, height: element.offsetHeight, screen: innerHeight }));
        const collected = new Map(assets.map(asset => [asset.url, asset]));
        for (let offset = geometry.screen * .8; offset < geometry.height - geometry.screen * .2; offset += geometry.screen * .8) {
          await page.evaluate(({ top, offset }) => scrollTo({ top: top + offset, behavior: 'instant' }), { top: geometry.top, offset });
          await page.waitForTimeout(100);
          for (const asset of await inspectViewport()) collected.set(asset.url, asset);
        }
        assets = [...collected.values()];
        if (!assets.length) failures.push('No image measurements collected for an illustrated case');
        allImagesReadyMs = Math.round(await page.evaluate(() => performance.now()) - start);
        await page.evaluate(() => { history.replaceState(null, '', '#home'); scrollTo({ top: 0, behavior: 'instant' }); });
        await page.waitForTimeout(100);
        const warmStart = await page.evaluate(() => performance.now());
        await page.locator(`[data-nav-case="${item.caseId}"]`).evaluate(link => link.click());
        await page.waitForTimeout(100);
        await inspectViewport();
        warmReadyMs = Math.round(await page.evaluate(() => performance.now()) - warmStart);
      } catch (error) {
        failures.push((start === undefined ? 'Setup failed before image timing: ' : '') + error.message.split('\n')[0]);
        if (start === undefined) readyMs = null;
        else {
          readyMs = Math.round(await page.evaluate(() => performance.now()) - start);
          assets = await page.evaluate(collectVisibleAssets, selector);
        }
        failureDetails = await page.evaluate(selector => {
          const root = document.querySelector(selector);
          const ancestors = [];
          for (let element = root; element; element = element.parentElement) {
            const style = getComputedStyle(element);
            ancestors.push({ id: element.id, tag: element.tagName, display: style.display,
              visibility: style.visibility, opacity: style.opacity, overflowX: style.overflowX,
              overflowY: style.overflowY, rect: element.getBoundingClientRect().toJSON() });
          }
          return { hash: location.hash, scrollY, rootRect: root?.getBoundingClientRect().toJSON(),
            ancestors,
            images: [...(root?.querySelectorAll('img') || [])].map(image => ({ source: image.currentSrc || image.src,
              complete: image.complete, naturalWidth: image.naturalWidth, rect: image.getBoundingClientRect().toJSON() })) };
        }, selector);
      }
      const entries = await page.evaluate(() => performance.getEntriesByType('resource').map(entry => ({ url: entry.name, bytes: entry.encodedBodySize, start: entry.startTime, duration: entry.duration, end: entry.responseEnd })));
      assets = assets.map(asset => {
        const timing = entries.find(entry => entry.url === asset.url);
        return { ...asset, bytes: timing?.bytes || 0, durationMs: Math.round(timing?.duration || 0), discoveredAfterMs: Math.round((timing?.start || start) - start), finishedAfterMs: Math.round((timing?.end || start) - start) };
      });
      for (const asset of assets) {
        const pathname = decodeURIComponent(new URL(asset.url).pathname);
        const prefix = new URL(base).pathname;
        const file = resolve(root, 'public', pathname.slice(prefix.length));
        if (!file.startsWith(resolve(root, 'public') + sep)) continue;
        try {
          const info = await imageInfo(file);
          asset.sourceWidth = info.width;
          asset.sourceHeight = info.height;
          asset.fileBytes = info.bytes;
        } catch (error) { if (error.code !== 'ENOENT') throw error; }
      }
      const imageBytes = assets.reduce((sum, asset) => sum + asset.bytes, 0);
      const budget = { ...config, ...(config.cases[item.id] || {}) };
      if (readyMs > budget.maxReadyMs) failures.push(`Готовность ${(readyMs / 1000).toFixed(2)} с, лимит ${budget.maxReadyMs / 1000} с`);
      if (imageBytes > budget.maxVisibleImageBytes) failures.push(`Изображения ${(imageBytes / 1000000).toFixed(2)} МБ, лимит ${budget.maxVisibleImageBytes / 1000000} МБ`);
      if (readyMs > budget.warnReadyMs) warnings.push('Долгая загрузка');
      for (const asset of assets) if (asset.bytes > budget.warnImageBytes) warnings.push(`Тяжёлый файл: ${new URL(asset.url).pathname}`);
      report.results.push({ ...item, profile, readyMs, allImagesReadyMs, warmReadyMs, unexpectedInitializedCases, failureDetails, imageBytes, assets, failures, warnings });
      console.log(`${profile.padEnd(7)} ${item.id.padEnd(27)} cold ${readyMs === null ? 'setup failed' : (readyMs / 1000).toFixed(2) + 's'} warm ${warmReadyMs === null ? '-' : (warmReadyMs / 1000).toFixed(2) + 's'} ${(imageBytes / 1000000).toFixed(2)}MB ${failures.length ? 'FAIL' : 'OK'}`);
      await context.close();
      // Preserve completed measurements even if a later browser process fails.
      await writeReport(output, report);
    }
  }
  await writeReport(output, report);
  const failed = report.results.filter(item => item.failures.length);
  console.log(`Report: ${resolve(output, 'report.html')}\nMeasured: ${report.results.length}; failed: ${failed.length}`);
  if (failed.length && args.includes('--strict')) process.exitCode = 1;
} finally {
  await browser?.close();
  await server?.close();
}
