# -*- coding: utf-8 -*-
"""Encode the selected wall and actual reference footage for the portfolio."""

import hashlib
import json
import subprocess
from pathlib import Path

from PIL import Image, ImageDraw


ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / "assets/creative-trends.json"


def probe(path):
    result = subprocess.run(
        ["ffprobe", "-v", "error", "-show_streams", "-show_format",
         "-of", "json", str(path)],
        check=True, capture_output=True, text=True, encoding="utf-8",
    )
    return json.loads(result.stdout)


def fingerprint(path):
    return {"file": path.relative_to(ROOT).as_posix(),
            "bytes": path.stat().st_size,
            "sha256": hashlib.sha256(path.read_bytes()).hexdigest()}


def main():
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    plate = ROOT / "assets/plates/creative-trends-wall.png"
    outputs = []
    with Image.open(plate) as source:
        image = source.convert("RGB")
        manifest["plateDimensions"] = list(image.size)
        for width in [image.width, 1200]:
            suffix = "" if width == image.width else f"-{width}"
            target = ROOT / f"public/images/creative-trends-wall{suffix}.webp"
            size = (width, round(image.height * width / image.width))
            encoded = image if size == image.size else image.resize(
                size, Image.Resampling.LANCZOS
            )
            encoded.save(target, "WEBP", quality=92, method=6)
            sidecar = target.with_suffix(".webp.json")
            sidecar.write_text(json.dumps({
                "generationMode": manifest["generationMode"],
                "prompt": manifest["prompt"],
                "source": plate.relative_to(ROOT).as_posix(),
                "sourceSha256": hashlib.sha256(plate.read_bytes()).hexdigest(),
            }, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
            outputs.append({**fingerprint(target), "width": size[0],
                            "height": size[1]})
    manifest["assets"] = [{**fingerprint(plate), "outputs": outputs}]

    media_dir = ROOT / "public/media/creative-trends"
    media_dir.mkdir(parents=True, exist_ok=True)
    review = ROOT / ".impeccable/review"
    review.mkdir(parents=True, exist_ok=True)
    contact = Image.new("RGB", (960, len(manifest["media"]) * 220), "#242424")
    draw = ImageDraw.Draw(contact)

    for row, item in enumerate(manifest["media"]):
        source = ROOT / item["downloaded"]
        target = media_dir / f"{item['key']}.mp4"
        trim = item.get("trim")
        trim_arguments = [] if trim is None else [
            "-ss", str(trim[0]), "-t", str(trim[1] - trim[0])]
        filters = [item["videoFilter"]] if item.get("videoFilter") else []
        filters.append("scale='min(960,iw)':-2")
        subprocess.run([
            "ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
            "-i", str(source), *trim_arguments,
            "-map", "0:v:0", "-map", "0:a?",
            "-vf", ",".join(filters), "-r", "25",
            "-c:v", "libx264", "-crf", "22", "-preset", "fast",
            "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "96k",
            "-movflags", "+faststart", str(target),
        ], check=True)
        info = probe(target)
        stream = next(s for s in info["streams"] if s["codec_type"] == "video")
        duration = float(info["format"]["duration"])
        item["prepared"] = {
            **fingerprint(target), "duration": duration,
            "width": stream["width"], "height": stream["height"],
            "hasAudio": any(s["codec_type"] == "audio"
                            for s in info["streams"]),
        }
        frames = []
        frame_times = item.get("frameTimes", [
            round(duration * fraction, 2) for fraction in [.15, .45, .75]])
        for index, time in enumerate(frame_times):
            if not 0 <= time < duration:
                raise ValueError(f"Frame outside video: {item['key']} {time}")
            frame = media_dir / f"{item['key']}-{index + 1}.webp"
            subprocess.run([
                "ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
                "-ss", str(time), "-i", str(target), "-frames:v", "1",
                "-vf", "scale='min(720,iw)':-2", "-c:v", "libwebp",
                "-quality", "88", str(frame),
            ], check=True)
            frames.append({**fingerprint(frame), "time": time})
            with Image.open(frame) as picture:
                picture.thumbnail((300, 190))
                x = index * 320 + (320 - picture.width) // 2
                y = row * 220 + 24
                contact.paste(picture, (x, y))
            draw.text((index * 320 + 10, row * 220 + 5),
                      f"{item['key']} {time:.2f}s", fill="white")
        item["frames"] = frames
    contact.save(review / "creative-trends-source-frames.png")
    MANIFEST.write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(json.dumps({"plate": manifest["plateDimensions"], "media": [
        {"key": item["key"], **item["prepared"]}
        for item in manifest["media"]
    ]}, indent=2))


if __name__ == "__main__":
    main()
