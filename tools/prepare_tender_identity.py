# -*- coding: utf-8 -*-
"""Prepare faithful supplier-name and price excerpts from actual source captures."""

import hashlib
import json
from pathlib import Path
import sys

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / '.impeccable/cache/tender-price-justification'
sys.path.insert(0, str(CACHE / 'pdf-packages'))
import pymupdf  # noqa: E402

SOURCES = ROOT / 'assets/sources/tender-price-justification/brand-visible-v2'
OUTPUT = ROOT / 'public/images/tender-sources'


def record(path):
    data = path.read_bytes()
    return {'file': path.relative_to(ROOT).as_posix(), 'bytes': len(data),
            'sha256': hashlib.sha256(data).hexdigest()}


def main():
    capture = json.loads((SOURCES / 'capture.json').read_text(encoding='utf-8'))
    records = []
    configurations = [
        ('officemag-header-and-price', 'officemag-brand-v2'),
        ('officemag-identity', 'officemag-identity-v2'),
        ('officemag-product', 'officemag-product-v2'),
    ]
    for name, target_name in configurations:
        png = SOURCES / f'{name}.png'
        target = OUTPUT / f'{target_name}.webp'
        with Image.open(png) as image:
            image.save(target, 'WEBP', lossless=True, method=6)
            dimensions = list(image.size)
        clip = capture['clip'] if name.endswith('and-price') else next(
            fragment['clip'] for fragment in capture['fragments']
            if fragment['file'] == png.name
        )
        records.append({'id': target_name, 'source': record(png),
                        'public': record(target), 'dimensions': dimensions,
                        'browserClip': clip, 'url': capture['url'],
                        'preparation': 'Lossless format conversion of the real browser capture.'})

    pdf = CACHE / 'svetocopy-2026.pdf'
    clips = [
        ('space-identity-v2', [1820, 50, 3650, 310]),
        ('space-price-v2', [280, 1950, 3670, 2720]),
    ]
    with pymupdf.open(pdf) as document:
        page = document[0]
        for name, crop in clips:
            png = SOURCES / f'{name}.png'
            page.get_pixmap(matrix=pymupdf.Matrix(1.5, 1.5),
                            clip=pymupdf.Rect(*(value / 1.5 for value in crop))).save(png)
            target = OUTPUT / f'{name}.webp'
            with Image.open(png) as image:
                if image.width > 1800:
                    image.thumbnail((1800, 1800))
                image.save(target, 'WEBP', quality=96, method=6)
                dimensions = list(image.size)
            records.append({'id': name, 'sourcePdf': record(pdf),
                            'rendering': record(png), 'public': record(target),
                            'dimensions': dimensions, 'page': 1,
                            'renderScale': 1.5, 'pixelCrop': crop,
                            'renderer': f'PyMuPDF {pymupdf.__version__}',
                            'preparation': 'Exact original PDF excerpt, proportionally downsampled only. No rewriting or image generation.'})
    (SOURCES / 'derivatives.json').write_text(
        json.dumps(records, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(json.dumps([{'id': item['id'], 'dimensions': item['dimensions']}
                      for item in records]))


if __name__ == '__main__':
    main()
