# -*- coding: utf-8 -*-
"""Render public source documents and prepare lossless website evidence images."""

import hashlib
import json
from pathlib import Path
import sys

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / ".impeccable/cache/tender-price-justification"
sys.path.insert(0, str(CACHE / "pdf-packages"))
import pymupdf  # noqa: E402

SOURCES = ROOT / "assets/sources/tender-price-justification"
OUTPUT = ROOT / "public/images/tender-sources"


def record(path):
    with path.open("rb") as stream:
        digest = hashlib.file_digest(stream, "sha256").hexdigest()
    return {"file": path.relative_to(ROOT).as_posix(),
            "bytes": path.stat().st_size, "sha256": digest}


def main():
    SOURCES.mkdir(parents=True, exist_ok=True)
    OUTPUT.mkdir(parents=True, exist_ok=True)
    (OUTPUT / "thumbs").mkdir(parents=True, exist_ok=True)
    documents = []
    configurations = [
        ("iskra", "svetocopy-350", [50, 50, 850, 560]),
        ("space", "svetocopy-2026", [140, 0, 3670, 3650]),
    ]
    downloads = json.loads((CACHE / "downloads.json").read_text(encoding="utf-8"))
    for identifier, name, crop in configurations:
        pdf = CACHE / f"{name}.pdf"
        png = SOURCES / f"{identifier}.png"
        with pymupdf.open(pdf) as document:
            # Crop is specified in the original 1.5x page-render pixel space.
            clip = pymupdf.Rect(*(value / 1.5 for value in crop))
            page = document[0]
            page.get_pixmap(matrix=pymupdf.Matrix(1.5, 1.5), clip=clip).save(png)
            page_size = [page.rect.width, page.rect.height]
        source = next(item for item in downloads if item["id"] == name)
        documents.append({
            "id": identifier, "url": source["url"], "source": record(pdf),
            "capture": record(png), "page": 1, "pagePoints": page_size,
            "renderScale": 1.5, "pixelCrop": crop,
            "renderer": f"PyMuPDF {pymupdf.__version__}",
            "preparation": "Exact rendering of the public EAT attachment, with a recorded crop; no rewriting, redaction or generation.",
        })
    captures = json.loads((SOURCES / "captures.json").read_text(encoding="utf-8"))
    derivatives = []
    for source in [*captures, *documents]:
        png = ROOT / (source["file"] if "file" in source else source["capture"]["file"])
        target = OUTPUT / f'{source["id"]}.webp'
        with Image.open(png) as image:
            original_size = list(image.size)
            resized = image.width > 1800
            if resized:
                image.thumbnail((1800, 1800))
            image.save(target, "WEBP", lossless=not resized, quality=95, method=6)
            size = list(image.size)
            thumbnail = OUTPUT / "thumbs" / f'{source["id"]}.webp'
            image.thumbnail((256, 180))
            image.save(thumbnail, "WEBP", quality=92, method=6)
        derivatives.append({"id": source["id"], **record(target),
                            "dimensions": size, "captureDimensions": original_size,
                            "thumbnail": record(thumbnail),
                            "preparation": "Uniform downsampling and WebP quality 95" if resized else "Lossless format conversion only"})
    (SOURCES / "documents.json").write_text(
        json.dumps(documents, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    (SOURCES / "derivatives.json").write_text(
        json.dumps(derivatives, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print(json.dumps(derivatives, ensure_ascii=False))


if __name__ == "__main__":
    main()
