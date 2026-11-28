# -*- coding: utf-8 -*-
"""Import source facts and count formats in Revid's public TikTok index."""

import hashlib
import json
import re
import sys
from collections import Counter
from pathlib import Path
from urllib.request import Request, urlopen


ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / ".impeccable/cache/creative-trends"
PAGE = "https://www.revid.ai/most-viewed-tiktok-videos"
API = "https://www.revid.ai/api/most-viewed-tiktok-videos?all=1"
SELECTED = {
    "zachking": "6768504823336815877",
    "bellapoarch": "6862153058223197445",
    "billieeilish": "6894081763379924229",
}
FORMATS = {"Storytelling": "Сюжет", "Lip Sync": "Липсинк"}


def main():
    if "--refresh" in sys.argv:
        CACHE.mkdir(parents=True, exist_ok=True)
        headers = {"User-Agent": "Mozilla/5.0"}
        with urlopen(Request(PAGE, headers=headers), timeout=30) as response:
            html = response.read().decode("utf-8")
        match = re.search(r'<script id="__NEXT_DATA__"[^>]*>(.*?)</script>', html)
        if not match:
            raise ValueError("Revid page no longer exposes its source snapshot")
        (CACHE / "revid-next-data.json").write_text(
            match.group(1), encoding="utf-8")
        with urlopen(Request(API, headers=headers), timeout=30) as response:
            (CACHE / "revid-all.json").write_bytes(response.read())
    raw = (CACHE / "revid-all.json").read_bytes()
    data = json.loads(raw.decode("utf-8"))
    page = json.loads((CACHE / "revid-next-data.json").read_text(
        encoding="utf-8"))
    props = page["props"]["pageProps"]
    rows = data["rows"]
    by_id = {str(row["id"]): row for row in rows}
    if len(rows) != len(by_id) or len(rows) != data["total"]:
        raise ValueError("Revid index is incomplete or contains duplicate IDs")
    if len(rows) != props["totalRows"] or not all(r["postedAt"] for r in rows):
        raise ValueError("Revid page and index disagree")
    counts = Counter(row["contentType"] for row in rows)
    years = sorted({int(row["postedAt"][:4]) for row in rows})
    records = []
    for key, source_id in SELECTED.items():
        row = by_id[source_id]
        records.append({
            "key": key, "id": source_id, "author": row["nickname"],
            "username": row["username"], "sourceUrl": row["url"],
            "views": row["plays"], "likes": row["likes"],
            "shares": row["shares"], "comments": row["comments"],
            "postedAt": row["postedAt"], "sourceDuration": row["seconds"],
            "format": row["contentType"],
            "formatLabel": FORMATS[row["contentType"]],
            "frequency": {"found": counts[row["contentType"]], "total": len(rows)},
            "years": [{"year": year, "label": str(year),
                       "total": sum(int(r["postedAt"][:4]) == year for r in rows),
                       "found": sum(int(r["postedAt"][:4]) == year
                                    and r["contentType"] == row["contentType"]
                                    for r in rows)} for year in years],
        })
    index = {
        "sourcePage": PAGE, "sourceApi": API,
        "sourceSnapshot": props["generatedAt"],
        "sourceSha256": hashlib.sha256(raw).hexdigest(),
        "records": [{"id": str(r["id"]), "type": r["contentType"],
                     "postedAt": r["postedAt"]} for r in rows],
    }
    (ROOT / "assets/revid-100m-format-index.json").write_text(
        json.dumps(index, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    snapshot = {"sourcePage": PAGE, "snapshotDate": props["generatedAt"][:10],
                "total": len(rows), "records": records}
    (ROOT / "src/data/creative-trends-revid.js").write_text(
        "// Public Revid snapshot; refresh with tools/import_revid_trends.py.\n"
        "export const revidSnapshot = "
        + json.dumps(snapshot, ensure_ascii=False, indent=2) + ";\n",
        encoding="utf-8",
    )
    print(json.dumps(snapshot, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
