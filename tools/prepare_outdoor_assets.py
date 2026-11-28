# -*- coding: utf-8 -*-
"""Export responsive outdoor location photographs and retain generation provenance."""

import hashlib
import json
from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]


def fingerprint(path):
    return {"file": path.relative_to(ROOT).as_posix(),
            "bytes": path.stat().st_size,
            "sha256": hashlib.sha256(path.read_bytes()).hexdigest()}


def main():
    manifest_path = ROOT / "assets/outdoor-locations.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    records = json.loads((ROOT / "assets/outdoor-image-sources.json").read_text(
        encoding="utf-8"))
    directory = ROOT / "public/images/outdoor"
    directory.mkdir(parents=True, exist_ok=True)
    assets = []
    for record in records:
        source = ROOT / record["file"]
        outputs = []
        with Image.open(source) as image:
            image = image.convert("RGB")
            for width, suffix in [(960, ""), (160, "-thumb")]:
                height = round(image.height * width / image.width)
                target = directory / f"{record['id']}{suffix}.webp"
                image.resize((width, height), Image.Resampling.LANCZOS).save(
                    target, "WEBP", quality=88 if width == 960 else 80, method=6)
                outputs.append({**fingerprint(target), "width": width,
                                "height": height})
        assets.append({**record, **fingerprint(source), "outputs": outputs})
    manifest["assets"] = assets
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2)
                             + "\n", encoding="utf-8")
    print(json.dumps({"locations": len(assets), "shippingBytes": sum(
        output["bytes"] for asset in assets for output in asset["outputs"])}, indent=2))


if __name__ == "__main__":
    main()
