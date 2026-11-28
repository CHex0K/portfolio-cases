# -*- coding: utf-8 -*-
"""Download public reference footage with yt-dlp, without account sessions."""

import json
import subprocess
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
PYTHON = Path(
    'C:/Users/alexz/Documents/Codex/2026-10-31/new-chat/work/'
    'instagram-download-env/Scripts/python.exe'
)


def valid_media(path):
    if not path.is_file():
        return False
    result = subprocess.run(
        ['ffprobe', '-v', 'error', '-show_streams', '-of', 'json', str(path)],
        capture_output=True, text=True, encoding='utf-8', check=False,
    )
    if result.returncode:
        return False
    streams = json.loads(result.stdout)['streams']
    return all(any(s['codec_type'] == kind for s in streams)
               for kind in ['video', 'audio'])


def main():
    if not PYTHON.is_file():
        raise FileNotFoundError(f'yt-dlp environment unavailable: {PYTHON}')
    manifest = json.loads((ROOT / 'assets/creative-trends.json').read_text(
        encoding='utf-8'))
    for item in manifest['media']:
        destination = ROOT / item['downloaded']
        if valid_media(destination):
            print(f"Verified cached source: {item['key']}")
            continue
        destination.parent.mkdir(parents=True, exist_ok=True)
        source = item.get('mediaSourcePage', item['sourcePage'])
        result = subprocess.run(
            [str(PYTHON), '-X', 'utf8', '-m', 'yt_dlp', '--no-warnings',
             '--no-progress', '--no-playlist', '-f', 'bv*+ba/b',
             '--merge-output-format', 'mp4', '-o', str(destination), source],
            capture_output=True, text=True, encoding='utf-8', check=False,
        )
        if result.returncode or not valid_media(destination):
            raise RuntimeError(
                f"Public source unavailable: {item['key']} ({source}). "
                'Restore the verified original from the local cache or '
                'select another public reference. No account session is used.'
            )
        print(f"Downloaded and verified: {item['key']}")


if __name__ == '__main__':
    main()
