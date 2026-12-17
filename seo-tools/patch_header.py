from datetime import datetime, timezone
from pathlib import Path
import hashlib
import json

site = Path(__file__).resolve().parent.parent / 'vnedreno-live'
css_path, = (site / 'assets').glob('SiteLayout.*.css')
css = css_path.read_text(encoding='utf-8')
old = '@media (width<=980px){.site-header,.site-header.is-scrolled,.site-header.is-menu-open{background:var(--bg);background-color:var(--bg);-webkit-backdrop-filter:none;border-bottom-color:var(--line);padding-top:env(safe-area-inset-top,0px);transition:border-color .25s}.site-header:before{display:none}'
new = '@media (max-width:980px){body{overflow-x:clip}body:after{display:none}.site-header,.site-header.is-scrolled,.site-header.is-menu-open{background:var(--bg);background-color:var(--bg);-webkit-backdrop-filter:none;backdrop-filter:none;border-bottom-color:var(--line);padding-top:env(safe-area-inset-top,0px);transition:none}.site-header:before{display:none}'
assert css.count(old) == 1 or css.count(new) == 1
css = css.replace(old, new)
data = css.encode('utf-8')
name = 'SiteLayout.' + hashlib.sha256(data).hexdigest()[:10] + '.css'
new_path = css_path.with_name(name)
new_path.write_bytes(data)
old_toggle = "      menu.setAttribute('aria-hidden', String(!open));"
new_toggle = "      menu.classList.toggle('is-open', open);\n" + old_toggle
updated = 0
for page in site.rglob('*.html'):
    html = page.read_text(encoding='utf-8')
    if old_toggle in html:
        assert html.count(old_toggle) == 1
        if new_toggle not in html:
            html = html.replace(old_toggle, new_toggle)
        updated += 1
    html = html.replace(css_path.name, name)
    page.write_text(html, encoding='utf-8')
if new_path != css_path:
    css_path.unlink()
marker = site / 'build.json'
build = json.loads(marker.read_text(encoding='utf-8'))
build['assets']['styles'] = '/assets/' + name
build['mobileHeaderPatch'] = '2026-12-17'
build['builtAt'] = datetime.now(timezone.utc).isoformat()
marker.write_text(json.dumps(build, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(name, updated, 'headers updated')
