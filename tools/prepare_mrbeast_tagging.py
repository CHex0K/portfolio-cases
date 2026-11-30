# -*- coding: utf-8 -*-
"""Capture real MrBeast evidence frames and preserve the complete media provenance."""

from concurrent.futures import ThreadPoolExecutor
import hashlib
import json
from pathlib import Path
import shutil
import subprocess


ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / ".impeccable/cache/video-tagging"
OUTPUT = ROOT / "public/media/video-tagging/mrbeast"
SOURCE = CACHE / "mrbeast-source.mp4"
VIDEO = ROOT / "public/media/video-tagging/mrbeast-laser-maze.mp4"
REPORTS = ROOT / "assets/reports/video-tagging-mrbeast"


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


def capture(cue):
    frame = OUTPUT / (cue["id"] + ".webp")
    run(
        "ffmpeg", "-y", "-v", "error", "-ss", str(cue["frameTime"]),
        "-i", str(VIDEO), "-frames:v", "1", "-vf", "scale=640:360",
        "-c:v", "libwebp", "-quality", "88", str(frame),
    )
    return {
        **file_record(frame),
        "sourceTime": cue["frameTime"],
        "interval": [cue["start"], cue["end"]],
        "category": cue["category"],
        "classes": cue["classes"],
    }


def main():
    OUTPUT.mkdir(parents=True, exist_ok=True)
    REPORTS.mkdir(parents=True, exist_ok=True)
    configuration = json.loads(
        (CACHE / "mrbeast-evidence.json").read_text(encoding="utf-8")
    )
    if not VIDEO.is_file():
        run(
            "ffmpeg", "-y", "-v", "error", "-i", str(SOURCE),
            "-vf", "scale=960:540,setsar=1,fps=25", "-c:v", "libx264",
            "-preset", "veryfast", "-crf", "27", "-pix_fmt", "yuv420p",
            "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart",
            "-map_metadata", "-1", str(VIDEO),
        )
    probe = json.loads(run(
        "ffprobe", "-v", "error", "-show_streams", "-show_format",
        "-of", "json", str(VIDEO),
    ))
    if not any(stream["codec_type"] == "audio" for stream in probe["streams"]):
        raise ValueError("The complete MrBeast video must retain its audio")
    if abs(float(probe["format"]["duration"]) - configuration["taggingVideo"]["duration"]) > .1:
        raise ValueError("UI and media durations do not match")
    with ThreadPoolExecutor(max_workers=4) as pool:
        frames = list(pool.map(capture, configuration["taggingCues"]))
    for extension in ("md", "json"):
        name = "QjvpjXdgugA." + extension
        shutil.copyfile(CACHE / "mrbeast-analysis" / name, REPORTS / name)
    analysis = json.loads(
        (REPORTS / "QjvpjXdgugA.json").read_text(encoding="utf-8")
    )
    manifest_path = ROOT / "assets/video-tagging.json"
    previous = json.loads(manifest_path.read_text(encoding="utf-8"))
    history = previous.get("history", [{
        "revision": 1,
        "manifest": "assets/video-tagging-stock-v1.json",
        "status": "Retired stock montage and generated photographic background; all original files retained.",
    }])
    if previous.get("revision") == 2:
        snapshot = ROOT / "assets/video-tagging-mrbeast-v2.json"
        if not snapshot.exists():
            shutil.copyfile(manifest_path, snapshot)
        if not any(item["revision"] == 2 for item in history):
            history.append({
                "revision": 2,
                "manifest": "assets/video-tagging-mrbeast-v2.json",
                "status": "Previous five-leaf hierarchy and single-primary-class annotation.",
            })
    unclassified_count = sum(
        segment["category"] is None
        for segment in configuration["taggingSegments"]
    )
    manifest = {
        "caseId": "case-33",
        "revision": 3,
        "sourceUrl": configuration["taggingVideo"]["sourceUrl"],
        "overallVideoClass": configuration["taggingVideo"]["overallClass"],
        "source": file_record(SOURCE),
        "download": "yt-dlp, anonymous public YouTube request, formats 398+251-25. No cookies or account session.",
        "media": {
            **file_record(VIDEO),
            "duration": float(probe["format"]["duration"]),
            "width": 960, "height": 540, "fps": 25, "hasAudio": True,
        },
        "mediaDerivation": "Complete source, no scene rearrangement or excerpts. H.264 CRF 27 at 960x540/25 fps, original audio converted to AAC 96 kbps, faststart. Source retained in the task cache.",
        "taxonomy": configuration["taggingCategories"],
        "classes": configuration["taggingClasses"],
        "segments": configuration["taggingSegments"],
        "frames": frames,
        "dataProvenance": (
            "Manually authored assignments on the actual full MrBeast footage: "
            f"{len(configuration['taggingCues'])} classified intervals, "
            f"{unclassified_count} unassigned gaps and "
            f"{len(configuration['taggingClasses'])} leaf classes in five families. "
            "Each classified interval can carry multiple classes from multiple "
            "families. Labels describe the contents of the whole interval, not "
            "necessarily every frame. No live classifier, production taxonomy "
            "or accuracy claim. Original source case qualifications retained."
        ),
        "analysis": {
            "report": "assets/reports/video-tagging-mrbeast/QjvpjXdgugA.md",
            "json": "assets/reports/video-tagging-mrbeast/QjvpjXdgugA.json",
            "model": analysis["model"],
            "videoAccessClaim": analysis["video_access_claim"],
            "generationId": analysis["generation_id"],
            "usage": analysis["usage"],
            "costUsd": analysis["cost_usd"],
            "reviewNote": "Model access claim YES. Raw report has inaccurate approximate timing: PRIME is placed around 11:11 instead of the verified 12:28 introduction, and its reported ending is shorter than the downloaded 25:58.841 source. The UI does not copy those timestamps. Selected evidence frames and local source captions were checked separately; raw report preserved without alteration.",
        },
        "background": {
            "mode": "Native SVG composition of five actual source-video frames; no new image generation.",
            "viewBox": [0, 0, 1672, 941],
            "fit": "xMidYMid slice; each source frame is cropped uniformly within its category region",
            "mobile": "Five stacked actual frames with category-color overlays",
            "frames": [{
                "category": category["id"],
                "file": "public/media/video-tagging/mrbeast/" + category["background"] + ".webp",
                "color": category["color"],
            } for category in configuration["taggingCategories"]],
        },
        "interface": {
            "sources": ["src/video-tagging.js", "src/video-tagging.css", "src/data/video-tagging.js"],
            "presentation": "No source-title badge in the header. The user-specified whole-video class replaces the bottom category legend.",
            "timeline": f"One chronological row with {len(configuration['taggingSegments'])} segments and {unclassified_count} neutral gaps. Multiple active leaf classes and families are synchronized with each segment; gaps clear every selection. Horizontal zoom at 1x/2x/4x/8x.",
            "tree": "All twenty observed leaf classes are shown, with per-class fragment counts and first-occurrence seek actions. Two-column leaves where space permits; contained scrolling on smaller desktops, full stacked tree on phones.",
            "playback": "Manual native video playback, initial volume 5 percent, complete source with audio, no autoplay.",
            "verification": ".impeccable/review/video-tagging-qa.json",
        },
        "history": history,
    }
    manifest_path.write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    frame_list = CACHE / "evidence-frames.txt"
    frame_list.write_text("\n".join(
        "file '" + (ROOT / frame["file"]).as_posix() + "'"
        for frame in frames
    ) + "\n", encoding="utf-8")
    run(
        "ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0",
        "-i", str(frame_list), "-vf", "scale=256:144,tile=5x4",
        "-frames:v", "1", str(CACHE / "evidence-review.jpg"),
    )
    print(json.dumps({"frames": len(frames), "media": manifest["media"]}))


if __name__ == "__main__":
    main()
