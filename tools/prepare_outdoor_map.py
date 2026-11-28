# -*- coding: utf-8 -*-
"""Export an attributed local basemap from the CC0 Moscow vector artwork."""

import hashlib
import json
import re
import subprocess
import xml.etree.ElementTree as ET
from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / ".impeccable/cache/outdoor-locations"
SOURCE_URL = "https://upload.wikimedia.org/wikipedia/commons/a/ac/Moscow_Russia_street_map.svg"
SOURCE_PAGE = "https://commons.wikimedia.org/wiki/File:Moscow_Russia_street_map.svg"
CROP = {"left": .10, "top": .20, "width": .80, "height": .50}


def main():
    source = CACHE / "moscow-street-map.svg"
    if not source.is_file():
        raise FileNotFoundError(f"Download the public source first: {SOURCE_URL}")
    text = source.read_text(encoding="utf-8")
    parser = ET.XMLPullParser(events=["start", "end"])
    parser.feed(text)
    svg = None
    stack = []
    for event, element in parser.read_events():
        if event == "start":
            if svg is None:
                svg = element
            stack.append(element)
        else:
            stack.pop()
    # Retain completed geographical layers only; discard the interrupted last layer.
    partial = len(stack) > 1
    if partial:
        stack[-2].remove(stack[-1])
    ET.register_namespace("", "http://www.w3.org/2000/svg")
    ET.register_namespace("xlink", "http://www.w3.org/1999/xlink")
    text = ET.tostring(svg, encoding="unicode")
    if "<script" in text.lower():
        raise ValueError("Unexpected executable content in map artwork")
    _, _, width, height = map(float, svg.attrib["viewBox"].split())
    cropped_width, cropped_height = width * CROP["width"], height * CROP["height"]
    viewbox = f"{width * CROP['left']} {height * CROP['top']} {cropped_width} {cropped_height}"
    shipping_height = round(cropped_height / cropped_width * 3200)
    tag = re.search(r"<svg\b[^>]*>", text, re.S).group(0)
    updated = re.sub(r'\bwidth="[^"]*"', 'width="3200"', tag)
    updated = re.sub(r'\bheight="[^"]*"', f'height="{shipping_height}"', updated)
    updated = re.sub(r'viewBox="[^"]*"', f'viewBox="{viewbox}"', updated)
    text = text.replace(tag, updated, 1)
    text = re.sub(r"<!DOCTYPE[^>]*>", "", text)

    def soften(match):
        color = match.group(1)
        if len(color) == 3:
            color = "".join(character * 2 for character in color)
        red, green, blue = (int(color[index:index + 2], 16) for index in [0, 2, 4])
        if green > red * 1.3 and green > blue * 1.3:
            return 'fill="#d2dfc2"'
        if blue - red > 25 and green - red > 15:
            return 'fill="#b9d3d8"'
        if red > 225 and green > 200 and blue < 200:
            return 'fill="#eae8d5"'
        if red > 220 and 110 < green < 210 and blue < green:
            return 'fill="#e9dfd1"'
        if min(red, green, blue) > 145 and max(red, green, blue) - min(red, green, blue) > 10:
            return 'fill="#e2e6dc"'
        return match.group(0)

    text = re.sub(r'fill="#([a-fA-F0-9]{6}|[a-fA-F0-9]{3})"', soften, text)
    render_source = CACHE / "moscow-render.svg"
    render_source.write_text(text, encoding="utf-8")
    subprocess.run(["node", str(ROOT / "tools/render_outdoor_map.mjs"),
                    str(render_source), str(CACHE / "map-render.png"),
                    "3200", str(shipping_height)], check=True)
    output = ROOT / "public/images/outdoor-moscow-map.webp"
    with Image.open(CACHE / "map-render.png") as image:
        image.convert("RGB").save(output, "WEBP", quality=92, method=6)
    config = {"worldWidth": 1600, "worldHeight": shipping_height / 2,
              "image": "/images/outdoor-moscow-map.webp", "crop": CROP}
    (ROOT / "src/data/outdoor-map.js").write_text(
        "// Local map-artwork viewport; placements are approximate scenarios.\n"
        "export const outdoorMap = " + json.dumps(config, indent=2) + ";\n",
        encoding="utf-8")
    manifest_path = ROOT / "assets/outdoor-locations.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    manifest["map"] = {
        **config, "sourcePage": SOURCE_PAGE, "sourceFile": SOURCE_URL,
        "author": "Kirill Shrayber", "artworkLicense": "CC0 1.0",
        "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
        "dataAttribution": "OpenStreetMap contributors",
        "dataLicenseUrl": "https://www.openstreetmap.org/copyright",
        "sourceSha256": hashlib.sha256(source.read_bytes()).hexdigest(),
        "file": output.relative_to(ROOT).as_posix(), "bytes": output.stat().st_size,
        "sha256": hashlib.sha256(output.read_bytes()).hexdigest(),
        "preparation": "Completed land, water and residential-street geometry layers, central crop, native SVG color adjustment and raster export. The last interrupted layer and later labels/highway layers are omitted. No runtime map service or API key.",
        "sourceIsLayerSubset": partial,
        "placementCoordinates": "Approximate positions of illustrative inventory on the source artwork; not surveyed advertising assets.",
    }
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2)
                             + "\n", encoding="utf-8")
    print(json.dumps({"width": 3200, "height": shipping_height,
                      "bytes": output.stat().st_size}, indent=2))


if __name__ == "__main__":
    main()
