# -*- coding: utf-8 -*-
"""Prepare generated illustrative review attachments as small local WebP assets."""

import json
import shutil
from pathlib import Path
from xml.sax.saxutils import escape

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
records = json.loads((ROOT / 'assets/feedback-rain-photos.json').read_text(encoding='utf-8'))['photos']
for record in records:
    plate = ROOT / record['plate']
    plate.parent.mkdir(parents=True, exist_ok=True)
    if not plate.exists():
        shutil.copyfile(record['source'], plate)
    with Image.open(plate) as image:
        image = image.convert('RGB')
        image.thumbnail((384, 384), Image.Resampling.LANCZOS)
        metadata = json.dumps(record, ensure_ascii=False)
        xmp = '<x:xmpmeta xmlns:x="adobe:ns:meta/"><origin>' + escape(metadata) + '</origin></x:xmpmeta>'
        target = ROOT / record['file']
        image.save(target, 'WEBP', quality=86, method=6, xmp=xmp.encode('utf-8'))
        target.with_suffix('.webp.json').write_text(metadata + '\n', encoding='utf-8')
        print(f"{record['id']}: {image.size}, {target.stat().st_size} bytes")

