# -*- coding: utf-8 -*-
"""Create WebP delivery copies while preserving the original decorative PNGs."""

import hashlib
import json
from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
IMAGE_DIR = ROOT / 'public' / 'images'
NAMES = [
    'video-film-ribbon',
    'video-graphite-hardware-open',
    'video-graphite-helper-left',
    'video-graphite-helper-right',
    'video-graphite-note',
    'video-graphite-tablet',
    'video-graphite-tv',
    'video-studio-ground',
]


def describe(path):
    content = path.read_bytes()
    return {
        'file': path.relative_to(ROOT).as_posix(),
        'bytes': len(content),
        'sha256': hashlib.sha256(content).hexdigest(),
    }


def main():
    images = []
    for name in NAMES:
        original = IMAGE_DIR / f'{name}.png'
        output = IMAGE_DIR / f'{name}.webp'
        with Image.open(original) as image:
            image.save(output, 'WEBP', quality=82 if name == 'video-studio-ground' else 90,
                       method=6, exact=True)
            dimensions = list(image.size)
        images.append({'original': describe(original), 'delivery': describe(output),
                       'dimensions': dimensions})
    manifest = ROOT / 'assets' / 'optimized-decorative-images.json'
    manifest.write_text(json.dumps({'images': images}, ensure_ascii=False, indent=2) + '\n',
                        encoding='utf-8')
    print(json.dumps({'originalBytes': sum(item['original']['bytes'] for item in images),
                      'deliveryBytes': sum(item['delivery']['bytes'] for item in images)}))


if __name__ == '__main__':
    main()
