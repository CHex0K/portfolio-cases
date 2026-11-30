# -*- coding: utf-8 -*-
"""Prepare camera-only excerpts without changing the supplied detection overlays."""

from concurrent.futures import ThreadPoolExecutor
import hashlib
import json
from pathlib import Path
import subprocess

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / ".impeccable/cache/unauthorized-trade"
OUTPUT = ROOT / "public/media/unauthorized-trade"
CROP = {"x": 620, "y": 90, "width": 934, "height": 702}
RECORDINGS = [
    {
        "id": "embankment", "file": "CARDS_demo_01.mp4",
        "driveId": "1PR6TCY0kiab82wXvxbbNeZv_b69RvO2k",
        "range": [14.0, 41.35], "frames": [0.25, 5.25, 16.25, 25.25],
    },
    {
        "id": "square", "file": "CARDS_demo_02.mp4",
        "driveId": "1IrT858IODA77qciGvAwUqWeiW-asuKY4",
        "range": [22.5, 41.0], "frames": [0.5, 1.5, 2.5, 4.0],
    },
]


def run(*args):
    return subprocess.run(
        args, check=True, capture_output=True, text=True, encoding="utf-8"
    ).stdout


def file_record(path):
    with path.open("rb") as stream:
        digest = hashlib.file_digest(stream, "sha256").hexdigest()
    return {
        "file": path.relative_to(ROOT).as_posix(),
        "bytes": path.stat().st_size,
        "sha256": digest,
    }


def rectangle_crop(image):
    """Locate the existing pure-red rectangle solely to prepare a detail still."""
    pixels = image.load()
    points = {
        (x, y) for y in range(image.height) for x in range(image.width)
        if pixels[x, y][0] > 175
        and pixels[x, y][1] < 80 and pixels[x, y][2] < 100
        and pixels[x, y][0] > pixels[x, y][1] * 3
    }
    groups = []
    while points:
        component = [points.pop()]
        cursor = 0
        while cursor < len(component):
            x, y = component[cursor]
            cursor += 1
            for point in ((x-1, y), (x+1, y), (x, y-1), (x, y+1)):
                if point in points:
                    points.remove(point)
                    component.append(point)
        if len(component) > 30:
            groups.append(component)
    if not groups:
        raise ValueError("No original red rectangle found in evidence frame")
    component = max(groups, key=len)
    xs, ys = zip(*component)
    box = [min(xs), min(ys), max(xs)+1, max(ys)+1]
    width, height = box[2]-box[0], box[3]-box[1]
    if width < 12 or height < 12:
        raise ValueError(f"Invalid source rectangle: {box}")
    # Keep surrounding pixels, preserving the source rectangle and its context.
    extent = max(width, height) * 1.9
    cx, cy = (box[0]+box[2])/2, (box[1]+box[3])/2
    region = [max(0, int(cx-extent/2)), max(0, int(cy-extent/2)),
              min(image.width, int(cx+extent/2)),
              min(image.height, int(cy+extent/2))]
    return box, region


def prepare(record):
    source = CACHE / record["file"]
    target = OUTPUT / f'{record["id"]}.mp4'
    start, end = record["range"]
    if not target.exists():
        run("ffmpeg", "-v", "error", "-ss", str(start), "-i", str(source),
            "-t", str(end-start), "-map", "0:v:0", "-map", "0:a:0?",
            "-vf", "crop=934:702:620:90,setsar=1,fps=30",
            "-c:v", "libx264", "-crf", "19", "-preset", "medium",
            "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart",
            str(target))
    probe = json.loads(run("ffprobe", "-v", "error", "-show_entries",
                          "format=duration:stream=codec_type,codec_name,width,height",
                          "-of", "json", str(target)))
    frames = []
    for index, time in enumerate(record["frames"]):
        name = f'{record["id"]}-{index+1:02d}'
        temporary = CACHE / f"{name}.png"
        run("ffmpeg", "-y", "-v", "error", "-ss", str(time), "-i",
            str(target), "-frames:v", "1", str(temporary))
        with Image.open(temporary) as image:
            image = image.convert("RGB")
            frame = OUTPUT / f"{name}.webp"
            image.save(frame, "WEBP", quality=91)
            entry = {**file_record(frame), "time": time,
                     "sourceRecordingTime": start+time}
            if index == 0:
                box, region = rectangle_crop(image)
                detail = OUTPUT / f'{record["id"]}-detail.webp'
                image.crop(region).resize((360, 360), Image.Resampling.LANCZOS).save(
                    detail, "WEBP", quality=92
                )
                entry["detail"] = {**file_record(detail),
                                   "originalRectangle": box, "crop": region}
            frames.append(entry)
    return {
        "id": record["id"],
        "source": {**file_record(source), "driveId": record["driveId"],
                   "url": f'https://drive.google.com/file/d/{record["driveId"]}/view'},
        "sourceRecordingRange": record["range"], "sourceCrop": CROP,
        "video": {**file_record(target), "probe": probe}, "frames": frames,
    }


def main():
    OUTPUT.mkdir(parents=True, exist_ok=True)
    with ThreadPoolExecutor(max_workers=2) as pool:
        recordings = list(pool.map(prepare, RECORDINGS))
    manifest = {
        "case": "case-20", "slug": "unauthorized-trade", "revision": 1,
        "provenance": "Two user-supplied recordings of their algorithm. Drive metadata and authenticated raw fetch were used; no sharing changes.",
        "preparation": "Camera pane cropped from the screen recording. Editor/restart intervals removed with a single continuous excerpt per file. Original frame order, burned-in red rectangles and audio preserved. No new detections, confidence scores or accuracy claims.",
        "originals": "Complete unmodified source recordings remain in the ignored task cache and on the user's Drive. Only camera excerpts are public assets.",
        "detailStills": "Source pixels surrounding the existing red rectangle, not generated evidence. The rectangle locator is a preparation helper, not the original CV model.",
        "playback": {"autoplay": False, "initialVolume": 0.05,
                     "pauseOffscreen": True, "pauseWhenHidden": True},
        "recordings": recordings,
    }
    path = ROOT / "assets/unauthorized-trade.json"
    if path.exists():
        old = json.loads(path.read_text(encoding="utf-8"))
        for key in ("background", "backgroundHistory", "presentation"):
            if key in old:
                manifest[key] = old[key]
        manifest["revision"] = old.get("revision", manifest["revision"])
    path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2)+"\n",
                    encoding="utf-8")
    print(json.dumps([{r["id"]: r["video"]["probe"]} for r in recordings],
                     ensure_ascii=False))


if __name__ == "__main__":
    main()
