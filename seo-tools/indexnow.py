"""Отправка изменённых URL в IndexNow (api.indexnow.org) после деплоя."""
from pathlib import Path
import json
import sys
import urllib.request

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / 'vnedreno-live'
HOST = 'vnedreno.by'
KEY_FILE = next(SITE.glob('*.txt'))
KEY = KEY_FILE.stem
KEY_LOCATION = f'https://{HOST}/{KEY_FILE.name}'


def urls():
    orig = ROOT / 'vnedreno-live-orig'
    out = []
    for f in sorted(SITE.rglob('*.html')):
        rel = f.relative_to(SITE).as_posix()
        if rel == '404.html':
            continue
        o = orig / rel
        changed = (not o.exists()) or o.read_bytes() != f.read_bytes()
        if changed or '--all' in sys.argv:
            route = '/' if rel == 'index.html' else '/' + rel[: -len('index.html')]
            out.append(f'https://{HOST}{route}')
    return out


def main():
    url_list = urls()
    print(f'{len(url_list)} urls for host {HOST}, key {KEY[:6]}…')
    body = json.dumps({'host': HOST, 'key': KEY, 'keyLocation': KEY_LOCATION, 'urlList': url_list}).encode()
    req = urllib.request.Request(
        'https://api.indexnow.org/indexnow',
        data=body,
        headers={'Content-Type': 'application/json; charset=utf-8'},
        method='POST',
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            print('IndexNow:', resp.status)
    except urllib.error.HTTPError as e:
        print('IndexNow HTTP error:', e.code, e.read()[:200])
        sys.exit(1)


if __name__ == '__main__':
    main()
