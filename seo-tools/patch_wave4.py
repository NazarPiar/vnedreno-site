"""Четвёртая волна локального SEO: ссылка на брестскую страницу в подвале всех страниц + статья про документооборот."""
from pathlib import Path
import sys
import json
import re

sys.path.insert(0, str(Path(__file__).resolve().parent))
import patch_local_seo as base
from patch_local_seo import ICON_ARROW, ICON_SM, ICON_TARGET, related_link

SITE = base.SITE
ROOT = base.ROOT
TODAY = "2026-12-17"
NOW_ISO = "2026-12-17T14:00:00+03:00"

SLUG = "avtomatizaciya-dokumentooborota-brest"
NEW_URL = f"https://vnedreno.by/blog/{SLUG}/"
NEW_ROUTE = f"/blog/{SLUG}/"
TITLE = "ИИ в документообороте: пилот в Бресте | Внедрено"
H1 = "Автоматизация документооборота в Бресте: что проверяют на пилоте"
CRUMB = "Документооборот и ИИ в Бресте"
SECTION = "Статья · Брест"
LEAD = (
    "Документооборот на предприятии — это потоки бумаг и файлов, где время уходит на поиск, перенос и сверку. "
    "Разбираем, какие участки закрывает пилот с ИИ, что остаётся за сотрудником и как измерить результат в Бресте."
)
DESC = (
    "Автоматизация документооборота на предприятии в Бресте: заявки из почты, архив сканов, нормы ЕСКД. "
    "Что закрывает пилот и как мерить эффект."
)
STALE_DESC = (
    "Автоматизация документооборота на предприятии в Бресте: заявки из почты, архив сканов, нормоконтроль, "
    "сроки согласования. Что проверяют на пилоте и как мерить эффект."
)
KEYWORDS = (
    "автоматизация документооборота Брест, ИИ с документами, распознавание сканов, электронный архив, "
    "заявки в 1С, согласование документов"
)

FOOTER_ANCHOR = '<p class="mono">География</p>'
FOOTER_LINK = '<a href="/ai-dlya-biznesa-brest/">Внедрение ИИ в Бресте</a>'


def patch_footer():
    done = 0
    skipped = 0
    for path in sorted(SITE.rglob("*.html")):
        html = path.read_text(encoding="utf-8")
        if FOOTER_ANCHOR not in html:
            continue
        if FOOTER_ANCHOR + FOOTER_LINK in html:
            skipped += 1
            continue
        html = html.replace(FOOTER_ANCHOR, FOOTER_ANCHOR + FOOTER_LINK, 1)
        path.write_text(html, encoding="utf-8")
        done += 1
    print(f"подвал: ссылка на /ai-dlya-biznesa-brest/ добавлена на {done} страницах (уже было: {skipped})")


def infographic():
    items = [
        ("01", "Потоки", "Видно, сколько документов в работу",
         "Считаем входящие заявки, договоры, первичку, КД за месяц. Без объёма непонятно, есть что автоматизировать."),
        ("02", "Источники", "Файлы лежат в понятных местах",
         "Почта, 1С, сетевой диск, мессенджер, бумага. Хаос в источниках решает часть бюджета до начала работ."),
        ("03", "Правила", "Есть эталон правильной обработки",
         "Как выглядит заполнённая заявка, какой комплект считается прошедшим нормоконтроль, что считать ошибкой."),
        ("04", "Доступы", "Определено, кому что можно",
         "Роли и права на запись, обезличивание чувствительных полей, контур обработки данных."),
        ("05", "Метрика", "Сравниваем конкретные показатели",
         "Минуты на операцию, часы поиска документа, срок согласования, доля возвратов на доработку."),
    ]
    rows = "".join(
        f'<li class="article-infographic__item"><details class="article-infographic__details">'
        f'<summary class="article-infographic__summary">'
        f'<span class="article-infographic__number" aria-hidden="true">{num}</span>'
        f'<span class="article-infographic__text"><strong>{title}</strong><span>{sub}</span></span>'
        f'<span class="article-infographic__toggle" aria-hidden="true"></span></summary>'
        f'<div class="article-infographic__detail"><p>{detail}</p></div></details></li>'
        for num, title, sub, detail in items
    )
    return (
        '<figure class="article-infographic article-infographic--checklist">'
        f'<figcaption class="article-infographic__caption"><span class="article-infographic__kind">{ICON_TARGET}'
        'Чек-лист</span><span class="article-infographic__title">Что проверить до разговора с подрядчиком</span>'
        '</figcaption>'
        f'<ul class="article-infographic__list" role="list">{rows}</ul></figure>'
    )


SECTION_DEFS = [
    ("where", "Где именно теряется время",
     [
         "В разговоры про «цифровизацию» предприятия обычно приходят с жалобой на документы: сотрудники копляют "
         "файлы, ищут нужную версию, переносят данные из письма в учётную систему и ждут согласования по почте.",
         "ИИ на таких участках забирает не решение, а подготовку: распознаёт содержимое, достаёт поля, "
         "сравнивает с эталоном и собирает черновик. Дальше документ всё равно проходит через человека.",
     ],
     {"bullets": base.bullets([
         "<b>Поиск.</b> Часы уходят на то, чтобы найти скан договора или актуальный чертёж вместо архивной версии.",
         "<b>Перенос.</b> Данные из письма, PDF и скана вручную вбивают в 1С или журнал.",
         "<b>Сверка.</b> Номера, даты, суммы, ревизии и приложения проверяют глазами и пропускают расхождения.",
         "<b>Согласование.</b> Маршрут по почте теряется, статус «на подписи» никто не знает.",
         "<b>Повторное использование.</b> Прошлые шаблоны и ответы не хранятся в поиске, каждый раз пишут заново.",
     ])}),
    ("automate", "Что автоматизируется и что остаётся за сотрудником",
     [
         "Ниже — типовые потоки брестских предприятий. Справа колонка о том, что сознательно не отдаём модели: "
         "там, где нужна ответственность за итог.",
     ],
     {"table": {
         "caption": "Потоки документов: зона ИИ и зона человека",
         "head": ["Поток", "Что делает система", "Что остаётся за человеком"],
         "rows": [
             (f'<a href="/ii-v-1c/">Входящие заявки</a>',
              "Достаёт контрагента, позиции, суммы из письма и PDF, готовит черновик документа",
              "Проверка данных, проведение, решение по скидке и отсрочке"),
             ("Договоры и первичка",
              "Распознаёт сканы, сверяет реквизиты и номер, предлагает недостающие поля",
              "Юридическая проверка условий и подписание"),
             (f'<a href="/normokontrol/">Конструкторская документация</a>',
              "Проверяет оформление по правилам ЕСКД, собирает отчёт расхождений",
              "Нормоконтроль как приёмка: решение по спорным пунктам"),
             (f'<a href="/elektronnyj-arhiv/">Архив сканов и чертежей</a>',
              "Индексирует содержимое, ищет по тексту и атрибутам, связывает версии и ревизии",
              "Отбор фонда, правила именования, вывод из оборота"),
             (f'<a href="/avtomatizaciya-kp/">Коммерческие предложения</a>',
              "Собирает черновик КП по прайсу и выбранным позициям",
              "Состав оферты, цена и отправка клиенту"),
         ],
     }}),
    ("route", "Как проходит внедрение: четыре шага",
     [],
     {"steps": [
         "Аудит потоков: считаем объёмы, смотрим источники и качество файлов, выбираем один поток для пилота.",
         "Эталон и правила: вместе с сотрудником фиксируем, какой документ считается правильным, и собираем контрольную выборку.",
         "Пилот: прототип на реальных материалах в тестовом контуре, разбор ошибок, замер «до/после».",
         "Решение: подключение к рабочей системе с правами и ролями либо остановка — с отчётом и накопленными правилами.",
     ],
      "after": [
          "Этапы и порядок оплаты описаны на странице <a href=\"/ceny/\">цены и этапы</a>. "
          "Регулярные расходы (поддержка, вычислительный контур, доработка правил) показываем отдельно от пилота.",
      ]}),
    ("local", "Локальные требования: хранение, ЭДО и доступ к данным",
     [
         "На белорусских предприятиях автоматизация документов упирается в три вещи, и их учитывают в смете, а не «потом».",
     ],
     {"bullets": base.bullets([
         "<b>Оригиналы.</b> Часть документов требует бумажного оригинала: пилот не отменяет правила хранения, "
         "он ускоряет работу с копией и поиском по ней.",
         "<b>ЭДО.</b> Если обмен уже идёт через оператора электронного документооборота, ИИ работает поверх выгрузок "
         "и прикреплённых файлов, а не заменяет систему.",
         "<b>Контур.</b> Для бухгалтерии, кадров и персональных данных чаще выбирают локальное развёртывание "
         "или обезличивание перед обращением к облачной модели.",
     ]),
      "after": [
          "Конкретные сроки хранения и состав оригиналов зависят от отрасли и учётной политики предприятия — "
          "их сверяют с бухгалтером до того, как менять порядок работы с документами.",
      ],
      "note": "Мы не меняем ваши регламенты сами по себе: сначала описываем текущий маршрут документа, "
               "и только потом решаем, какие шаги автоматизировать."}),
    ("effect", "Как мерить эффект на документообороте",
     [
         "Эффективность считают по показателям, которые снимает сам отдел, а не по «впечатлениям от нейросети».",
     ],
     {"bullets": base.bullets([
         "Минуты на обработку одного документа, от открытия письма до проведённой заявки.",
         "Часы поиска документа и доля находимых с первого запроса.",
         "Срок согласования: от подготовки до подписания, в рабочих днях.",
         "Документы с ошибками по полям, требующими заполнения, и возвраты на доработку.",
     ]),
      "after": [
          "<b>Условный пример арифметики</b>, не клиентский кейс: 250 заявок в месяц по 9 минут на перенос данных — "
          "это 37,5 часа работы. Если черновик готовит система и остаётся 4 минуты на сверку, выходит около 27 часов в месяц.",
          "Как не подменить метрику удобной — в статье <a href=\"/blog/kak-izmerit-effekt-avtomatizacii/\">"
          "как измерить эффект автоматизации</a>.",
      ]}),
    ("mistakes", "Три ошибки на старте",
     [],
     {"bullets": base.bullets([
         "Автоматизировать весь документооборот сразу: правильный ход — один поток с измеримым результатом.",
         "Начинать с оцифровки архива без задачи: пересканирование десятков тысяч листов редко окупается само по себе.",
         "Не договориться, кто правит правила после сдачи: без владельца процесса пилот через квартал разваливается.",
     ]),
      "after": [
          "Какую операцию брать первой и что спрашивать у своих за час — "
          "<a href=\"/blog/ii-dlya-malogo-biznesa-brest/\">семь сценариев ИИ для малого бизнеса в Бресте</a>.",
      ]}),
    ("start", "С чего начать",
     [
         "Опишите поток: типы документов, месячный объём, где лежат файлы и что должно получиться на выходе. "
         "По таким вводным видно, есть смысл в пилоте или вопрос решается порядком в архиве и шаблонах.",
     ],
     {"links": base.bullets([
         "<b>Город:</b> <a href=\"/ai-dlya-biznesa-brest/\">внедрение ИИ на предприятии в Бресте и области</a>",
         "<b>Старт:</b> <a href=\"/blog/ii-v-breste-pervaya-zadacha/\">с какой задачи начать внедрение ИИ в Бресте</a>",
         "<b>Смета:</b> <a href=\"/ceny/\">сколько стоит пилот и из чего складывается бюджет</a>",
     ], links=True)}),
]

FAQ = [
    ("Нужно ли сначала сканировать весь архив?",
     "Нет. Пилот начинают с активного участка — документы последних месяцев или один тип комплектов. "
     "Массовое пересканирование фонда планируют отдельно, когда поиску уже заданы правила и атрибуты."),
    ("Заменит ли ИИ делопроизводителя или нормоконтролёра?",
     "Нет. Система готовит черновик, находит расхождения и ускоряет поиск, а проведение, подпись и приёмку "
     "документа делает сотрудник. Ответственность за итог остаётся у человека."),
    ("Можно ли работать без облачных сервисов?",
     "Да. Для чувствительных потоков разворачиваем модели на сервере или рабочей станции заказчика либо "
     "обезличиваем поля перед обращением к внешней модели. Контур согласуем до передачи документов."),
    ("Что если пилот не подтвердит эффект?",
     "Это нормальный результат этапа. Вы получаете отчёт с замерами «до/после», список ограничений и "
     "рекомендацию — доработать, подключить к рабочей системе или оставить процесс как есть."),
]


def build_main():
    toc = "".join(
        f'<li><a href="#{sid}"><span class="mono">{i:02d}</span>{title}</a></li>'
        for i, (sid, title, *_) in enumerate(SECTION_DEFS, 1)
    )
    related = "".join([
        related_link("/ai-dlya-biznesa-brest/", "Город · Брест и область", "ИИ в Бресте"),
        related_link("/blog/ii-v-breste-pervaya-zadacha/", "Статья · Брест", "С какой задачи начать внедрение ИИ"),
        related_link("/elektronnyj-arhiv/", "Услуга · Документы", "Электронный архив чертежей"),
        related_link("/normokontrol/", "Услуга · Документация", "Нормоконтроль документации"),
        related_link("/ii-v-1c/", "Услуга · 1С и ERP", "ИИ в 1С"),
        related_link("/avtomatizaciya-kp/", "Услуга · Продажи", "Автоматизация КП"),
        related_link("/blog/ii-dlya-konstruktorskogo-byuro/", "Блог · КБ", "ИИ для конструкторского бюро"),
        related_link("/blog/ii-dlya-malogo-biznesa-brest/", "Блог · Малый бизнес", "ИИ для малого бизнеса в Бресте"),
    ])
    return (
        "<main id=\"main\"><article class=\"subpage subpage--article\"><div class=\"container\">"
        '<nav class="crumbs" aria-label="Хлебные крошки"><span class="crumbs__item"><a href="/">Главная</a>'
        '<span class="crumbs__sep" aria-hidden="true">/</span></span><span class="crumbs__item">'
        '<a href="/blog/">Блог</a><span class="crumbs__sep" aria-hidden="true">/</span></span>'
        f'<span class="crumbs__item"><span aria-current="page">{CRUMB}</span></span></nav>'
        '<header class="subhero">'
        '<p class="eyebrow subhero__eyebrow"><span class="eyebrow__index mono">■</span>'
        f'<span class="eyebrow__line" aria-hidden="true"></span>{SECTION}</p>'
        f'<h1 class="subhero__title">{H1}</h1>'
        f'<p class="subhero__lead">{LEAD}</p>'
        '<div class="subhero__meta mono">'
        f'<time dateTime="{TODAY}">17 декабря 2026</time><span>{base.READ_MIN} мин<!-- --> чтения</span>'
        "<span>Брест · Беларусь</span></div>"
        '<div class="subhero__actions">'
        f'<a class="btn btn--primary" href="/#contact">Обсудить документы{ICON_ARROW}</a>'
        '<a class="btn btn--ghost" href="/ai-dlya-biznesa-brest/">Услуги в Бресте</a></div></header>'
        '<div class="article-layout"><div class="article-main">'
        + infographic()
        + f'<div class="prose">{base.prose_sections()}</div>'
        '<section class="subfaq" aria-label="Частые вопросы"><h2 class="subfaq__title">Частые вопросы</h2>'
        '<div class="faq__list">' + base.faq_items() + "</div></section>"
        '<section class="related" aria-label="Смотрите также"><h2 class="related__title">Смотрите также</h2>'
        f'<div class="related__list">{related}</div></section>'
        '<section class="subcta" aria-label="Связаться"><div>'
        '<p class="eyebrow"><span class="eyebrow__index mono">→</span>'
        '<span class="eyebrow__line" aria-hidden="true"></span>Следующий шаг</p>'
        '<h2 class="subcta__title">Покажем, что даст пилот на ваших документах</h2>'
        '<p class="subcta__text">Пришлите описания потоков и месячные объёмы — предложим участок для пилота '
        'и посчитаем смету первого этапа.</p></div><div class="subcta__actions">'
        f'<a class="btn btn--primary" href="/#contact">Обсудить задачу{ICON_ARROW}</a>'
        + related_link("/ai-dlya-biznesa-brest/", "Город · Брест и область", "ИИ в Бресте")
        + "</div></section></div>"
        '<aside class="article-aside"><nav class="toc" aria-label="Содержание страницы">'
        f'<p class="toc__label mono">Содержание</p><ol class="toc__list">{toc}</ol></nav>'
        '<div class="aside-card"><p class="aside-card__label mono">Связаться</p>'
        '<a class="aside-card__link" href="mailto:info@vnedreno.by">info@vnedreno.by</a>'
        '<a class="aside-card__link" href="https://t.me/nazarforce" target="_blank" rel="noreferrer">'
        "Telegram <!-- -->@nazarforce</a>"
        '<a class="aside-card__link" href="/ai-dlya-biznesa-brest/">Внедрение ИИ в Бресте</a>'
        '<p class="aside-card__note">Ответит инженер, который ведёт проект.</p></div></aside></div></div></article></main>'
    )


def bind():
    base.SLUG = SLUG
    base.NEW_URL = NEW_URL
    base.NEW_ROUTE = NEW_ROUTE
    base.NEW_DIR = SITE / "blog" / SLUG
    base.TITLE = TITLE
    base.H1 = H1
    base.LEAD = LEAD
    base.DESC = DESC
    base.KEYWORDS = KEYWORDS
    base.SECTION = SECTION
    base.CRUMB = CRUMB
    base.NOW_ISO = NOW_ISO
    base.SECTION_DEFS = SECTION_DEFS
    base.FAQ = FAQ
    base.build_main = build_main


def read_minutes(page):
    text = page[page.index("<main"): page.index("</main>")]
    text = re.sub(r"<svg.*?</svg>", " ", text, flags=re.S)
    text = re.sub(r"<[^>]+>", " ", text)
    words = len([w for w in re.split(r"\s+", text) if len(w) > 2])
    return max(4, min(12, round(words / 160))), words


def patch_cross_links():
    """Ссылки на новую статью: брестская страница, статья про первую задачу, блог."""
    first = SITE / "blog/ii-v-breste-pervaya-zadacha/index.html"
    html = first.read_text(encoding="utf-8")
    if NEW_ROUTE not in html:
        html = html.replace(
            '<h2 class="related__title">Смотрите также</h2><div class="related__list">',
            '<h2 class="related__title">Смотрите также</h2><div class="related__list">'
            + related_link(NEW_ROUTE, "Блог · Документы", "Автоматизация документооборота в Бресте"),
            1,
        )
        note = (f'<p class="prose__note">Отдельный разбор для потока документов: '
                f'<a href="{NEW_ROUTE}">автоматизация документооборота в Бресте</a>.</p>')
        html = html.replace("</section><section class=\"related\"", "</section>" + note
                            + "<section class=\"related\"", 1)
        first.write_text(html, encoding="utf-8")
        print("статья «первая задача»: добавлены карточка и ссылка на документооборот")

    brest = SITE / "ai-dlya-biznesa-brest/index.html"
    html = brest.read_text(encoding="utf-8")
    if NEW_ROUTE not in html:
        html = html.replace(
            '<h2 class="related__title">Смотрите также</h2><div class="related__list">',
            '<h2 class="related__title">Смотрите также</h2><div class="related__list">'
            + related_link(NEW_ROUTE, "Блог · Документы", "Автоматизация документооборота в Бресте"),
            1,
        )
        brest.write_text(html, encoding="utf-8")
        print("страница «ИИ в Бресте»: карточка на статью о документообороте")


def patch_blog_index():
    path = SITE / "blog/index.html"
    html = path.read_text(encoding="utf-8")
    if f'href="{NEW_ROUTE}"' in html:
        return
    card = (
        f'<a class="child-card" href="{NEW_ROUTE}" data-spot="true">'
        '<span class="child-card__badge mono">Статья · Брест</span>'
        f'<span class="child-card__title">{H1}</span>'
        '<span class="child-card__text">Какие потоки документов закрывает пилот, что остаётся за сотрудником, '
        'как учесть оригиналы и ЭДО и по каким показателям мерить эффект.</span>'
        f'<span class="child-card__foot"><span class="mono">17 декабря 2026 · {base.READ_MIN} мин</span>{ICON_SM}</span></a>'
    )
    anchor = '<div class="child-grid child-grid--blog">'
    base.check(html, anchor, 1, "blog grid", literal=True)
    html = html.replace(anchor, anchor + card, 1)
    entry = (
        f'{{"@type":"BlogPosting","@id":"{NEW_URL}article","headline":{json.dumps(H1, ensure_ascii=False)},'
        f'"url":"{NEW_URL}","datePublished":"{NOW_ISO}"}}'
    )
    marker = '"blogPost":[{"@type":"BlogPosting"'
    base.check(html, marker, 1, "blogPost list", literal=True)
    html = html.replace(marker, '"blogPost":[' + entry + ",{\"@type\":\"BlogPosting\"", 1)
    path.write_text(html, encoding="utf-8")
    print("блог: карточка и blogPost для новой статьи")


def patch_feed_files():
    for name, block in (("sitemap.xml", "url"), ("rss.xml", "item")):
        path = SITE / name
        xml = path.read_text(encoding="utf-8")
        if NEW_URL in xml:
            continue
        if name == "sitemap.xml":
            entry = ("  <url>\n    <loc>" + NEW_URL + "</loc>\n    <lastmod>" + TODAY
                     + "</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.7</priority>\n  </url>\n")
            anchor = "  <url>\n    <loc>https://vnedreno.by/blog/ii-dlya-malogo-biznesa-brest/</loc>"
            base.check(xml, anchor, 1, "sitemap anchor", literal=True)
            xml = xml.replace(anchor, entry + anchor, 1)
        else:
            entry = ("  <item>\n    <title>" + H1 + "</title>\n    <link>" + NEW_URL + "</link>\n    <guid isPermaLink=\"true\">"
                     + NEW_URL + "</guid>\n    <pubDate>Thu, 17 Dec 2026 11:00:00 GMT</pubDate>\n    <description>"
                     + DESC + "</description>\n  </item>\n")
            i = xml.index("<item>")
            xml = xml[:i] + entry + xml[i:]
        path.write_text(xml, encoding="utf-8")
        print(f"{name}: добавлена {NEW_URL}")


def patch_build():
    path = SITE / "build.json"
    data = json.loads(path.read_text(encoding="utf-8"))
    if NEW_ROUTE not in data["routes"]:
        i = data["routes"].index("/blog/") + 1
        data["routes"].insert(i, NEW_ROUTE)
    data["docsArticlePatch"] = TODAY
    data["builtAt"] = NOW_ISO
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"build.json: маршрутов {len(data['routes'])}, docsArticlePatch={TODAY}")


def fix_stale_desc():
    done = 0
    for path in sorted(SITE.rglob("*.xml")) + sorted(SITE.rglob("*.html")):
        html = path.read_text(encoding="utf-8")
        if STALE_DESC not in html:
            continue
        path.write_text(html.replace(STALE_DESC, DESC), encoding="utf-8")
        done += 1
    if done:
        print(f"description: сокращён до {len(DESC)} символов в {done} файлах")


def main():
    patch_footer()
    bind()
    base.READ_MIN = "7"
    page = base.build_article()
    minutes, words = read_minutes(page)
    if str(minutes) != base.READ_MIN:
        base.READ_MIN = str(minutes)
        page = base.build_article()
        print(f"время чтения пересчитано: {minutes} мин ({words} слов)")
    patch_cross_links()
    patch_blog_index()
    patch_feed_files()
    patch_build()
    fix_stale_desc()
    print(f"проверка: слов {words}, минут {base.READ_MIN}")


if __name__ == "__main__":
    main()
