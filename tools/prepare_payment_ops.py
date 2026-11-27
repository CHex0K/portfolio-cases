# -*- coding: utf-8 -*-
"""Export native operator captures and the generated server background for the site."""

import json
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
for view in ('routing', 'reserve', 'operations'):
    for variant in ('', '-tablet', '-mobile', '-compact'):
        source = ROOT / f'artifacts/product-payments-{view}{variant}.png'
        target = ROOT / f'public/images/payment-product-{view}{variant}.webp'
        with Image.open(source) as image:
            image.convert('RGB').save(target, 'WEBP', quality=94, method=6)
            if not variant:
                for width in (1280, 640):
                    thumb = image.convert('RGB')
                    thumb.thumbnail((width, thumb.height), Image.Resampling.LANCZOS)
                    thumb.save(target.with_name(f'payment-product-{view}-{width}.webp'), 'WEBP', quality=94, method=6)

manifest_path = ROOT / 'assets/payment-server-interior.json'
manifest = json.loads(manifest_path.read_text(encoding='utf-8'))
with Image.open(ROOT / manifest['plate']) as image:
    image.convert('RGB').save(ROOT / manifest['public'], 'WEBP', quality=92, method=6)
    manifest['size'] = list(image.size)
manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print('Prepared native screenshots and the full-bleed server plate.')
