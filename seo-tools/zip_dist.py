from pathlib import Path
import sys
import zipfile

root = Path(__file__).resolve().parent.parent / 'vnedreno-live'
root = root.resolve()
out = Path(sys.argv[1]) if len(sys.argv) > 1 else Path('C:/Users/Admin/AppData/Local/Temp/vnedreno-seo-2026-12-17.zip')
if out.exists():
    out.unlink()
n = 0
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for f in sorted(root.rglob('*')):
        if f.is_file():
            z.write(f, f.relative_to(root).as_posix())
            n += 1
print(out, out.stat().st_size, 'bytes,', n, 'entries')
with zipfile.ZipFile(out) as z:
    names = z.namelist()
    print('htaccess:', [x for x in names if x.endswith('.htaccess')])
    print('backslashes:', [x for x in names if chr(92) in x][:3])
    print('404:', '404.html' in names, 'verification:', sum(('google' in x or 'yandex' in x) for x in names))
    print('assets:', [x for x in names if x.startswith('assets/')])
