# -*- coding: utf-8 -*-
"""Prepare small local covers for the decorative short-video feed."""

import hashlib
import json
from io import BytesIO
from pathlib import Path
from urllib.parse import urljoin
from urllib.request import Request, urlopen

from PIL import Image, ImageDraw, ImageOps


ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / ".impeccable/cache/creative-trends"
USERS = ["zachking", "bellapoarch", "billieeilish", "looooooooch",
         "tiktok", "funnycerato", "camilapudim", "cuteandchubbycat",
         "khaby.lame", "jamescharles", "therock", "domelipa"]


def main():
    rows = json.loads((CACHE / "revid-all.json").read_text(
        encoding="utf-8"))["rows"]
    output = ROOT / "public/media/creative-trends/feed"
    output.mkdir(parents=True, exist_ok=True)
    records = []
    for username in USERS:
        source = next((r for r in rows if r["username"] == username), None)
        if source is None:
            print(f"No indexed record: {username}")
            continue
        source_id = str(source["id"])
        url = urljoin("https://www.revid.ai", source["thumb"])
        raw = CACHE / f"feed-{source_id}.png"
        try:
            if not raw.is_file():
                with urlopen(Request(url, headers={
                    "User-Agent": "Mozilla/5.0"}), timeout=20) as response:
                    raw.write_bytes(response.read())
            with Image.open(BytesIO(raw.read_bytes())) as image:
                if min(image.size) < 100:
                    raise ValueError("Cover is too small")
                cover = ImageOps.fit(image.convert("RGB"), (288, 480),
                                     Image.Resampling.LANCZOS)
                # Reject empty source fallbacks instead of showing broken cards.
                if len(cover.resize((32, 32)).getcolors(1024) or []) < 12:
                    raise ValueError("Source returned a placeholder")
                destination = output / f"{source_id}.webp"
                cover.save(destination, "WEBP", quality=80, method=6)
        except (OSError, ValueError) as failure:
            print(f"Cover unavailable: {username}: {failure}")
            continue
        records.append({
            "id": source_id, "author": source["nickname"],
            "username": username, "likes": source["likes"],
            "image": f"/media/creative-trends/feed/{source_id}.webp",
            "sourcePage": source["url"], "sourceImage": url,
            "bytes": destination.stat().st_size,
            "sha256": hashlib.sha256(destination.read_bytes()).hexdigest(),
        })
    if len(records) < 6:
        raise RuntimeError("Not enough real covers to fill the background")
    manifest = {"sourcePage": "https://www.revid.ai/most-viewed-tiktok-videos",
                "snapshotDate": "2026-09-15", "covers": records}
    (ROOT / "assets/trend-feed.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8")
    data = [{k: r[k] for k in ["id", "author", "username", "likes", "image"]}
            for r in records]
    (ROOT / "src/data/trend-feed.js").write_text(
        "// Local Revid covers for a decorative feed; source facts stay fixed.\n"
        "export const trendFeed = "
        + json.dumps(data, ensure_ascii=False, indent=2) + ";\n",
        encoding="utf-8")
    montage = Image.new("RGB", (720, ((len(records) + 5) // 6) * 225), "#252525")
    draw = ImageDraw.Draw(montage)
    for index, record in enumerate(records):
        with Image.open(ROOT / f"public{record['image']}") as cover:
            cover.thumbnail((110, 190))
            montage.paste(cover, ((index % 6) * 120, (index // 6) * 225))
        draw.text(((index % 6) * 120, (index // 6) * 225 + 194),
                  record["username"][:17], fill="white")
    montage.save(ROOT / ".impeccable/review/trend-feed-covers.jpg")
    print(f"Prepared {len(records)} local covers")


if __name__ == "__main__":
    main()
