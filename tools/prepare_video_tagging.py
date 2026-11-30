# -*- coding: utf-8 -*-
"""Prepare the five-scene video and capture evidence from public stock footage."""

from concurrent.futures import ThreadPoolExecutor
import hashlib
import json
from pathlib import Path
import subprocess


ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / ".impeccable/cache/video-tagging"
OUTPUT = ROOT / "public/media/video-tagging"
RECORDS = [
    ("sport", "8459963", "female-athlete-warming-up-on-a-running-track", "Mikhail Nilov"),
    ("travel", "27546197", "a-group-of-people-walking-down-a-city-street", "Sururi Ballıdağ"),
    ("food", "1341925", "food-preparation", "BuildWith Angga"),
    ("music", "7571454", "person-playing-piano", "Mikhail Nilov"),
    ("technology", "5665074", "person-walking-outdoors-while-using-her-cellphone", "Taryn Elliott"),
]
DOWNLOADS = {
    "sport": "https://videos.pexels.com/video-files/8459963/8459963-hd_1920_1080_25fps.mp4",
    "travel": "https://videos.pexels.com/video-files/27546197/12164290_3840_2160_30fps.mp4",
    "food": "https://videos.pexels.com/video-files/1341925/1341925-hd_1920_1080_30fps.mp4",
    "music": "https://videos.pexels.com/video-files/7571454/7571454-hd_1920_1080_25fps.mp4",
    "technology": "https://videos.pexels.com/video-files/5665074/5665074-hd_1920_1080_25fps.mp4",
}


def run(*arguments):
    return subprocess.run(
        arguments, check=True, capture_output=True, text=True, encoding="utf-8"
    ).stdout


def file_record(path):
    data = path.read_bytes()
    return {
        "file": path.relative_to(ROOT).as_posix(),
        "bytes": len(data),
        "sha256": hashlib.sha256(data).hexdigest(),
    }


def prepare(record):
    key, video_id, slug, author = record
    source = CACHE / f"{key}-source.mp4"
    if not source.is_file():
        raise FileNotFoundError(f"Download the public Pexels source first: {source}")
    probe = json.loads(run("ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(source)))
    if float(probe["format"]["duration"]) < 6:
        raise ValueError(f"Source is shorter than the six-second excerpt: {source}")
    clip = CACHE / f"{key}-prepared.mp4"
    run(
        "ffmpeg", "-y", "-v", "error", "-i", str(source), "-t", "6",
        "-vf", "scale=960:540:force_original_aspect_ratio=increase,crop=960:540,setsar=1,fps=25",
        "-an", "-c:v", "libx264", "-crf", "23", "-preset", "fast",
        "-pix_fmt", "yuv420p", "-map_metadata", "-1", str(clip),
    )
    frames = []
    for index, time in enumerate((1.0, 4.0), 1):
        frame = OUTPUT / f"{key}-{index}.webp"
        run(
            "ffmpeg", "-y", "-v", "error", "-ss", str(time), "-i", str(clip),
            "-frames:v", "1", "-vf", "scale=640:360", "-c:v", "libwebp",
            "-quality", "86", str(frame),
        )
        frames.append({**file_record(frame), "clipTime": time})
    return {
        "key": key,
        "sourcePage": f"https://www.pexels.com/video/{slug}-{video_id}/",
        "author": author,
        "license": "https://www.pexels.com/license/",
        "publicDownloadUrl": DOWNLOADS[key],
        "retrievedOn": "2026-11-29",
        "downloadMethod": "yt-dlp using the official public download redirect to videos.pexels.com; no account session",
        "source": file_record(source),
        "sourceDuration": float(probe["format"]["duration"]),
        "sourceExcerpt": [0, 6],
        "preparedClip": file_record(clip),
        "frames": frames,
    }


def main():
    OUTPUT.mkdir(parents=True, exist_ok=True)
    with ThreadPoolExecutor(max_workers=3) as pool:
        records = list(pool.map(prepare, RECORDS))
    concat_file = CACHE / "clips.txt"
    concat_file.write_text("\n".join(f"file '{key}-prepared.mp4'" for key, *_ in RECORDS) + "\n", encoding="utf-8")
    montage = OUTPUT / "five-scenes.mp4"
    run("ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(concat_file), "-c", "copy", "-movflags", "+faststart", "-map_metadata", "-1", str(montage))
    info = json.loads(run("ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(montage)))
    video = next(stream for stream in info["streams"] if stream["codec_type"] == "video")
    duration = float(info["format"]["duration"])
    if abs(duration - 30) > 0.05:
        raise ValueError(f"Unexpected montage duration: {duration}")
    manifest = {
        "caseId": "case-33",
        "title": "Автоматическое тегирование видеоконтента для Rutube",
        "media": {**file_record(montage), "duration": duration, "width": video["width"], "height": video["height"], "hasAudio": False},
        "mediaDerivation": "Five six-second public stock excerpts in the recorded order, normalized to 960x540 at 25 fps and joined without transitions. Silent editorial montage assembled for this local interface; not source footage or inference from the original project.",
        "dataProvenance": "Five authored categories and paths, ten manually inspected visual evidence cues. All intervals come from the prepared edit. No production taxonomy, running classifier, probabilities, quality scores or measured business results are claimed. Original source case attribution and qualified scenario remain in its dialog.",
        "sources": records,
    }
    manifest_path = ROOT / "assets/video-tagging-stock-v1.json"
    retained = json.loads(manifest_path.read_text(encoding="utf-8")) if manifest_path.is_file() else {}
    retained.update(manifest)
    manifest_path.write_text(json.dumps(retained, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"media": manifest["media"], "frames": 10}, ensure_ascii=False))


if __name__ == "__main__":
    main()
