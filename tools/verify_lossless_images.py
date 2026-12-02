# -*- coding: utf-8 -*-
"""Fail when a lossless delivery copy differs from its recorded source pixels."""

import hashlib
import json
from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]


def main():
    manifest = json.loads((ROOT / 'assets/lossless-image-delivery.json').read_text(
        encoding='utf-8'))
    for item in manifest['images']:
        for key in ['source', 'delivery']:
            record = item[key]
            path = ROOT / record['file']
            if hashlib.sha256(path.read_bytes()).hexdigest() != record['sha256']:
                raise AssertionError(f'Image provenance changed: {path}')
        with Image.open(ROOT / item['source']['file']) as source:
            reference = source.crop(item['crop']) if 'crop' in item else source
            with Image.open(ROOT / item['delivery']['file']) as delivery:
                assert reference.size == delivery.size, item['delivery']['file']
                assert reference.convert('RGBA').tobytes() == delivery.convert('RGBA').tobytes(), item['delivery']['file']
    print(f"Verified exact source pixels in {len(manifest['images'])} images.")


if __name__ == '__main__':
    main()
