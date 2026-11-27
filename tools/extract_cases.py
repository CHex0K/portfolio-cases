# -*- coding: utf-8 -*-
"""Extract the portfolio's case descriptions from the source Word document."""

import json
from pathlib import Path
from zipfile import ZipFile
import xml.etree.ElementTree as ET


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "Все кейсы.docx"
OUTPUT = ROOT / "src" / "data" / "cases.json"
NAMESPACES = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}
LABELS = {"Задача": "challenge", "Что сделал": "work", "Результат": "result"}


def extract_cases():
    """Keep original claims and qualifications intact in the published data."""
    with ZipFile(SOURCE) as archive:
        document = ET.fromstring(archive.read("word/document.xml"))

    # Text may span several runs, so reconstruct each paragraph from all runs.
    paragraphs = [
        "".join(run.text or "" for run in paragraph.findall(".//w:t", NAMESPACES)).strip()
        for paragraph in document.findall(".//w:p", NAMESPACES)
    ]
    paragraphs = [text for text in paragraphs if text]
    starts = [index - 1 for index, text in enumerate(paragraphs) if text == "Задача"]
    cases = []
    for number, start in enumerate(starts):
        stop = starts[number + 1] if number + 1 < len(starts) else len(paragraphs)
        case = {"id": f"case-{number + 1:02d}", "title": paragraphs[start]}
        field = None
        for text in paragraphs[start + 1:stop]:
            if text in LABELS:
                field = LABELS[text]
                case[field] = []
            elif field:
                case[field].append(text)
        missing = set(LABELS.values()) - case.keys()
        if missing:
            raise ValueError(f"Incomplete case {case['title']}: {missing}")
        cases.append(case)

    if not cases:
        raise ValueError("No cases found in the source document")
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(json.dumps(cases, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Extracted {len(cases)} cases to {OUTPUT.relative_to(ROOT)}")


if __name__ == "__main__":
    extract_cases()
