# -*- coding: utf-8 -*-
"""Build smaller delivery images and verify exact decoded source pixels."""

import hashlib
import json
from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]


def describe(path):
    data = path.read_bytes()
    return {'file': path.relative_to(ROOT).as_posix(), 'bytes': len(data),
            'sha256': hashlib.sha256(data).hexdigest()}


def save_exact(image, destination):
    image.save(destination, 'WEBP', lossless=True, quality=100, method=6, exact=True)
    with Image.open(destination) as decoded:
        if image.convert('RGBA').tobytes() != decoded.convert('RGBA').tobytes():
            raise ValueError(f'Lossless pixel verification failed: {destination}')


def main():
    images = []
    workspace_path = ROOT / 'assets/mentions-workspace.json'
    workspace = json.loads(workspace_path.read_text(encoding='utf-8'))
    for capture in workspace['captures']:
        original = ROOT / capture['file']
        if describe(original)['sha256'] != capture['sha256']:
            raise ValueError(f'Screenshot provenance mismatch: {original}')
        previous = ROOT / capture.get('lossyOutput', capture['output'])
        destination = ROOT / 'public/images' / f"mentions-{capture['state']}-{capture['profile']}-lossless.webp"
        with Image.open(original) as source:
            save_exact(source, destination)
            dimensions = list(source.size)
        if destination.stat().st_size >= previous.stat().st_size:
            raise ValueError(f'Lossless delivery is not smaller: {destination}')
        provenance = json.loads(previous.with_suffix('.webp.json').read_text(encoding='utf-8'))
        provenance.update(encoding='Lossless WebP, exact decoded PNG source pixels',
                          dimensions=dimensions, sourceSha256=capture['sha256'])
        destination.with_suffix('.webp.json').write_text(
            json.dumps(provenance, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
        images.append({'source': describe(original), 'previousDelivery': describe(previous),
                       'delivery': describe(destination), 'dimensions': dimensions,
                       'decodedPixelsEqual': True})
        capture.update(lossyOutput=previous.relative_to(ROOT).as_posix(),
                       output=destination.relative_to(ROOT).as_posix(),
                       bytes=destination.stat().st_size,
                       outputSha256=describe(destination)['sha256'],
                       encoding='Lossless WebP, exact decoded source PNG pixels')

    atlas = ROOT / 'public/images/wildlife-samples.webp'
    with Image.open(atlas) as source:
        width, height = source.size
        for name, column, row in [('deer', 0, 0), ('fox', 1, 0),
                                  ('empty', 0, 1), ('boar', 1, 1)]:
            bounds = (column * width // 2, row * height // 2,
                      (column + 1) * width // 2, (row + 1) * height // 2)
            tile = source.crop(bounds)
            destination = ROOT / 'public/images' / f'wildlife-frame-{name}.webp'
            save_exact(tile, destination)
            if destination.stat().st_size >= atlas.stat().st_size:
                raise ValueError(f'Single-frame delivery is not smaller: {destination}')
            images.append({'source': describe(atlas), 'delivery': describe(destination),
                           'crop': bounds, 'dimensions': list(tile.size),
                           'decodedPixelsEqual': True,
                           'note': 'Exact tile pixels, no resize or lossy re-encoding; other tiles are fetched on selection'})
    manifest = {'method': 'Lossless WebP, every RGBA pixel compared after decoding',
                'images': images}
    (ROOT / 'assets/lossless-image-delivery.json').write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    workspace_path.write_text(json.dumps(workspace, ensure_ascii=False, indent=2) + '\n',
                              encoding='utf-8')
    print(json.dumps({'images': len(images),
                      'mentionsBefore': sum(item['previousDelivery']['bytes'] for item in images if 'previousDelivery' in item),
                      'mentionsAfter': sum(item['delivery']['bytes'] for item in images if 'previousDelivery' in item),
                      'wildlifeFirstFrame': images[-4]['delivery']['bytes'],
                      'wildlifeAtlas': atlas.stat().st_size}))


if __name__ == '__main__':
    main()
