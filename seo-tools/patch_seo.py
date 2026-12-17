"""SEO-патч зеркала vnedreno.by (Astro-билд без исходников).

Применяется к папке vnedreno-live/ рядом. Идемпотентен: повторный запуск ничего не ломает
(старые строки уже заменены — шаги пропускаются).
"""
from pathlib import Path
import base64
import hashlib
import json
import re

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "vnedreno-live"
TODAY = "2026-12-17"

changed = set()  # routes (site-relative html paths) modified by the patch


# ---------------------------------------------------------------- 1. meta
META = {
    "index.html": {
        "title": (
            "Внедрение ИИ на предприятии — Брест, Минск и вся Беларусь | Внедрено",
            "Внедрение ИИ на предприятии — Брест, Минск | Внедрено",
        ),
        "desc": (
            "Внедрение ИИ в работу предприятия: 1С и учёт, нормоконтроль по ЕСКД, трудоёмкость, архив, КП, логистика, компьютерное зрение. 70 сценариев в 7 категориях. Выбираем один сценарий для пилота; сроки и контур согласуем после аудита. Брест, Минск, Гомель, Витебск, Гродно, Могилёв.",
            "Внедрение ИИ в работу предприятия: 1С и учёт, нормоконтроль по ЕСКД, трудоёмкость, архив, КП. 70 сценариев, пилот на вашем процессе. Брест, Минск, Беларусь.",
        ),
    },
    "avtomatizaciya-kp/index.html": {
        "desc": (
            "Черновик коммерческого предложения из каталога или введённых позиций: пересчёт суммы, условия и документ Word. Сопроводительный текст можно подготовить с помощью ИИ.",
            "Черновик коммерческого предложения из каталога или введённых позиций: пересчёт суммы, условия и документ Word. Сопроводительный текст — с помощью ИИ.",
        ),
    },
    "blog/hermes-openclaw-agent-dlya-zayavok/index.html": {
        "title": (
            "Hermes Agent и OpenClaw: что доверить локальному агенту при разборе заявок | Внедрено",
            "Hermes Agent и OpenClaw: агент для разбора заявок | Внедрено",
        ),
    },
    "blog/ii-dlya-konstruktorskogo-byuro/index.html": {
        "title": (
            "ИИ для конструкторского бюро: нормоконтроль и архив | Внедрено",
            "ИИ для КБ: нормоконтроль, архив и спецификации | Внедрено",
        ),
    },
    "blog/kak-izmerit-effekt-avtomatizacii/index.html": {
        "title": (
            "Как измерить эффект автоматизации: расчёт на 40 заявках | Внедрено",
            "Эффект автоматизации: как измерить на 40 заявках | Внедрено",
        ),
    },
    "blog/katalog-dlya-kp-v-word/index.html": {
        "title": (
            "Как подготовить прайс Excel для коммерческого предложения в Word | Внедрено",
            "Прайс Excel для КП в Word: как собрать каталог | Внедрено",
        ),
    },
    "blog/lokalnye-modeli-dlya-pdf/index.html": {
        "title": (
            "Локальные модели для PDF: Qwen4, DeepSeek и Amazon Ergo | Внедрено",
            "Локальные модели для PDF: Qwen4, DeepSeek и Ergo | Внедрено",
        ),
    },
    "blog/pdf-dlya-normokontrolya/index.html": {
        "title": (
            "Как подготовить PDF-чертёж к автоматическому нормоконтролю | Внедрено",
            "Как подготовить PDF-чертёж к нормоконтролю | Внедрено",
        ),
    },
    "blog/priemka-pilota-normokontrolya/index.html": {
        "title": (
            "Как принять пилот нормоконтроля: два отчёта на одном комплекте | Внедрено",
            "Как принять пилот нормоконтроля: два отчёта | Внедрено",
        ),
    },
    "blog/skolko-stoit-vnedrenie-ii/index.html": {
        "title": (
            "Сколько стоит внедрение ИИ на предприятии: бюджет и этапы | Внедрено",
            "Сколько стоит внедрение ИИ на предприятии | Внедрено",
        ),
    },
    "blog/trudoemkost-partii-po-operaciyam/index.html": {
        "title": (
            "Как рассчитать трудоёмкость партии по операциям: пример на 20 деталях | Внедрено",
            "Трудоёмкость партии по операциям: пример расчёта | Внедрено",
        ),
    },
    "blog/zakaz-v-1c-bez-dubley/index.html": {
        "title": (
            "Как не создать второй заказ в 1С, если первый запрос завис | Внедрено",
            "Заказ в 1С завис: как не создать дубль | Внедрено",
        ),
    },
    "blog/zakaz-v-1c-iz-pisma-i-pdf/index.html": {
        "title": (
            "Как перенести заявку из письма и PDF в 1С, если данные расходятся | Внедрено",
            "Заявка из письма и PDF в 1С: сверка данных | Внедрено",
        ),
    },
    "faq/index.html": {
        "title": (
            "Внедрение ИИ: вопросы и ответы — стоимость, сроки, данные | Внедрено",
            "Вопросы о внедрении ИИ: сроки, стоимость, данные | Внедрено",
        ),
    },
    "goroda/index.html": {
        "title": (
            "Внедрение ИИ в Беларуси — Брест, Минск, Гомель, Витебск, Гродно, Могилёв",
            "Внедрение ИИ в Беларуси — Брест, Минск, Гомель | Внедрено",
        ),
    },
    "kontakty/index.html": {
        "desc": (
            "Свяжитесь с «Внедрено»: телефон +375 33 665-4850, e-mail info@vnedreno.by, Telegram @nazarforce. Штаб в Бресте, работаем по всей Беларуси. Ответ по существу, без колл-центра.",
            "«Внедрено»: телефон +375 33 665-4850, e-mail info@vnedreno.by, Telegram @nazarforce. Штаб в Бресте, работаем по Беларуси. Ответ по существу, без колл-центра.",
        ),
    },
    "o-nas/index.html": {
        "desc": (
            "«Внедрено» — команда инженеров из Бреста. Встраиваем ИИ в учёт, документы, производство и продажи: аудит, пилот с замером результата, локальное развёртывание и передача решения предприятию.",
            "«Внедрено» — команда инженеров из Бреста. Встраиваем ИИ в учёт, документы, производство и продажи: аудит, пилот с замером результата, локальное развёртывание.",
        ),
    },
    "resheniya/index.html": {
        "title": (
            "Сценарии внедрения ИИ по категориям — 70 сценариев | Внедрено",
            "Сценарии внедрения ИИ: 70 задач в 7 категориях | Внедрено",
        ),
        "desc": (
            "70 сценариев ИИ для предприятия в 7 категориях: машиностроение, производство, логистика, архивы, учёт и 1С, продажи, ИТ и digital. Девять примеров для оценки: какой результат даёт сценарий и как проверить его на пилоте.",
            "70 сценариев ИИ в 7 категориях: машиностроение, производство, логистика, архивы, учёт и 1С, продажи, ИТ. Девять примеров: результат и проверка на пилоте.",
        ),
    },
    "vnedrenie-ii-na-predpriyatii/index.html": {
        "desc": (
            "Внедряем ИИ в процессы предприятия: учёт и 1С, документы, производство, продажи. Аудит, пилот на согласованных данных, NDA и локальный контур. Брест, Минск, Гомель, Витебск, Гродно, Могилёв и вся Беларусь.",
            "Внедряем ИИ в процессы предприятия: учёт и 1С, документы, производство, продажи. Аудит, пилот на ваших данных, NDA и локальный контур. Работаем по Беларуси.",
        ),
    },
}


def check_meta_lengths():
    errors = []
    for rel, fields in META.items():
        if "title" in fields and len(fields["title"][1]) > 60:
            errors.append(f"title too long ({len(fields['title'][1])}): {rel}")
        if "desc" in fields and len(fields["desc"][1]) > 160:
            errors.append(f"desc too long ({len(fields['desc'][1])}): {rel}")
    if errors:
        raise SystemExit("\n".join(errors))


def patch_meta():
    for rel, fields in META.items():
        path = SITE / rel
        html = path.read_text(encoding="utf-8")
        for kind, (old, new) in fields.items():
            count = html.count(old)
            if count == 0:
                if html.count(new) == 0:
                    raise SystemExit(f"[meta] ни старой, ни новой строки: {rel} {kind}")
                continue  # уже пропатчено
            html = html.replace(old, new)
            print(f"  meta {rel}: {kind} x{count}")
        path.write_text(html, encoding="utf-8")
        changed.add(rel)


# ------------------------------------------------------- 2. related links
RELATED_ITEM = (
    '<a class="related__link" href="{href}"><span><span class="related__badge mono">{badge}</span>'
    '<span class="related__name">{name}</span></span><svg class="icon icon--sm" viewBox="0 0 24 24" '
    'fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" '
    'aria-hidden="true" focusable="false"><path d="M7 17 17 7"></path><path d="M8 7h9v9"></path></svg></a>'
)

CITIES = {
    "brest": ("Локально · Брест и область", "ИИ в Бресте"),
    "minsk": ("Город · Минск и Минская область", "ИИ в Минске"),
    "gomel": ("Город · Гомель и область", "ИИ в Гомеле"),
    "vitebsk": ("Город · Витебск и область", "ИИ в Витебске"),
    "grodno": ("Город · Гродно и область", "ИИ в Гродно"),
    "mogilev": ("Город · Могилёв и область", "ИИ в Могилёве"),
}

BLOG = {
    "normokontrol-eskd-ii": ("Статья · Документация", "Нормоконтроль и ИИ"),
    "pdf-dlya-normokontrolya": ("Практикум · Документация", "PDF для нормоконтроля"),
    "priemka-pilota-normokontrolya": ("Практикум · Документация", "Приёмка нормоконтроля"),
    "revizii-chertezhej-dlya-ceha": ("Практикум · Документация", "Ревизии чертежей"),
    "ii-dlya-konstruktorskogo-byuro": ("Статья · Конструкторское бюро", "ИИ для КБ"),
    "elektronnyj-arhiv-chertezhej": ("Статья · Архив", "Электронный архив чертежей"),
    "ii-v-1c-scenarii": ("Статья · 1С и учёт", "ИИ в 1С"),
    "zakaz-v-1c-bez-dubley": ("Практикум · Интеграции", "Заказы без дублей"),
    "zakaz-v-1c-iz-pisma-i-pdf": ("Практикум · 1С и продажи", "Заказ из письма и PDF"),
    "avtomatizaciya-otdela-prodazh-ii": ("Статья · Продажи", "ИИ в отделе продаж"),
    "katalog-dlya-kp-v-word": ("Практикум · Продажи", "Каталог для КП в Word"),
    "skolko-stoit-vnedrenie-ii": ("Статья · Бюджет", "Сколько стоит внедрение ИИ"),
    "kak-izmerit-effekt-avtomatizacii": ("Практикум · Внедрение", "Эффект автоматизации"),
    "trudoemkost-partii-po-operaciyam": ("Практикум · Нормирование", "Трудоёмкость партии"),
    "kak-vnedrit-ii-na-proizvodstve": ("Статья · Производство", "План внедрения ИИ"),
    "vnedrenie-ii-na-zavode": ("Статья · Внедрение", "Пилот ИИ на заводе"),
    "ii-dlya-malogo-biznesa-brest": ("Статья · Малый бизнес", "ИИ для малого бизнеса"),
    "hermes-openclaw-agent-dlya-zayavok": ("Практикум · Локальный ИИ", "Hermes и OpenClaw"),
    "lokalnye-modeli-dlya-pdf": ("Практикум · Локальный ИИ", "Локальные модели для PDF"),
}

GROUPS = [
    [  # документация и КБ
        "normokontrol-eskd-ii",
        "pdf-dlya-normokontrolya",
        "priemka-pilota-normokontrolya",
        "revizii-chertezhej-dlya-ceha",
        "ii-dlya-konstruktorskogo-byuro",
        "elektronnyj-arhiv-chertezhej",
        "lokalnye-modeli-dlya-pdf",
    ],
    [  # 1С, заявки, продажи
        "ii-v-1c-scenarii",
        "zakaz-v-1c-bez-dubley",
        "zakaz-v-1c-iz-pisma-i-pdf",
        "avtomatizaciya-otdela-prodazh-ii",
        "katalog-dlya-kp-v-word",
        "hermes-openclaw-agent-dlya-zayavok",
    ],
    [  # экономика внедрения
        "skolko-stoit-vnedrenie-ii",
        "kak-izmerit-effekt-avtomatizacii",
        "trudoemkost-partii-po-operaciyam",
        "kak-vnedrit-ii-na-proizvodstve",
        "vnedrenie-ii-na-zavode",
        "ii-dlya-malogo-biznesa-brest",
    ],
]

MAX_RELATED = 7


def insert_related(html, item_html):
    """Вставляет элемент в конец .related__list (первый related после class="related")."""
    i = html.find('class="related"')
    if i < 0:
        return None
    j = html.find('<div class="related__list">', i)
    if j < 0:
        return None
    k = html.find("</div></section>", j)
    if k < 0:
        return None
    return html[:k] + item_html + html[k:]


def related_section(html):
    i = html.find('class="related"')
    if i < 0:
        return ""
    k = html.find("</section>", i)
    return html[i:k]


def patch_cities():
    for city in CITIES:
        path = SITE / f"ai-dlya-biznesa-{city}/index.html"
        html = path.read_text(encoding="utf-8")
        section = related_section(html)
        existing = set(re.findall(r'href="([^"]+)"', section))
        added = []
        for other, (badge, name) in CITIES.items():
            href = f"/ai-dlya-biznesa-{other}/"
            if other == city or href in existing:
                continue
            item = RELATED_ITEM.format(href=href, badge=badge, name=name)
            html2 = insert_related(html, item)
            if html2 is None:
                raise SystemExit(f"[cities] нет .related на {path}")
            html = html2
            existing.add(href)
            added.append(other)
        if added:
            path.write_text(html, encoding="utf-8")
            changed.add(f"ai-dlya-biznesa-{city}/index.html")
            print(f"  cities {city}: +{', '.join(added)}")


def patch_blog():
    for slug in BLOG:
        path = SITE / f"blog/{slug}/index.html"
        html = path.read_text(encoding="utf-8")
        peers = []
        for group in GROUPS:
            if slug in group:
                for p in group:
                    if p != slug and p not in peers:
                        peers.append(p)
        section = related_section(html)
        existing_related = set(re.findall(r'href="/blog/([a-z0-9-]+)/"', section))
        linked_anywhere = set(re.findall(r'href="/blog/([a-z0-9-]+)/"', html))
        related_count = section.count('class="related__link"')
        added = []
        for p in peers:
            if p in linked_anywhere or related_count >= MAX_RELATED:
                continue
            badge, name = BLOG[p]
            item = RELATED_ITEM.format(href=f"/blog/{p}/", badge=badge, name=name)
            html2 = insert_related(html, item)
            if html2 is None:
                raise SystemExit(f"[blog] нет .related на {path}")
            html = html2
            linked_anywhere.add(p)
            related_count += 1
            added.append(p)
        if added:
            path.write_text(html, encoding="utf-8")
            changed.add(f"blog/{slug}/index.html")
            print(f"  blog {slug}: +{len(added)} ({', '.join(a[:26] for a in added)})")


# ------------------------------------------------- 3. homepage edits
def patch_home_geo_links():
    path = SITE / "index.html"
    html = path.read_text(encoding="utf-8")
    anchor = '<div class="brest__actions" data-reveal="true" style="--reveal-delay:180ms">'
    if html.count(anchor) != 1:
        raise SystemExit("[home] brest actions anchor not found")
    links = " · ".join(
        f'<a href="/ai-dlya-biznesa-{slug}/" style="text-decoration:underline;text-underline-offset:3px">{name}</a>'
        for slug, name in [
            ("brest", "Брест"),
            ("minsk", "Минск"),
            ("gomel", "Гомель"),
            ("vitebsk", "Витебск"),
            ("grodno", "Гродно"),
            ("mogilev", "Могилёв"),
        ]
    )
    block = (
        '<p class="brest__lede" data-reveal="true" style="--reveal-delay:150ms">'
        f"Города на карте: {links}</p>"
    )
    if "Города на карте:" in html:
        return
    html = html.replace(anchor, block + anchor)
    path.write_text(html, encoding="utf-8")
    changed.add("index.html")
    print("  home: +city links in brest section")


def patch_home_sol_card():
    path = SITE / "index.html"
    html = path.read_text(encoding="utf-8")
    marker = 'class="sol-card__link">Разобрать на моём участке'
    i = html.find(marker)
    if i < 0:
        raise SystemExit("[home] sol-card link not found")
    end = html.find("</a>", i) + 4
    if 'href="/ii-v-1c/" class="sol-card__link"' in html[i:end + 200]:
        return
    svg = (
        '<svg class="icon icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" '
        'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'
        '<path d="M4 12h15"></path><path d="m13 6 6 6-6 6"></path></svg>'
    )
    more = f'<a href="/ii-v-1c/" class="sol-card__link">Подробнее об услуге{svg}</a>'
    html = html[:end] + more + html[end:]
    path.write_text(html, encoding="utf-8")
    changed.add("index.html")
    print("  home: +sol-card service link")


# ------------------------------------------------- 4. JS chunks
SLIDE_HREFS = {
    "gost": "/normokontrol/",
    "c1": "/ii-v-1c/",
    "labor": "/raschet-trudoyomkosti/",
    "archive": "/elektronnyj-arhiv/",
    "kp": "/avtomatizaciya-kp/",
}


def new_hash_name(name):
    stem, ext = name.rsplit(".", 1)
    base = stem.rstrip("_-")
    base = re.sub(r"\.[A-Za-z0-9_-]{8}$", "", stem)
    data = (SITE / "assets" / name).read_bytes()
    h = base64.urlsafe_b64encode(hashlib.sha256(data).digest()).decode()[:8]
    return f"{base}.{h}.{ext}"


def patch_js():
    assets = SITE / "assets"
    content = assets / "content.DPCU6ZZa.js"
    solutions = assets / "Solutions.BWixNtsU.js"

    c = content.read_text(encoding="utf-8")
    for sid, href in SLIDE_HREFS.items():
        needle = "{id:`" + sid + "`,tab:"
        if "href:`" + href + "`,tab:" in c:
            continue
        if c.count(needle) != 1:
            raise SystemExit(f"[js] slide {sid} anchor count != 1")
        c = c.replace(needle, "{id:`" + sid + "`,href:`" + href + "`," + "tab:")
        print(f"  js content: slide {sid} -> {href}")
    content.write_text(c, encoding="utf-8")

    s = solutions.read_text(encoding="utf-8")
    anchor = (
        "(0,m.jsxs)(`a`,{href:`#contact`,className:`sol-card__link`,children:["
        "`Разобрать на моём участке`,(0,m.jsx)(u,{className:`icon icon--sm`})]})"
    )
    if "S.href?" not in s:
        if s.count(anchor) != 1:
            raise SystemExit("[js] solutions anchor count != 1")
        extra = (
            ",...(S.href?[(0,m.jsxs)(`a`,{href:S.href,className:`sol-card__link`,children:"
            "[`Подробнее об услуге`,(0,m.jsx)(u,{className:`icon icon--sm`})]},`more`)]:[])"
        )
        s = s.replace(anchor, anchor + extra)
        solutions.write_text(s, encoding="utf-8")
        print("  js solutions: +service link render")
    else:
        print("  js solutions: already patched")

    # переименование изменившихся чанков по content hash + обновление ссылок
    renames = {}
    for old in (content, solutions):
        new = new_hash_name(old.name)
        if new != old.name:
            renames[old.name] = new
    for old_name, new_name in renames.items():
        (assets / old_name).rename(assets / new_name)
        print(f"  asset rename: {old_name} -> {new_name}")
    if renames:
        for f in list(SITE.rglob("*.js")) + list(SITE.rglob("*.html")):
            t = f.read_text(encoding="utf-8")
            t2 = t
            for old_name, new_name in renames.items():
                t2 = t2.replace(old_name, new_name)
            if t2 != t:
                f.write_text(t2, encoding="utf-8")
                if f.suffix == ".html":
                    changed.add(str(f.relative_to(SITE)).replace("\\", "/"))


# ------------------------------------------------- 5. sitemap + build.json
def patch_sitemap():
    path = SITE / "sitemap.xml"
    xml = path.read_text(encoding="utf-8")

    def repl(m):
        loc = m.group(1)
        rel = loc.replace("https://vnedreno.by/", "")
        rel = "index.html" if rel == "" else rel + "index.html"
        lastmod = m.group(2)
        if rel in changed and lastmod != TODAY:
            return m.group(0).replace(f"<lastmod>{lastmod}</lastmod>", f"<lastmod>{TODAY}</lastmod>")
        return m.group(0)

    xml2 = re.sub(
        r"<url>\s*<loc>([^<]+)</loc>\s*<lastmod>([^<]+)</lastmod>.*?</url>",
        repl,
        xml,
        flags=re.S,
    )
    path.write_text(xml2, encoding="utf-8")
    n = len(re.findall(f"<lastmod>{TODAY}</lastmod>", xml2)) - len(re.findall(f"<lastmod>{TODAY}</lastmod>", xml))
    print(f"  sitemap: lastmod updated on {max(n, 0)} urls")

    bj = SITE / "build.json"
    data = json.loads(bj.read_text(encoding="utf-8"))
    data["builtAt"] = "2026-12-17T06:00:00.000Z"
    data["seoPatch"] = "2026-12-17"
    bj.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


# ------------------------------------------------- 6. cache headers
def write_cache_htaccess():
    rule = (
        "<IfModule mod_headers.c>\n"
        '  Header set Cache-Control "public, max-age=31536000, immutable"\n'
        "</IfModule>\n"
    )
    for d in ("assets", "fonts"):
        (SITE / d / ".htaccess").write_text(rule, encoding="utf-8")
    print("  cache: assets/.htaccess, fonts/.htaccess")


def main():
    check_meta_lengths()
    print("1) meta")
    patch_meta()
    print("2) cities")
    patch_cities()
    print("3) blog")
    patch_blog()
    print("4) home")
    patch_home_geo_links()
    patch_home_sol_card()
    print("5) js")
    patch_js()
    print("6) sitemap")
    patch_sitemap()
    print("7) cache")
    write_cache_htaccess()
    print("changed pages:", len(changed))


if __name__ == "__main__":
    main()
