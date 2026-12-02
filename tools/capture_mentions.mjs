import fs from 'node:fs';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chromium } from 'file:///C:/Users/alexz/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright/index.mjs';

// The public prototype shares an exact copy of the portfolio's authored records.
fs.copyFileSync('src/data/brand-mentions.js', 'public/mockups/mentions/data.js');
fs.mkdirSync('artifacts/mentions', { recursive: true });
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const base = process.env.PORTFOLIO_PREVIEW_URL || 'http://127.0.0.1:5173';
const captures = [], errors = [];
const layouts = {};
try {
  for (const [profile, width, height] of [['desktop', 1180, 720], ['tablet', 768, 820], ['mobile', 390, 844]]) {
    layouts[profile] = {};
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
    page.on('pageerror', error => errors.push(error.message));
    for (const [state, hash] of [['all', '#all'], ['comments-m4', '#comments?id=m4'], ['comments-m5', '#comments?id=m5'], ['comments-m6', '#comments?id=m6']]) {
      const url = `${base}/mockups/mentions/index.html?capture=${profile}-${state}${hash}`;
      await page.goto(url);
      await page.evaluate(() => document.fonts.ready);
      const layout = await page.evaluate(() => {
        const height = Math.max(innerHeight, document.documentElement.scrollHeight);
        const rect = element => {
          const box = element.getBoundingClientRect();
          return { x: box.x, y: box.y + scrollY, width: box.width, height: box.height };
        };
        return {
          width: innerWidth, height,
          overflow: document.documentElement.scrollWidth > innerWidth,
          rows: [...document.querySelectorAll('[data-record]')].map(row => ({ id: row.dataset.record, ...rect(row) })),
          tabs: [...document.querySelectorAll('[data-view]')].map(tab => ({ view: tab.dataset.view, ...rect(tab) })),
        };
      });
      assert.equal(layout.overflow, false, `${profile}/${state}: horizontal overflow`);
      layouts[profile][state] = layout;
      const file = `artifacts/mentions/${state}-${profile}.png`;
      await page.screenshot({ path: file, fullPage: true });
      captures.push({ state, profile, url, width, height: layout.height, dpr: 2, file, sha256: crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex') });
    }
    await page.close();
  }
  assert.deepEqual(errors, []);
} finally { await browser.close(); }

const encode = String.raw`# -*- coding: utf-8 -*-
import sys,json,hashlib
from pathlib import Path
from PIL import Image
items=json.load(sys.stdin)
for item in items:
    previous=Path('public/images/mentions-'+item['state']+'-'+item['profile']+'.webp')
    target=Path('public/images/mentions-'+item['state']+'-'+item['profile']+'-lossless.webp')
    with Image.open(item['file']) as source:
        source.convert('RGB').save(previous,'WEBP',quality=95,method=6)
        source.save(target,'WEBP',lossless=True,quality=100,method=6,exact=True)
        with Image.open(target) as decoded:
            if source.convert('RGBA').tobytes()!=decoded.convert('RGBA').tobytes():
                raise ValueError('Lossless screenshot pixels differ: '+str(target))
        item['pixelWidth'],item['pixelHeight']=source.size
    item['lossyOutput']=previous.as_posix()
    item['encoding']='Lossless WebP, exact decoded source PNG pixels'
    item['output']=target.as_posix()
    item['bytes']=target.stat().st_size
    item['outputSha256']=hashlib.sha256(target.read_bytes()).hexdigest()
    target.with_suffix('.webp.json').write_text(json.dumps({'origin':'Native Chrome browser screenshot of the authored local Mentions product interface. Not AI-generated UI or a screenshot of a real social account.','source':item['file'],'url':item['url'],'viewport':[item['width'],item['height']],'dpr':2},ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps(items))`;
const encoded = spawnSync('python', ['-X', 'utf8', '-c', encode], { input: JSON.stringify(captures), encoding: 'utf8', maxBuffer: 1024 * 1024 });
if (encoded.status !== 0) throw new Error(encoded.stderr);
fs.writeFileSync('assets/mentions-workspace.json', JSON.stringify({
  source: 'Locally authored product interface, native Chrome browser captures. All posts, comments, channel names and reactions are written examples, not externally collected evidence.',
  data: 'src/data/brand-mentions.js',
  dataSha256: crypto.createHash('sha256').update(fs.readFileSync('src/data/brand-mentions.js')).digest('hex'),
  captures: JSON.parse(encoded.stdout),
}, null, 2) + '\n', 'utf8');
fs.writeFileSync('src/data/mentions-layouts.json', JSON.stringify(layouts, null, 2) + '\n', 'utf8');
console.log(JSON.stringify({ captures: captures.length, profiles: 3, errors }));
