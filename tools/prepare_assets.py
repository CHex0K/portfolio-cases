# -*- coding: utf-8 -*-
"""Encode generated artwork for the website without changing its composition."""

from pathlib import Path
import shutil
from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
GENERATED = Path("C:/Users/alexz/.codex/generated_images/01a21767-a5ec-7fb1-909a-bb19eea9c58f")
ASSETS = {
    "hero": "exec-a159021b-684a-4fa4-ad59-13d0d34b7d11.png",
    "film": "exec-139b14ec-e6d6-4607-8af3-be386c52ff74.png",
    "farm": "exec-a94c6bf7-bcaf-4ea0-aafa-e483193af3ac.png",
    "paper": "exec-d6366178-adb0-4c4c-aba8-fc6ae45ae979.png",
    "forest": "exec-7a0039aa-cbab-441c-ba07-89c0c61915e0.png",
}


def main():
    output = ROOT / "public" / "images"
    output.mkdir(parents=True, exist_ok=True)
    for name, filename in ASSETS.items():
        with Image.open(GENERATED / filename) as artwork:
            artwork.save(output / f"{name}.webp", "WEBP", quality=88, method=6)
            for width in (640, 1024):
                height = round(artwork.height * width / artwork.width)
                resized = artwork.resize((width, height), Image.Resampling.LANCZOS)
                resized.save(output / f"{name}-{width}.webp", "WEBP", quality=84, method=6)
            if name in {"film", "farm", "forest"}:
                thumbnail = artwork.resize((192, 128), Image.Resampling.LANCZOS)
                thumbnail.save(output / f"{name}-thumb.webp", "WEBP", quality=82, method=6)
            alpha = artwork.getextrema()[-1] if artwork.mode == "RGBA" else None
            print(f"{name}: {artwork.size}, {artwork.mode}, alpha={alpha}")
    shutil.copyfile(ROOT / "резюме_Зеленцов_Александр_Вадимович.pdf", ROOT / "public" / "resume.pdf")


if __name__ == "__main__":
    main()
