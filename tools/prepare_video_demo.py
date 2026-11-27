# -*- coding: utf-8 -*-
"""Prepare a small, verifiable NASA video example for the portfolio."""

import json
from pathlib import Path
import re
import subprocess

ROOT = Path(__file__).resolve().parents[1]
MEDIA = ROOT / "public" / "media"
CACHE = ROOT / ".impeccable" / "cache"
SOURCE = CACHE / "nasa-we-are-going-source.mp4"
CAPTIONS = CACHE / "nasa-captions.en.vtt"
DURATION = 17.5
TRANSLATIONS = [
    "Пятьдесят лет назад мы первыми проложили путь к Луне.",
    "Наш путь прошёл сквозь то, что казалось научной фантастикой,",
    "и показал всем, что возможно.",
    "Сегодня наше стремление исследовать стало ещё сильнее.",
]


def run(*arguments):
    return subprocess.run(
        arguments, check=True, capture_output=True, text=True, encoding="utf-8"
    ).stdout


def seconds(timestamp):
    hours, minutes, value = timestamp.split(":")
    return int(hours) * 3600 + int(minutes) * 60 + float(value)


def main():
    MEDIA.mkdir(parents=True, exist_ok=True)
    if not SOURCE.exists() or not CAPTIONS.exists():
        raise FileNotFoundError(
            "The downloaded NASA source and English VTT are required"
        )
    run(
        "ffmpeg",
        "-y",
        "-hide_banner",
        "-loglevel",
        "error",
        "-i",
        str(SOURCE),
        "-t",
        str(DURATION),
        "-map",
        "0:v:0",
        "-map",
        "0:a:0",
        "-c:v",
        "libx264",
        "-crf",
        "21",
        "-preset",
        "medium",
        "-pix_fmt",
        "yuv420p",
        "-c:a",
        "aac",
        "-b:a",
        "128k",
        "-movflags",
        "+faststart",
        "-map_metadata",
        "-1",
        str(MEDIA / "nasa-we-are-going.mp4"),
    )
    cues = []
    for block in CAPTIONS.read_text(encoding="utf-8").split("\n\n"):
        match = re.search(
            r"(\d{2}:\d{2}:\d{2}\.\d{3}) --> (\d{2}:\d{2}:\d{2}\.\d{3})\n(.+)",
            block,
            re.S,
        )
        if not match or seconds(match[2]) > DURATION:
            continue
        text = re.sub(r"\[[^]]+\]", "", match[3])
        text = re.sub(r"\s+", " ", text).strip(" -")
        cues.append(
            {"start": seconds(match[1]), "end": seconds(match[2]), "en": text}
        )
    if len(cues) != len(TRANSLATIONS):
        raise ValueError(
            f"Expected four complete source cues, got {len(cues)}"
        )
    for cue, translation in zip(cues, TRANSLATIONS):
        cue["ru"] = translation

    def vtt_time(value):
        return f"00:00:{value:06.3f}"

    for language in ("en", "ru"):
        vtt = "WEBVTT\n\n" + "\n\n".join(
            f"{vtt_time(cue['start'])} --> {vtt_time(cue['end'])}\n{cue[language]}"
            for cue in cues
        )
        (MEDIA / f"nasa-{language}.vtt").write_text(
            vtt + "\n", encoding="utf-8"
        )

    frames = [
        {"time": 2.0, "label": "Астронавты", "file": "nasa-frame-1.webp"},
        {"time": 4.1, "label": "Лунный модуль", "file": "nasa-frame-2.webp"},
        {
            "time": 7.2,
            "label": "Лунная поверхность",
            "file": "nasa-frame-3.webp",
        },
        {"time": 10.1, "label": "Запуск ракеты", "file": "nasa-frame-4.webp"},
    ]
    for frame in frames:
        run(
            "ffmpeg",
            "-y",
            "-hide_banner",
            "-loglevel",
            "error",
            "-ss",
            str(frame["time"]),
            "-i",
            str(MEDIA / "nasa-we-are-going.mp4"),
            "-frames:v",
            "1",
            "-vf",
            "scale=240:-1",
            "-quality",
            "85",
            str(MEDIA / frame["file"]),
        )
    run(
        "ffmpeg",
        "-y",
        "-hide_banner",
        "-loglevel",
        "error",
        "-ss",
        "10.1",
        "-i",
        str(MEDIA / "nasa-we-are-going.mp4"),
        "-frames:v",
        "1",
        "-quality",
        "90",
        str(MEDIA / "nasa-poster.webp"),
    )
    probe = json.loads(
        run(
            "ffprobe",
            "-v",
            "error",
            "-show_streams",
            "-show_format",
            "-of",
            "json",
            str(MEDIA / "nasa-we-are-going.mp4"),
        )
    )
    video = next(
        stream
        for stream in probe["streams"]
        if stream["codec_type"] == "video"
    )
    if not any(stream["codec_type"] == "audio" for stream in probe["streams"]):
        raise ValueError("The example must include its original audio")
    data = {
        "id": "nasa",
        "shortLabel": "NASA",
        "title": "We Are Going",
        "author": "NASA",
        "year": 2019,
        "sourceUrl": "https://science.nasa.gov/resource/we-are-going/",
        "videoUrl": "https://www.youtube.com/watch?v=vl6jn-DdafM",
        "media": "/media/nasa-we-are-going.mp4",
        "poster": "/media/nasa-poster.webp",
        "duration": float(probe["format"]["duration"]),
        "width": video["width"],
        "height": video["height"],
        "sizeBytes": int(probe["format"]["size"]),
        "method": "Официальные английские субтитры; русский перевод и признаки подготовлены и проверены для демонстрации.",
        "transcriptKind": "speech",
        "tracks": {"ru": "/media/nasa-ru.vtt", "en": "/media/nasa-en.vtt"},
        "provenance": "Реальный ролик и официальные субтитры NASA. Перевод и признаки подготовлены для демонстрации. Анализ на сайте не запускается.",
        "cues": cues,
        "frames": frames,
        "features": [
            {
                "id": "brand",
                "label": "Бренд",
                "value": "NASA",
                "basis": "Авторство указано в официальном источнике; это метаданные, а не распознавание логотипа в этом фрагменте.",
                "type": "metadata",
                "time": None,
            },
            {
                "id": "advertised_object",
                "label": "Рекламный объект",
                "value": "Космические исследования NASA",
                "basis": "Имиджевая коммуникация о лунных миссиях и продолжении исследований.",
                "type": "interpretation",
                "time": 2.36,
            },
            {
                "id": "key_benefits",
                "label": "Ключевые преимущества",
                "value": "Новые возможности исследования космоса",
                "basis": "Смысловой акцент на преодолении прежних границ и стремлении к новым открытиям; коммерческие свойства продукта не заявлены.",
                "type": "interpretation",
                "time": 14.18,
            },
            {
                "id": "theme",
                "label": "Тематика",
                "value": "Исследование космоса",
                "basis": "Речь о пути к Луне и дальнейшем исследовании космоса.",
                "type": "interpretation",
                "time": 2.36,
            },
            {
                "id": "language",
                "label": "Язык речи",
                "value": "Английский",
                "basis": "Оригинальная звуковая дорожка и официальные субтитры EN.",
                "type": "observation",
                "time": 2.36,
            },
            {
                "id": "format",
                "label": "Формат",
                "value": "Имиджевый ролик",
                "basis": "Рассказ о достижениях и стремлении к новым исследованиям.",
                "type": "interpretation",
                "time": 14.18,
            },
            {
                "id": "objects",
                "label": "Объекты в кадре",
                "value": "Астронавты, лунный модуль, ракета",
                "basis": "Объекты видны на извлечённых кадрах фрагмента.",
                "type": "observation",
                "time": 4.1,
            },
            {
                "id": "location",
                "label": "Локация",
                "value": "Лунная поверхность",
                "basis": "Архивные кадры движения по поверхности Луны.",
                "type": "observation",
                "time": 7.2,
            },
            {
                "id": "action",
                "label": "Действие",
                "value": "Запуск ракеты",
                "basis": "На отметке 00:10 видны старт и работа двигателей.",
                "type": "observation",
                "time": 10.1,
            },
            {
                "id": "message",
                "label": "Ключевая идея",
                "value": "От прошлых достижений к новым открытиям",
                "basis": "Связь исторических достижений с сегодняшним стремлением исследовать.",
                "type": "interpretation",
                "time": 14.18,
            },
            {
                "id": "cta",
                "label": "Призыв к действию",
                "value": "Во фрагменте не обнаружен",
                "basis": "Оценка относится только к первым 17,5 секунды, а не ко всему исходному ролику.",
                "type": "interpretation",
                "time": None,
            },
        ],
    }
    (ROOT / "src" / "data" / "video-demo.json").write_text(
        json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print(
        f"Prepared {data['duration']:.3f}s, {video['width']}x{video['height']}, video + audio, {data['sizeBytes']} bytes"
    )


if __name__ == "__main__":
    main()
