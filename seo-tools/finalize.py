"""Финализация: lastmod для реально изменённых страниц + SEO-аудит зеркала."""
from pathlib import Path
import json
import re
import sys

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "vnedreno-live"
ORIG = ROOT / "vnedreno-live-orig"
TODAY = "2026-12-17"


def changed_routes():
    out = []
    for f in sorted(SITE.rglob("*.html")):
        rel = f.relative_to(SITE).as_posix()
        o = ORIG / rel
        if not o.exists() or o.read_bytes() != f.read_bytes():
            out.append(rel)
    return out


def touch_sitemap(changed):
    path = SITE / "sitemap.xml"
    xml = path.read_text(encoding="utf-8")
    pending = set(changed)

    def repl(m):
        loc = m.group(1)
        rel = loc.replace("https://vnedreno.by/", "")
        rel = "index.html" if rel == "" else rel + "index.html"
        block = m.group(0)
        if rel in pending:
            pending.discard(rel)
            block = re.sub(r"<lastmod>[^<]+</lastmod>", f"<lastmod>{TODAY}</lastmod>", block)
        return block

    xml2 = re.sub(
        r"<url>\s*<loc>([^<]+)</loc>\s*<lastmod>[^<]+</lastmod>.*?</url>",
        repl,
        xml,
        flags=re.S,
    )
    path.write_text(xml2, encoding="utf-8")
    missing = sorted(changed_rel for changed_rel in pending if changed_rel != "404.html")
    print(f"sitemap: changed routes {len(changed)}, not in sitemap: {missing}")


def audit():
    pages = sorted(SITE.rglob("*.html"))
    errors, warns = [], []
    titles, descs = {}, {}
    routes = set()
    for f in pages:
        rel = f.relative_to(SITE).as_posix()
        if rel == "404.html":
            continue
        if rel == "index.html":
            routes.add("/")
        elif rel.endswith("/index.html"):
            routes.add("/" + rel[: -len("index.html")])
    for f in pages:
        rel = f.relative_to(SITE).as_posix()
        html = f.read_text(encoding="utf-8")
        m = re.search(r"<title>([^<]*)</title>", html)
        if not m:
            errors.append(f"{rel}: no title")
            continue
        title = m.group(1)
        if len(title) > 62:
            warns.append(f"{rel}: title {len(title)} chars")
        if title in titles:
            errors.append(f"{rel}: duplicate title with {titles[title]}")
        titles[title] = rel
        m = re.search(r'<meta name="description" content="([^"]*)"', html)
        if not m:
            errors.append(f"{rel}: no description")
        else:
            d = m.group(1)
            if len(d) > 160:
                warns.append(f"{rel}: desc {len(d)} chars")
            if len(d) < 70:
                warns.append(f"{rel}: desc short {len(d)}")
            if d in descs:
                errors.append(f"{rel}: duplicate desc with {descs[d]}")
            descs[d] = rel
        h1 = len(re.findall(r"<h1[\s>]", html))
        if rel != "404.html" and h1 != 1:
            errors.append(f"{rel}: h1 count {h1}")
        for block in re.findall(r'<script type="application/ld\+json">(.*?)</script>', html, re.S):
            try:
                json.loads(block)
            except Exception as e:  # noqa: BLE001
                errors.append(f"{rel}: JSON-LD invalid: {e}")
        m = re.search(r'<link rel="canonical" href="([^"]+)"', html)
        if not m:
            errors.append(f"{rel}: no canonical")
        # internal links
        for href in re.findall(r'(?:href|src)="(/[^"#?]*)"', html):
            if href.startswith("/assets/") or href.startswith("/fonts/"):
                if not (SITE / href.lstrip("/")).exists():
                    errors.append(f"{rel}: missing asset {href}")
                continue
            if href.endswith((".png", ".svg", ".xml", ".txt", ".webmanifest", ".ico", ".html")):
                if not (SITE / href.lstrip("/")).exists():
                    errors.append(f"{rel}: missing file {href}")
                continue
            target = href if href.endswith("/") else href + "/"
            if target not in routes:
                errors.append(f"{rel}: broken internal link {href}")
    # asset references in html/css/js
    names = {p.name for p in (SITE / "assets").iterdir()}
    for f in list(SITE.rglob("*.html")) + list(SITE.rglob("*.js")) + list(SITE.rglob("*.css")):
        t = f.read_text(encoding="utf-8")
        for ref in set(re.findall(r"assets/([A-Za-z0-9_.\-]+\.(?:js|css))", t)):
            if ref not in names:
                errors.append(f"{f.relative_to(SITE).as_posix()}: stale asset ref {ref}")
    print(f"pages checked: {len(pages)}, routes: {len(routes)}")
    print(f"errors: {len(errors)}")
    for e in errors:
        print("  ERR", e)
    print(f"warnings: {len(warns)}")
    for w in warns:
        print("  warn", w)
    return len(errors) == 0


def main():
    changed = changed_routes()
    touch_sitemap(changed)
    ok = audit()
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
