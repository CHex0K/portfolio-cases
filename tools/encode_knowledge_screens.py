# -*- coding: utf-8 -*-
"""Encode actual product browser captures for the portfolio gallery."""

import json
from pathlib import Path
from xml.sax.saxutils import escape

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]


def main():
    for view in ('library', 'document', 'search'):
        for mobile in (False, True):
            suffix = '-mobile' if mobile else ''
            original = ROOT / f'artifacts/product-knowledge-{view}{suffix}.png'
            with Image.open(original) as image:
                targets = [(f'knowledge-product-{view}{suffix}.webp', image.width)]
                if not mobile:
                    targets.extend((f'knowledge-product-{view}-{width}.webp', width) for width in (1440, 640))
                for filename, width in targets:
                    destination = ROOT / 'public/images' / filename
                    rendered = image if width == image.width else image.resize(
                        (width, round(image.height * width / image.width)), Image.Resampling.LANCZOS
                    )
                    origin = {
                        'method': 'Actual local Chrome screenshot of authored HTML/CSS/JS product; no generated UI pixels.',
                        'source': str(original.relative_to(ROOT)).replace('\\', '/'),
                        'view': view, 'mobile': mobile,
                        'content': '14 supplied PDF reports; real covers and selected page renders. Original PDFs are not published.',
                        'dimensions': rendered.size,
                    }
                    description = json.dumps(origin, ensure_ascii=False)
                    xmp = f'<x:xmpmeta xmlns:x="adobe:ns:meta/"><origin>{escape(description)}</origin></x:xmpmeta>'
                    rendered.save(destination, 'WEBP', quality=93, method=6, xmp=xmp.encode('utf-8'))
                    destination.with_suffix('.webp.json').write_text(description + '\n', encoding='utf-8')
    print('Encoded 12 gallery WebPs from 6 real browser captures.')


if __name__ == '__main__':
    main()
