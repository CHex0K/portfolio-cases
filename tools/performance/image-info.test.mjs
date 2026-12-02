import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { imageInfo } from './image-info.mjs';

const manifest = JSON.parse(await readFile(new URL('../../assets/lossless-image-delivery.json', import.meta.url), 'utf8'));
for (const item of manifest.images) {
  test(`Reads actual encoded dimensions: ${item.delivery.file}`, async () => {
    const info = await imageInfo(item.delivery.file);
    assert.deepEqual([info.width, info.height], item.dimensions);
    assert.equal(info.bytes, item.delivery.bytes);
  });
}
test('Reads extended WebP and original PNG headers', async () => {
  const webp = await imageInfo('public/images/video-film-ribbon.webp');
  assert.deepEqual([webp.width, webp.height], [1717, 916]);
  const png = await imageInfo('artifacts/mentions/all-desktop.png');
  assert.deepEqual([png.width, png.height], [2360, 1474]);
});
