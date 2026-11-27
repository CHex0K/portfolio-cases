# -*- coding: utf-8 -*-
"""Render supplied PDF covers/pages; publish images and curated source metadata only."""

import hashlib
import json
from pathlib import Path
from xml.sax.saxutils import escape

import pymupdf
from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'кейсы през'
OUTPUT = ROOT / 'public/mockups/knowledge/documents'


def render_page(pdf, page_index, destination, max_size, origin):
    page = pdf[page_index]
    scale = min(max_size[0] / page.rect.width, max_size[1] / page.rect.height)
    pixmap = page.get_pixmap(matrix=pymupdf.Matrix(scale, scale), alpha=False)
    image = Image.frombytes('RGB', (pixmap.width, pixmap.height), pixmap.samples)
    description = json.dumps(origin, ensure_ascii=False)
    xmp = f'<x:xmpmeta xmlns:x="adobe:ns:meta/"><origin>{escape(description)}</origin></x:xmpmeta>'
    image.save(destination, 'WEBP', quality=93, method=6, xmp=xmp.encode('utf-8'))
    destination.with_suffix('.webp.json').write_text(description + '\n', encoding='utf-8')
    return image.size


def main():
    OUTPUT.mkdir(parents=True, exist_ok=True)
    records = []
    manifest = []
    configuration = json.loads((ROOT / 'assets/knowledge-documents.json').read_text(encoding='utf-8'))
    for entry in configuration:
        matches = [path for path in SOURCE.glob('*.pdf') if path.name.startswith(entry['match'])]
        if len(matches) != 1:
            raise ValueError(f"Expected one source for {entry['id']}; found {len(matches)}")
        source = matches[0]
        digest = hashlib.sha256(source.read_bytes()).hexdigest()
        with pymupdf.open(source) as pdf:
            page_number = entry['pageNumber']
            if not 1 <= page_number <= len(pdf):
                raise ValueError(f'Invalid selected page in {source.name}')
            assets = {}
            for kind, page_index, max_size in [
                ('cover', 0, (480, 480)),
                ('slide', page_number - 1, (2000, 2000)),
                ('thumb', page_number - 1, (480, 480)),
            ]:
                filename = f"{entry['id']}-{kind}.webp"
                origin = {
                    'method': 'Actual PDF page rendered with PyMuPDF; no generated pixels or reconstructed charts.',
                    'source': source.name, 'sourceSha256': digest, 'pdfPage': page_index + 1,
                    'publisher': entry['publisher'], 'asset': filename,
                }
                dimensions = render_page(pdf, page_index, OUTPUT / filename, max_size, origin)
                assets[kind] = f'/mockups/knowledge/documents/{filename}'
                manifest.append({**origin, 'dimensions': dimensions})
            records.append({
                key: value for key, value in entry.items() if key != 'match'
            } | {
                'filename': source.name, 'format': 'PDF', 'year': '2026',
                'page': f'стр. {page_number}', 'pageCount': len(pdf),
                'access': entry.get('access', 'employee'), **assets,
                'sourceText': ' '.join(pdf[page_number - 1].get_text().split()),
            })
    (ROOT / 'src/data/knowledge-documents.json').write_text(
        json.dumps(records, ensure_ascii=False, indent=2) + '\n', encoding='utf-8'
    )
    (ROOT / 'assets/knowledge-document-provenance.json').write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + '\n', encoding='utf-8'
    )
    print(f'Rendered {len(records)} source documents as {len(manifest)} WebP images. No PDFs copied.')


if __name__ == '__main__':
    main()
