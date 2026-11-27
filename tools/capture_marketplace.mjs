import fs from 'node:fs';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chromium } from 'file:///C:/Users/alexz/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright/index.mjs';

// Native browser captures are evidence of the authored UI, not generated UI text.
const base = 'http://127.0.0.1:5173/mockups/marketplace/index.html';
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const captures = [], errors = [];
try {
  for (const [profile, width, height] of [['desktop', 1080, 686], ['tablet', 768, 900], ['mobile', 390, 844], ['compact', 320, 900]]) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
    page.on('pageerror', (error) => errors.push(error.message));
    for (const view of ['product', 'market', 'content']) {
      const url = `${base}#${view}`;
      await page.goto(url, { waitUntil: 'networkidle' });
      await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((img) => img.decode())); });
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${profile}/${view}: horizontal overflow`);
      const suffix = profile === 'desktop' ? '' : `-${profile}`;
      const file = `artifacts/marketplace-${view}${suffix}.png`;
      await page.screenshot({ path: file, fullPage: true });
      const origin = `Native Playwright/Chrome browser capture of locally authored Polka UI, route ${url}, viewport ${width}x${height}, DPR2, profile ${profile}. Full page, bundled Manrope and generated product photography; not a corporate screenshot.`;
      fs.writeFileSync(file + '.json', JSON.stringify({ prompt: origin, createdAt: new Date().toISOString() }, null, 2) + '\n', 'utf8');
      captures.push({ view, profile, viewport: { width, height }, dpr: 2, url, file, origin, sha256: crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex') });
    }
    await page.close();
  }
  assert.deepEqual(errors, []);
} finally { await browser.close(); }

const code = `# -*- coding: utf-8 -*-
import sys,json,hashlib
from pathlib import Path
from PIL import Image
items=json.load(sys.stdin)
for item in items:
 with Image.open(item['file']) as source:
  widths=[source.width,1280] if item['profile']=='desktop' else [source.width]
  item['pixelWidth'],item['pixelHeight']=source.size
  item['outputs']=[]
  for width in widths:
   suffix='' if item['profile']=='desktop' else '-'+item['profile']
   extra='-1280' if width!=source.width else ''
   dest=Path('public/images/marketplace-screen-'+item['view']+suffix+extra+'.webp')
   size=(width,round(source.height*width/source.width))
   source.convert('RGB').resize(size,Image.Resampling.LANCZOS).save(dest,'WEBP',quality=96,method=6)
   dest.with_suffix('.webp.json').write_text(json.dumps({'prompt':item['origin']},ensure_ascii=False,indent=2)+'\\n',encoding='utf-8')
   item['outputs'].append({'file':dest.as_posix(),'width':size[0],'height':size[1],'bytes':dest.stat().st_size,'sha256':hashlib.sha256(dest.read_bytes()).hexdigest()})
print(json.dumps(items))`;
const encoded = spawnSync('python', ['-X', 'utf8', '-c', code], { input: JSON.stringify(captures), encoding: 'utf8', maxBuffer: 1024 * 1024 });
if (encoded.status !== 0) throw new Error(encoded.stderr);
const manifest = JSON.parse(fs.readFileSync('assets/marketplace-workbench.json', 'utf8'));
manifest.captures = JSON.parse(encoded.stdout);
fs.writeFileSync('assets/marketplace-workbench.json', JSON.stringify(manifest, null, 2) + '\n', 'utf8');
console.log(JSON.stringify({ captures: captures.length, errors, profiles: 4 }));
