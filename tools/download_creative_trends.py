# -*- coding: utf-8 -*-
"""Download four public references with yt-dlp, retaining safe provenance only."""

import json
import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
PYTHON = Path(
    "C:/Users/alexz/Documents/Codex/2026-10-31/new-chat/work/"
    "instagram-download-env/Scripts/python.exe"
)
SOURCES = [
    ("juice", "serving-juice-in-a-glass-with-some-oranges-on-a-10428"),
    ("coffee", "a-barista-preparing-coffee-with-milk-and-ice-796"),
    ("cream", "taking-moisturising-cream-from-a-jar-45160"),
    ("packaging", "hands-selecting-and-packaging-handmade-soaps-2812"),
]


def download(item):
    key, slug = item
    url = f"https://mixkit.co/free-stock-video/{slug}/"
    destination = ROOT / ".impeccable/cache/creative-trends" / f"{key}.mp4"
    destination.parent.mkdir(parents=True, exist_ok=True)
    result = subprocess.run(
        [str(PYTHON), "-X", "utf8", "-m", "yt_dlp", "--no-warnings",
         "--no-progress", "--print-json", "--no-simulate", "--no-playlist",
         "-o", str(destination), url],
        check=True, capture_output=True, text=True, encoding="utf-8",
    )
    # Never retain cookies or request headers from yt-dlp's internal metadata.
    records = [json.loads(line) for line in result.stdout.splitlines()
               if line.startswith("{")]
    if len(records) != 1 or not destination.is_file():
        raise RuntimeError(f"Missing downloaded media: {key}")
    info = records[0]
    return {
        "key": key, "sourcePage": url, "title": info.get("title"),
        "description": info.get("description"),
        "sourceMedia": info["url"].split("#", 1)[0],
        "duration": info.get("duration"),
        "downloaded": destination.relative_to(ROOT).as_posix(),
        "license": "https://mixkit.co/license/#videoFree",
    }


def main():
    if not PYTHON.is_file():
        raise FileNotFoundError(f"yt-dlp environment unavailable: {PYTHON}")
    with ThreadPoolExecutor(max_workers=4) as pool:
        records = list(pool.map(download, SOURCES))
    path = ROOT / "assets/creative-trends.json"
    manifest = json.loads(path.read_text(encoding="utf-8"))
    manifest["media"] = records
    path.write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(json.dumps(records, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
