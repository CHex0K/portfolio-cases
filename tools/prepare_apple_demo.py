# -*- coding: utf-8 -*-
"""Package the source video and a checked scene summary for the local demo."""

import json
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[1]
MEDIA = ROOT / "public" / "media"
SOURCE = ROOT / ".impeccable" / "cache" / "apple-dont-blink-source.mp4"

# These are authored scene descriptions, not a verbatim audio transcript.
CUES = [
    (
        0,
        7.5,
        "Быстрая типографика и обратный отсчёт задают темп обзору презентации.",
        "Rapid typography and a countdown introduce the event recap.",
    ),
    (
        7.5,
        19,
        "Музыкальный эпизод в автомобиле сменяется кадрами презентации.",
        "A musical car sequence cuts to the product presentation.",
    ),
    (
        19,
        32,
        "iPhone 7: крупные планы корпуса, чёрная отделка и контакт с водой.",
        "iPhone 7: close-ups of the body, black finishes and water.",
    ),
    (
        32,
        40,
        "Монтаж переключается между цветами корпуса, чипом, динамиками и дисплеем.",
        "The montage moves through finishes, the chip, speakers and display.",
    ),
    (
        40,
        58,
        "Камера: оптика, съёмка при слабом свете и две камеры iPhone 7 Plus.",
        "Camera optics, low-light imagery and the dual camera of iPhone 7 Plus.",
    ),
    (
        58,
        64,
        "Переход от разъёма для наушников к беспроводному сценарию.",
        "The headphone-jack sequence leads into wireless listening.",
    ),
    (
        64,
        73,
        "AirPods: наушники и зарядный кейс на светлом фоне.",
        "AirPods and their charging case appear against a light background.",
    ),
    (
        73,
        94,
        "Apple Watch Series 2: вода, плавание, GPS и спортивная версия Nike.",
        "Apple Watch Series 2: water, swimming, GPS and the Nike sports edition.",
    ),
    (
        94,
        104,
        "Эпизод у доски объясняет единицу яркости экрана.",
        "A classroom interlude explains the unit of display brightness.",
    ),
    (
        104,
        118.9,
        "Ускоренный список характеристик, финальный жест с микрофоном и логотип Apple.",
        "A fast feature list, a microphone-drop ending and the Apple logo.",
    ),
]


def run(*arguments):
    return subprocess.run(
        arguments, check=True, capture_output=True, text=True, encoding="utf-8"
    ).stdout


def vtt_time(value):
    milliseconds = round(value * 1000)
    seconds, milliseconds = divmod(milliseconds, 1000)
    minutes, seconds = divmod(seconds, 60)
    return f"00:{minutes:02d}:{seconds:02d}.{milliseconds:03d}"


def main():
    if not SOURCE.is_file():
        raise FileNotFoundError(f"Missing downloaded source: {SOURCE}")
    MEDIA.mkdir(parents=True, exist_ok=True)
    output = MEDIA / "apple-dont-blink.mp4"
    # Preserve the original video and audio; only optimize MP4 streaming metadata.
    run(
        "ffmpeg",
        "-y",
        "-hide_banner",
        "-loglevel",
        "error",
        "-i",
        str(SOURCE),
        "-map",
        "0:v:0",
        "-map",
        "0:a:0",
        "-c",
        "copy",
        "-movflags",
        "+faststart",
        "-map_metadata",
        "-1",
        str(output),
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
            str(output),
        )
    )
    video = next(
        item for item in probe["streams"] if item["codec_type"] == "video"
    )
    if not any(item["codec_type"] == "audio" for item in probe["streams"]):
        raise ValueError("The original audio is required")
    frames = [
        {"time": 22, "label": "iPhone 7", "file": "apple-frame-1.webp"},
        {"time": 67, "label": "AirPods", "file": "apple-frame-2.webp"},
        {
            "time": 81,
            "label": "Apple Watch Series 2",
            "file": "apple-frame-3.webp",
        },
        {
            "time": 91,
            "label": "Apple Watch Nike",
            "file": "apple-frame-4.webp",
        },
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
            str(output),
            "-frames:v",
            "1",
            "-vf",
            "scale=320:-1",
            "-quality",
            "86",
            str(MEDIA / frame["file"]),
        )
    run(
        "ffmpeg",
        "-y",
        "-hide_banner",
        "-loglevel",
        "error",
        "-ss",
        "22",
        "-i",
        str(output),
        "-frames:v",
        "1",
        "-quality",
        "90",
        str(MEDIA / "apple-poster.webp"),
    )
    cues = [
        {"start": start, "end": end, "ru": ru, "en": en}
        for start, end, ru, en in CUES
    ]
    for language in ("ru", "en"):
        text = "WEBVTT\n\n" + "\n\n".join(
            f"{vtt_time(cue['start'])} --> {vtt_time(cue['end'])}\n{cue[language]}"
            for cue in cues
        )
        (MEDIA / f"apple-{language}.vtt").write_text(
            text + "\n", encoding="utf-8"
        )
    data = {
        "id": "apple",
        "shortLabel": "Apple",
        "title": "Don’t Blink",
        "author": "Apple",
        "year": 2016,
        "sourceUploader": "Song Lyricz",
        "sourceUrl": "https://www.youtube.com/watch?v=jk6sz25OZgw",
        "videoUrl": "https://www.youtube.com/watch?v=jk6sz25OZgw",
        "media": "/media/apple-dont-blink.mp4",
        "poster": "/media/apple-poster.webp",
        "duration": float(probe["format"]["duration"]),
        "width": video["width"],
        "height": video["height"],
        "sizeBytes": int(probe["format"]["size"]),
        "transcriptKind": "scenes",
        "tracks": {"ru": "/media/apple-ru.vtt", "en": "/media/apple-en.vtt"},
        "method": "Видео со звуком проанализировано Gemini через OpenRouter; основные сцены сверены по исходным кадрам. Таймкоды сцен округлены; RU/EN — авторское описание, не дословная расшифровка речи.",
        "provenance": "Реальный ролик Apple. Разбор Gemini, сцены сверены по кадрам; RU/EN — описание сцен. Анализ подготовлен заранее, на сайте не запускается.",
        "analysis": {
            "model": "google/gemini-3-flash-preview",
            "videoAccess": "YES",
            "generationId": "gen-1795695613-N1KXVH7SUcnM9ZjsmJs2",
            "costUsd": 0.009654,
            "promptTokens": 11341,
            "completionTokens": 1328,
        },
        "cues": cues,
        "frames": frames,
        "features": [
            {
                "id": "brand",
                "label": "Бренд",
                "value": "Apple",
                "basis": "Устройства бренда и финальный логотип Apple.",
                "type": "observation",
                "time": 118.3,
            },
            {
                "id": "advertised_object",
                "label": "Рекламный объект",
                "value": "iPhone 7 · AirPods · Apple Watch Series 2",
                "basis": "Все три продуктовые линии показаны в отдельных частях ролика.",
                "type": "observation",
                "time": 22,
            },
            {
                "id": "key_benefits",
                "label": "Ключевые преимущества",
                "value": "Камера · защита от воды · свобода без проводов",
                "basis": "Рекламные акценты: камера iPhone и съёмка при слабом свете; вода и плавание с Watch; беспроводные AirPods. Это сообщения ролика, не независимая проверка свойств.",
                "type": "interpretation",
                "time": 42,
            },
            {
                "id": "theme",
                "label": "Тематика",
                "value": "Потребительская электроника",
                "basis": "Смартфон, беспроводные наушники и умные часы.",
                "type": "interpretation",
                "time": 66,
            },
            {
                "id": "language",
                "label": "Язык",
                "value": "Преимущественно английский",
                "basis": "Экранный текст и короткие речевые фрагменты на английском; есть другие языковые вставки.",
                "type": "observation",
                "time": 12,
            },
            {
                "id": "format",
                "label": "Формат",
                "value": "Рекламный обзор презентации",
                "basis": "Несколько продуктовых анонсов собраны в один короткий монтаж.",
                "type": "interpretation",
                "time": 19,
            },
            {
                "id": "objects",
                "label": "Объекты в кадре",
                "value": "Гаджеты, люди, автомобиль, сцена",
                "basis": "Автомобиль в начале, затем выступление и продуктовые крупные планы.",
                "type": "observation",
                "time": 10,
            },
            {
                "id": "editing",
                "label": "Монтаж",
                "value": "Быстрые склейки и кинетическая типографика",
                "basis": "Короткие планы сменяются текстом в ритм музыки.",
                "type": "observation",
                "time": 32,
            },
            {
                "id": "audio",
                "label": "Звук",
                "value": "Ритмичная музыка, эффекты, фрагменты речи",
                "basis": "Оригинальная дорожка содержит музыкальный ритм и речевые вставки.",
                "type": "observation",
                "time": 10,
            },
            {
                "id": "message",
                "label": "Ключевая идея",
                "value": "Главные новинки за пару минут",
                "basis": "Плотная последовательность анонсов создаёт ощущение большого объёма обновлений.",
                "type": "interpretation",
                "time": 104,
            },
            {
                "id": "cta",
                "label": "Призыв к действию",
                "value": "Удержать внимание до финала",
                "basis": "Название и вступление предлагают следить за быстрым монтажом. Явного призыва купить в подготовленном разборе не выявлено.",
                "type": "interpretation",
                "time": 0,
            },
        ],
    }
    (ROOT / "src" / "data" / "apple-video-demo.json").write_text(
        json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    report = (
        ROOT / ".impeccable" / "cache" / "apple-analysis" / "jk6sz25OZgw.md"
    )
    if report.is_file():
        prefix = (
            "# Исходный модельный отчёт\n\n"
            "Это исходный вывод модели, не итоговая разметка интерфейса. "
            "Таймкоды в нём приблизительные. После сверки кадров для сайта "
            "уточнены интервалы AirPods (01:04–01:13) и Watch (01:13–01:34); "
            "эпизод с водяным шаром не включён как подтверждённый факт. "
            "Итоговые описания и признаки: src/data/apple-video-demo.json.\n\n---\n\n"
        )
        (ROOT / "artifacts" / "apple-video-analysis.md").write_text(
            prefix + report.read_text(encoding="utf-8"), encoding="utf-8"
        )
    print(
        f"Prepared Apple: {data['duration']:.3f}s, audio + video, {data['sizeBytes']} bytes"
    )


if __name__ == "__main__":
    main()
