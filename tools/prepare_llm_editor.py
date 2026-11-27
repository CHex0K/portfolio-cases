# -*- coding: utf-8 -*-
"""Encode the editor console plates without modifying their artwork."""

import hashlib
import json
from datetime import datetime, timezone
from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / "assets/llm-editor.json"


def main():
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    destination = ROOT / "public/images"
    destination.mkdir(parents=True, exist_ok=True)
    for asset in manifest["assets"]:
        plate = ROOT / asset["plate"]
        asset["sha256"] = hashlib.sha256(plate.read_bytes()).hexdigest()
        with Image.open(plate) as source:
            image = source.convert("RGB")
            widths = [image.width, 1200 if asset["key"] == "desktop" else 640]
            outputs = []
            for width in widths:
                suffix = "" if width == image.width else f"-{width}"
                filename = f"llm-editor-{asset['key']}{suffix}.webp"
                size = (width, round(image.height * width / image.width))
                encoded = (
                    image if width == image.width
                    else image.resize(size, Image.Resampling.LANCZOS)
                )
                path = destination / filename
                encoded.save(path, "WEBP", quality=94, method=6)
                sidecar = path.with_suffix(path.suffix + ".json")
                metadata = (
                    json.loads(sidecar.read_text(encoding="utf-8"))
                    if sidecar.exists() else {}
                )
                if metadata.get("prompt") != asset["prompt"]:
                    metadata = {
                        "prompt": asset["prompt"],
                        "createdAt": datetime.now(timezone.utc).isoformat(),
                    }
                sidecar.write_text(
                    json.dumps(metadata, ensure_ascii=False, indent=2) + "\n",
                    encoding="utf-8",
                )
                outputs.append({
                    "file": f"public/images/{filename}",
                    "promptSidecar": f"public/images/{filename}.json",
                    "width": size[0], "height": size[1],
                    "bytes": path.stat().st_size,
                    "sha256": hashlib.sha256(path.read_bytes()).hexdigest(),
                })
            asset["outputs"] = outputs
    MANIFEST.write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print("Prepared four llm-editor WebPs and prompt sidecars.")


if __name__ == "__main__":
    main()
