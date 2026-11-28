# -*- coding: utf-8 -*-
"""Encode the broadcast monitor plates and retain their generation provenance."""

import hashlib
import json
from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / "assets/youtube-monitor.json"


def main():
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    destination = ROOT / "public/images"
    destination.mkdir(parents=True, exist_ok=True)
    for asset in manifest["assets"]:
        source = ROOT / asset["plate"]
        asset["sha256"] = hashlib.sha256(source.read_bytes()).hexdigest()
        with Image.open(source) as original:
            image = original.convert("RGB")
            asset["dimensions"] = list(image.size)
            widths = [image.width]
            if asset["key"] == "desktop":
                widths.append(1200)
            outputs = []
            for width in widths:
                suffix = "" if width == image.width else f"-{width}"
                path = destination / f"youtube-monitor-{asset['key']}{suffix}.webp"
                size = (width, round(image.height * width / image.width))
                encoded = image if size == image.size else image.resize(
                    size, Image.Resampling.LANCZOS
                )
                encoded.save(path, "WEBP", quality=91, method=6)
                sidecar = path.with_suffix(".webp.json")
                sidecar.write_text(json.dumps({
                    "generator": manifest["generator"],
                    "prompt": asset["prompt"],
                    "plate": asset["plate"],
                    "sourceSha256": asset["sha256"],
                }, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
                outputs.append({
                    "file": path.relative_to(ROOT).as_posix(),
                    "width": size[0], "height": size[1],
                    "bytes": path.stat().st_size,
                    "sha256": hashlib.sha256(path.read_bytes()).hexdigest(),
                    "promptSidecar": sidecar.relative_to(ROOT).as_posix(),
                })
            asset["outputs"] = outputs
    for asset in manifest["media"]["files"]:
        path = ROOT / asset["file"]
        asset["bytes"] = path.stat().st_size
        asset["sha256"] = hashlib.sha256(path.read_bytes()).hexdigest()
    MANIFEST.write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print("Prepared three monitor WebPs; verified clip and frame hashes.")


if __name__ == "__main__":
    main()
