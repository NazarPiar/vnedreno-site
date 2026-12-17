# -*- coding: utf-8 -*-
"""Boost /ai-dlya-biznesa-brest/ for the query «ИИ Брест» (idempotent)."""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LIVE = ROOT / "vnedreno-live"

TITLE = "ИИ в Бресте — внедрение для бизнеса и предприятий | Внедрено"
DESC = "ИИ Брест: внедрение для бизнеса и предприятий — нормоконтроль, заявки в 1С, КП, архив, Telegram-боты. Пилот на ваших данных, выезд по области."
KEYWORDS = ("ИИ Брест, ИИ в Бресте, внедрение ИИ Брест, внедрение искусственного интеллекта Брест, "
            "искусственный интеллект Брест, ИИ для бизнеса Брест, автоматизация предприятия Брест, "
            "ИИ Брестская область, ИИ в 1С Брест, нормоконтроль Брест, электронный архив Брест, "
            "автоматизация производства Брест, разработка ИИ Брест")
H1 = "ИИ в Бресте: внедрение для бизнеса и предприятий"
LEAD = ("Внедрение ИИ в Бресте для предприятий и бизнеса: команда базируется здесь. "
        "Начнём с удалённого разбора за 30 минут или согласуем выезд на площадку.")
PAGE_URL = "https://vnedreno.by/ai-dlya-biznesa-brest/"

CHECK_SVG = ('<svg class="icon icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" '
             'stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" '
             'focusable="false"><path d="m5 12.5 4.5 4.5L19 7"></path></svg>')
ARROW_SVG = ('<svg class="icon icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" '
             'stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" '
             'focusable="false"><path d="M7 17 17 7"></path><path d="M8 7h9v9"></path></svg>')
PLUS_SVG = ('<svg class="icon icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" '
            'stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" '
            'focusable="false"><path d="M12 5v14M5 12h14"></path></svg>')


def li(bold, link_html):
    return f'<li>{CHECK_SVG}<span><b>{bold}<!-- -->: </b>{link_html}</span></li>'


PROSE = (
    '<div class="prose">'
    '<section class="prose__section" id="where"><h2>Что можно проверить на пилоте</h2>'
    '<p>Пилот в Бресте начинается с одного процесса, где сотрудники тратят время на рутину. '
    'Не нужно останавливать работу предприятия или менять учётную систему: проверяем сценарий '
    'на согласованной выборке и сравниваем результат «до» и «после».</p>'
    '<ul class="prose__list prose__links">'
    + li('Конструкторскому отделу', '<a href="/normokontrol/">Проверка комплекта чертежей и спецификаций</a>')
    + li('Учёту', '<a href="/ii-v-1c/">Подготовка черновика заявки в 1С</a>')
    + li('Продажам', '<a href="/avtomatizaciya-kp/">Сборка черновика КП из позиций каталога</a>')
    + '</ul></section>'
    '<section class="prose__section" id="industries"><h2>Типовые задачи предприятий Бреста</h2>'
    '<p>В Бресте и области ИИ нужен не «для галочки», а для конкретных участков, где теряется время:</p>'
    '<ul class="prose__list">'
    '<li><span><b>Машиностроение и металлообработка:</b> нормоконтроль конструкторской документации '
    'по ЕСКД, расчёт трудоёмкости партии, электронный архив чертежей и ревизий.</span></li>'
    '<li><span><b>Торговля и опт:</b> черновики заявок в 1С из писем и PDF, коммерческие предложения '
    'из каталога, контроль дублей.</span></li>'
    '<li><span><b>Логистика и транспорт:</b> разбор сопроводительных документов, статусы рейсов, '
    'уведомления в Telegram.</span></li>'
    '<li><span><b>Строительство и проектирование:</b> проверка комплектов документации, подготовка КП '
    'и смет по шаблонам.</span></li>'
    '<li><span><b>Пищевая промышленность и производство:</b> заявки, рекламации, сводки по загрузке '
    'и выпуску.</span></li>'
    '<li><span><b>Малый бизнес и услуги:</b> Telegram-бот для заявок, сайт с формой обращения, ответы '
    'ассистента по типовым вопросам.</span></li>'
    '</ul></section>'
    '<section class="prose__section" id="directions"><h2>Направления внедрения ИИ в Бресте</h2>'
    '<p>Выберите направление, которое ближе к вашему процессу: на странице услуги описано, что '
    'проверяется на пилоте и какие данные понадобятся.</p>'
    '<ul class="prose__list prose__links">'
    + li('Документация', '<a href="/normokontrol/">нормоконтроль по ЕСКД</a> и '
         '<a href="/elektronnyj-arhiv/">электронный архив чертежей</a>')
    + li('Учёт и продажи', '<a href="/ii-v-1c/">ИИ в 1С</a> и '
         '<a href="/avtomatizaciya-kp/">автоматизация КП</a>')
    + li('Производство', '<a href="/raschet-trudoyomkosti/">расчёт трудоёмкости</a>')
    + li('Клиенты', '<a href="/telegram-boty-brest/">Telegram-боты для бизнеса</a> и '
         '<a href="/razrabotka-sajtov-brest/">разработка сайтов в Бресте</a>')
    + li('Под ключ', '<a href="/vnedrenie-ii-na-predpriyatii/">внедрение ИИ на предприятии</a>')
    + '</ul></section>'
    '<section class="prose__section" id="pilot"><h2>С чего начать и как проходит пилот</h2>'
    '<p>Выберите один процесс и опишите, где теряется время. Для первого обсуждения не нужны рабочие '
    'файлы и доступы — достаточно созвона на 30 минут.</p>'
    '<ol class="prose__list">'
    '<li><span><b>Разбор процесса.</b> Смотрим, откуда приходят данные, кто проверяет результат '
    'и где возникают ошибки.</span></li>'
    '<li><span><b>Выборка и критерий.</b> Согласуем, на каких документах или заявках проверяем '
    'сценарий и что считаем успехом.</span></li>'
    '<li><span><b>Пилот.</b> Собираем работающий прототип и готовим отчёт «до/после» с ошибками '
    'и ограничениями.</span></li>'
    '<li><span><b>Решение.</b> Подключать к рабочей системе, дорабатывать или оставить процесс '
    'как есть — решает предприятие.</span></li>'
    '</ol>'
    '<p>Срок пилота зависит от объёма выборки, числа правил и интеграций; его фиксируем в смете '
    'до старта. Если результат не достигает критерия приёмки, переходить к интеграции не требуется.</p>'
    '</section>'
    '<section class="prose__section" id="local"><h2>Выезд по Брестской области и удалённая работа</h2>'
    '<p>Команда находится в Бресте, поэтому выезд на площадку в городе и рядом согласуем быстро. '
    'Для предприятий Барановичей, Пинска, Кобрина, Берёзы, Ивацевичей, Пружан, Лунинца, Жабинки, '
    'Каменца, Малориты и других районов области формат обсуждаем отдельно: выезд или удалённый старт.</p>'
    '<p>Для предприятий из других областей действуют те же услуги: аудит и пилот можно провести '
    'удалённо, а выезд — по согласованию. Удалённый формат часто позволяет начать быстрее и дешевле: '
    'на первом этапе не нужны командировки.</p></section>'
    '<section class="prose__section" id="security"><h2>Данные, NDA и контур обработки</h2>'
    '<p>До передачи документов согласуем, где хранятся файлы, кто имеет доступ и где выполняется '
    'обработка. NDA подписываем до начала работ; работаем по договору с актами и закрывающими '
    'документами для белорусской бухгалтерии.</p>'
    '<p>Для пилота можно использовать обезличенную выборку или копию данных. Если требования '
    'предприятия запрещают внешнюю обработку, обсуждаем локальный контур: развёртывание на сервере '
    'заказчика или в закрытом облаке. ИИ не заменяет 1С, PDM или CAD — он работает рядом и готовит '
    'черновики, а финальное решение остаётся за сотрудником.</p></section>'
    '<section class="prose__section" id="price"><h2>Как оцениваем стоимость</h2>'
    '<p>Бюджет пилота считаем для одного сценария: аудит процесса, прототип на согласованной '
    'выборке и отчёт «до/после». Интеграция с рабочими системами, лицензии, оборудование и поддержка '
    'оцениваются отдельно и указываются в смете.</p>'
    '<p>На стоимость влияют объём и качество данных, число интеграций, требования к контуру '
    'и сложность правил. Оплата поэтапная; в смете фиксируем результат, границы работ, срок '
    'и критерий приёмки.</p>'
    '<ul class="prose__list prose__links">'
    + li('Смета', '<a href="/ceny/">Что входит в пилот и что оценивается отдельно</a>')
    + li('Бюджет', '<a href="/blog/skolko-stoit-vnedrenie-ii/">Сколько стоит внедрение ИИ на предприятии</a>')
    + '</ul></section>'
    '</div>'
)

FAQ = [
    ("Где находится команда и приедете ли вы на предприятие в Бресте?",
     "Штаб находится в Бресте. Выезд на площадку в городе и Брестской области согласуем с вашей "
     "командой; для других регионов возможен удалённый старт или выезд по договорённости."),
    ("С какими задачами ИИ вы работаете в Бресте?",
     "Нормоконтроль конструкторской документации, заявки и отчёты в 1С, черновики КП, электронный "
     "архив чертежей, расчёт трудоёмкости, Telegram-боты, сайты и компьютерное зрение. Для пилота "
     "выбираем один процесс."),
    ("Нужны ли рабочие файлы для первого разбора?",
     "Нет. Для начала достаточно описать процесс и где теряется время. Выборку для пилота, NDA "
     "и место обработки данных согласуем отдельно — можно использовать обезличенные данные или копию."),
    ("Сколько длится и сколько стоит пилот?",
     "Срок и смета зависят от объёма выборки, качества данных, числа интеграций и требований "
     "к контуру. Смету с критерием приёмки фиксируем до старта; если пилот не подтвердил эффект, "
     "переходить к интеграции не требуется."),
    ("Можно ли внедрить ИИ без передачи данных наружу?",
     "Да. Обсуждаем локальный контур: развёртывание на сервере предприятия или в закрытом облаке. "
     "NDA подписываем до начала работ, обработку и доступы фиксируем в договоре."),
    ("Работаете ли вы с небольшим бизнесом в Бресте?",
     "Да. Для небольшой компании старт обычно проще: Telegram-бот, черновики КП, заявки в 1С или "
     "сайт с формой обращения. Пилот масштабируется по мере подтверждения эффекта."),
]


def faq_html():
    items = []
    for i, (q, a) in enumerate(FAQ):
        opened = ' open=""' if i == 0 else ''
        items.append(
            f'<details class="faq__item" name="faq-ai-dlya-biznesa-brest"{opened}>'
            f'<summary><span class="faq__q">{q}</span>'
            f'<span class="faq__icon" aria-hidden="true">{PLUS_SVG}</span></summary>'
            f'<div class="faq__a"><p>{a}</p></div></details>'
        )
    return ('<section class="subfaq" aria-label="Частые вопросы">'
            '<h2 class="subfaq__title">Частые вопросы</h2>'
            f'<div class="faq__list">{"".join(items)}</div></section>')


TOC = (
    '<ol class="toc__list">'
    '<li><a href="#where"><span class="mono">01</span>Что можно проверить на пилоте</a></li>'
    '<li><a href="#industries"><span class="mono">02</span>Типовые задачи предприятий Бреста</a></li>'
    '<li><a href="#directions"><span class="mono">03</span>Направления внедрения ИИ</a></li>'
    '<li><a href="#pilot"><span class="mono">04</span>С чего начать и как проходит пилот</a></li>'
    '<li><a href="#local"><span class="mono">05</span>Выезд по области и удалённая работа</a></li>'
    '<li><a href="#security"><span class="mono">06</span>Данные, NDA и контур</a></li>'
    '<li><a href="#price"><span class="mono">07</span>Как оцениваем стоимость</a></li>'
    '</ol>'
)

NEW_RELATED = [
    ("/blog/ii-dlya-malogo-biznesa-brest/", "Блог · Малый бизнес", "ИИ для малого бизнеса в Бресте"),
    ("/blog/kak-vnedrit-ii-na-proizvodstve/", "Блог · Производство", "Как внедрить ИИ на производстве"),
    ("/blog/vnedrenie-ii-na-zavode/", "Блог · Внедрение", "Пилот ИИ на заводе: план на четыре недели"),
    ("/blog/skolko-stoit-vnedrenie-ii/", "Блог · Бюджет", "Сколько стоит внедрение ИИ"),
    ("/telegram-boty-brest/", "Услуга · Боты и автоматизация", "Telegram-боты в Бресте"),
    ("/razrabotka-sajtov-brest/", "Услуга · Сайты и порталы", "Разработка сайтов в Бресте"),
]


def related_html(existing_hrefs):
    out = []
    for href, badge, name in NEW_RELATED:
        if href in existing_hrefs:
            continue
        out.append(
            f'<a class="related__link" href="{href}"><span>'
            f'<span class="related__badge mono">{badge}</span>'
            f'<span class="related__name">{name}</span></span>{ARROW_SVG}</a>'
        )
    return "".join(out)


def patch_brest():
    p = LIVE / "ai-dlya-biznesa-brest" / "index.html"
    h = p.read_text(encoding="utf-8")
    if PAGE_URL + "#faq" in h:
        print("brest already boosted")
        return False
    orig = h

    def rep(old, new):
        nonlocal h
        assert h.count(old) in (1, 2), f"count={h.count(old)} for {old[:70]!r}"
        h = h.replace(old, new)

    rep("<title>Внедрение ИИ для бизнеса в Бресте | Внедрено</title>", f"<title>{TITLE}</title>")
    rep('content="Внедрение ИИ для бизнеса в Бресте | Внедрено"', 'content="' + TITLE + '"')
    old_desc = ("Внедрение ИИ и автоматизация для предприятий Бреста и области: нормоконтроль, работа "
                "с заявками в 1С, подготовка КП. Выезд по согласованию или удалённый разбор.")
    assert h.count(old_desc) == 5, h.count(old_desc)
    h = h.replace(old_desc, DESC)
    rep('<meta name="keywords" content="', '<meta name="keywords" content="' + KEYWORDS + '"><meta name="x-old-keywords" content="')
    # drop the old keywords payload entirely
    h = re.sub(r'<meta name="x-old-keywords" content=".*?">', '', h, count=1, flags=re.S)
    rep('<h1 class="subhero__title">Внедрение ИИ для бизнеса в Бресте</h1>', f'<h1 class="subhero__title">{H1}</h1>')
    old_lead = ("Команда базируется в Бресте. Для предприятий Бреста и области можем начать с удалённого "
                "разбора или согласовать выезд на площадку.")
    rep(f'<p class="subhero__lead">{old_lead}</p>', f'<p class="subhero__lead">{LEAD}</p>')

    # prose + FAQ
    s = h.index('<div class="prose">')
    marker = '</div><section class="related"'
    e = h.index(marker, s) + len('</div>')
    h = h[:s] + PROSE + faq_html() + h[e:]

    # toc
    ts = h.index('<ol class="toc__list">')
    te = h.index('</ol>', ts) + len('</ol>')
    h = h[:ts] + TOC + h[te:]

    # related links
    rs = h.index('<section class="related"')
    re_ = h.index('</div></section></div><aside class="article-aside">', rs)
    hrefs = set(re.findall(r'href="(/[^"]+)"', h[rs:re_]))
    h = h[:re_] + related_html(hrefs) + h[re_:]

    # JSON-LD
    m = re.search(r'(<script type="application/ld\+json">)(.*?)(</script>)', h, re.S)
    data = json.loads(m.group(2))
    graph = data["@graph"]
    by_type = {n["@type"]: n for n in graph}
    org = by_type["Organization"]
    webpage = by_type["WebPage"]
    webpage["name"] = TITLE
    webpage["description"] = DESC
    webpage["dateModified"] = "2026-12-17T12:00:00+03:00"
    webpage["about"] = {"@id": PAGE_URL + "#service"}
    webpage["mainEntity"] = {"@id": PAGE_URL + "#faq"}
    service = by_type["Service"]
    service["name"] = "Внедрение ИИ в Бресте для бизнеса и предприятий"
    service["description"] = DESC
    service["areaServed"] = [
        {"@type": "City", "name": "Брест"},
        {"@type": "City", "name": "Барановичи"},
        {"@type": "City", "name": "Пинск"},
        {"@type": "City", "name": "Кобрин"},
        {"@type": "City", "name": "Берёза"},
        {"@type": "AdministrativeArea", "name": "Брестская область"},
        {"@type": "Country", "name": "Беларусь"},
    ]
    local = {
        "@type": ["LocalBusiness", "ProfessionalService"],
        "@id": PAGE_URL + "#localbusiness",
        "name": "Внедрено — внедрение ИИ в Бресте",
        "description": ("Внедрение искусственного интеллекта для бизнеса и предприятий в Бресте: "
                        "нормоконтроль, 1С, КП, архив, Telegram-боты, сайты. Пилот на данных заказчика, "
                        "удалённый старт или выезд по Брестской области."),
        "url": PAGE_URL,
        "image": "https://vnedreno.by/og.png",
        "logo": {"@type": "ImageObject", "url": "https://vnedreno.by/apple-touch-icon.png",
                 "width": 180, "height": 180},
        "telephone": "+375 33 665-4850",
        "email": "info@vnedreno.by",
        "priceRange": "по смете",
        "parentOrganization": {"@id": "https://vnedreno.by/#organization"},
        "address": {"@type": "PostalAddress", "addressLocality": "Брест",
                    "addressRegion": "Брестская область", "addressCountry": "BY"},
        "geo": {"@type": "GeoCoordinates", "latitude": 52.0976, "longitude": 23.7341},
        "areaServed": service["areaServed"],
        "openingHoursSpecification": [{
            "@type": "OpeningHoursSpecification",
            "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
            "opens": "09:00", "closes": "18:00",
        }],
        "availableLanguage": ["ru"],
    }
    faq_node = {
        "@type": "FAQPage",
        "@id": PAGE_URL + "#faq",
        "mainEntity": [{
            "@type": "Question",
            "name": q,
            "acceptedAnswer": {"@type": "Answer", "text": a},
        } for q, a in FAQ],
    }
    # insert local + faq after Service
    idx = graph.index(service) + 1
    graph[idx:idx] = [local, faq_node]
    new_ld = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    h = h[:m.start(2)] + new_ld + h[m.end(2):]

    assert len(TITLE) <= 60, len(TITLE)
    assert len(DESC) <= 160, len(DESC)
    p.write_text(h, encoding="utf-8")
    print(f"brest patched: title={len(TITLE)} desc={len(DESC)} old={len(orig)} new={len(h)}")
    return True


def link_from_blog():
    p = LIVE / "blog" / "ii-dlya-malogo-biznesa-brest" / "index.html"
    h = p.read_text(encoding="utf-8")
    if PAGE_URL in h:
        print("blog already links to brest")
        return
    old = ('<p>Выберите один сценарий, где рутина самая заметная. Запустите пилот на реальных данных '
           'и посчитайте эффект в часах. Если окупается — расширяйтесь.</p>')
    add = ('<p>Если вы из Бреста или области, посмотрите отдельную страницу: '
           '<a href="/ai-dlya-biznesa-brest/">внедрение ИИ в Бресте</a> — направления, формат пилота, '
           'выезд и ответы на частые вопросы.</p>')
    assert h.count(old) == 1, h.count(old)
    h = h.replace(old, old + add)
    # related link
    anchor = '</div></section></div><aside class="article-aside">'
    i = h.index(anchor)
    js = h.rfind('<section class="related"', 0, i)
    href = ('<a class="related__link" href="/ai-dlya-biznesa-brest/"><span>'
            '<span class="related__badge mono">Город · Брест и область</span>'
            '<span class="related__name">ИИ в Бресте</span></span>' + ARROW_SVG + '</a>')
    h = h[:i] + href + h[i:]
    p.write_text(h, encoding="utf-8")
    print("blog linked:", js > 0)


def add_related(path_rel, items):
    p = LIVE / path_rel / "index.html"
    h = p.read_text(encoding="utf-8")
    anchor = '</div></section></div><aside class="article-aside">'
    if anchor not in h:
        marker = '</div></section></div>'
        print("SKIP (no aside anchor):", path_rel)
        return
    i = h.index(anchor)
    add = ""
    for href, badge, name in items:
        if f'href="{href}"' in h:
            continue
        add += (f'<a class="related__link" href="{href}"><span>'
                f'<span class="related__badge mono">{badge}</span>'
                f'<span class="related__name">{name}</span></span>{ARROW_SVG}</a>')
    if not add:
        print("related already present:", path_rel)
        return
    h = h[:i] + add + h[i:]
    p.write_text(h, encoding="utf-8")
    print("related added:", path_rel, len(add))


if __name__ == "__main__":
    patch_brest()
    link_from_blog()
    brest = ("/ai-dlya-biznesa-brest/", "Город · Брест и область", "ИИ в Бресте")
    add_related("vnedrenie-ii-na-predpriyatii", [brest])
    add_related("ceny", [brest])
    add_related("normokontrol", [brest])
    add_related("ii-v-1c", [brest])
    add_related("avtomatizaciya-kp", [brest])
