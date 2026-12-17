"""Локальное SEO: entity-данные в Organization + новая статья «ИИ в Бресте» + перелинковка, sitemap, RSS, build.json."""
from pathlib import Path
import json
import re

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "vnedreno-live"
TODAY = "2026-12-17"
NOW_ISO = "2026-12-17T09:00:00+03:00"
TEMPLATE = SITE / "blog/ii-dlya-malogo-biznesa-brest/index.html"
SLUG = "ii-v-breste-pervaya-zadacha"
NEW_DIR = SITE / "blog" / SLUG
NEW_URL = f"https://vnedreno.by/blog/{SLUG}/"
NEW_ROUTE = f"/blog/{SLUG}/"

TITLE = "ИИ в Бресте: первая задача и расчёт эффекта | Внедрено"
H1 = "ИИ в Бресте: с какой задачи начать и как посчитать эффект"
LEAD = (
    "Короткая инструкция для руководителей брестских предприятий: какую операцию брать первой, "
    "что успеете проверить за час и как посчитать результат в часах и деньгах — до разговора с подрядчиком."
)
DESC = (
    "Как предприятию в Бресте выбрать первую задачу для ИИ: критерии, часовой аудит процесса, "
    "пилот на 3–4 недели и расчёт эффекта в часах и деньгах."
)
KEYWORDS = (
    "внедрение ИИ Брест, ИИ для предприятия Брест, автоматизация бизнеса Брест, "
    "пилот искусственного интеллекта, нейросеть для документов"
)
SECTION = "Статья · Брест"
READ_MIN = "6"
CRUMB = "ИИ в Бресте: первая задача"

OLD_TITLE = "ИИ для малого бизнеса в Бресте: 7 сценариев | Внедрено"
OLD_H1 = "ИИ для малого бизнеса в Бресте: 7 сценариев для проверки"
OLD_DESC = (
    "Семь сценариев ИИ для малого бизнеса в Бресте: КП, Telegram-боты, сайт, документы, поддержка, "
    "контент и аналитика. Что внедрить первым."
)
OLD_KEYWORDS = (
    "ИИ для малого бизнеса, искусственный интеллект Брест, автоматизация малого бизнеса, "
    "Telegram-бот для бизнеса, ИИ без бюджета"
)
OLD_ROUTE_PATH = "blog/ii-dlya-malogo-biznesa-brest"

ICON_ARROW = (
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" '
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'
    '<path d="M7 17 17 7"></path><path d="M8 7h9v9"></path></svg>'
)
ICON_SM = ICON_ARROW.replace('class="icon"', 'class="icon icon--sm"')
ICON_CHECK = (
    '<svg class="icon icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" '
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'
    '<path d="m5 12.5 4.5 4.5L19 7"></path></svg>'
)
ICON_TARGET = (
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">'
    '<path d="M3 12h6m6 0h6M6 9V6h12v3M6 15v3h12v-3"></path><circle cx="12" cy="12" r="3"></circle></svg>'
)

ORG_ANCHOR = '"@type":"Organization","@id":"https://vnedreno.by/#organization",'
ENTITY_FIELDS = (
    '"sameAs":["https://t.me/nazarforce"],'
    '"knowsAbout":["внедрение ИИ на предприятии","ИИ в 1С и ERP","нормоконтроль документации по ЕСКД",'
    '"расчёт трудоёмкости","автоматизация коммерческих предложений","OCR и разбор документов",'
    '"Telegram-боты и запись клиентов","сайты с SEO","компьютерное зрение для ОТК",'
    '"локальные модели и приватный контур"],'
)


def check(text, pattern, expected, label, literal=False):
    found = text.count(pattern) if literal else len(re.findall(pattern, text))
    if found != expected:
        raise SystemExit(f"{label}: found {found}, expected {expected}")


def patch_entity():
    touched = 0
    for path in sorted(SITE.rglob("*.html")):
        html = path.read_text(encoding="utf-8")
        if ORG_ANCHOR not in html or '"sameAs"' in html:
            continue
        html = html.replace(ORG_ANCHOR, ORG_ANCHOR + ENTITY_FIELDS, 1)
        path.write_text(html, encoding="utf-8")
        touched += 1
    print(f"entity: sameAs+knowsAbout добавлены на {touched} страницах")


def related_link(href, badge, name):
    return (
        f'<a class="related__link" href="{href}"><span><span class="related__badge mono">{badge}</span>'
        f'<span class="related__name">{name}</span></span>{ICON_SM}</a>'
    )


def infographic():
    items = [
        ("01", "Объём", "Есть повторяющиеся операции",
         "Посчитайте, сколько однотипных документов, заявок или позиций проходит через отдел за неделю."),
        ("02", "Данные", "Данные уже в электронном виде",
         "1С, почта, Excel, PDF. Если всё на бумаге, сначала оцифровка — и только потом модель."),
        ("03", "Цена ошибки", "Видно, где теряют деньги",
         "Неверная позиция в КП, потерянная заявка, просроченный ответ. Там эффект считается быстрее всего."),
        ("04", "Владелец", "Есть ответственный за процесс",
         "После сдачи кто-то должен вести правила и разбирать спорные случаи, иначе пилот остаётся демонстрацией."),
        ("05", "Метрика", "Метрика согласована до старта",
         "Часы на операцию, срок ответа клиенту, доля ошибок. Что сравниваем — фиксируем на входе."),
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
        'Чек-лист</span><span class="article-infographic__title">Что проверить за час</span></figcaption>'
        f'<ul class="article-infographic__list" role="list">{rows}</ul></figure>'
    )


def bullets(items, links=False):
    cls = 'prose__list prose__links' if links else 'prose__list'
    return f'<ul class="{cls}">' + "".join(
        f"<li>{ICON_CHECK}<span>{i}</span></li>" for i in items
    ) + "</ul>"


def steps(items):
    return '<ol class="prose__steps">' + "".join(
        f'<li><span class="prose__step-no mono">{n:02d}</span><span>{i}</span></li>'
        for n, i in enumerate(items, 1)
    ) + "</ol>"


SECTION_DEFS = [
    ("vybor", "Почему первая задача важнее технологии",
     [
         "Споры про внедрение ИИ обычно начинаются с моделей, а эффект определяется выбором операции. "
         "На одном процессе любое современное решение даёт плюс-минус часы; на неподходящей задаче не поможет ни одна модель.",
         "Практичный признак подходящей задачи — рутина с правилами: сотрудник каждый раз делает почти одно и то же, "
         "но сверяет данные, переносит поля, сравнивает версии. Модель забирает подготовку черновика, "
         "а решение и отправка остаются за человеком.",
         f'<a href="/ai-dlya-biznesa-brest/">Внедрение ИИ в Бресте</a> описывает критерии отбора и контур работ; '
         "здесь — как проверить эти критерии за один час, не нанимая консультантов.",
     ]),
    ("audit", "Часовой аудит: что спросить у своих",
     [
         "Дорогой аудит процесса для первого решения не нужен. Хватит часа разговора с тем, кто реально делает работу, "
         "и одной недели наблюдений.",
     ],
     {"bullets": bullets([
         "Сколько однотипных заявок, документов или позиций обрабатываете за неделю?",
         "Сколько минут уходит на одну операцию, включая поиск исходных данных?",
         "Что чаще всего приходится перепроверять и почему?",
         "Где лежат данные: 1С, почта, мессенджер, Excel, бумага?",
         "Кто отвечает за процесс и кто принимает спорный случай?",
     ]),
      "after": [
          "Если по первым двум вопросам выходит меньше трёх-четырёх часов в неделю на команду, пилот обычно не окупается: "
          "начните с порядка в процессе и данных.",
      ],
      "note": "Часы считают не по ощущениям: 40 заявок в неделю по 12 минут — это 8 часов работы, которые видны в графике."}),
    ("tasks", "Типовые задачи для первых пилотов",
     [
         "Ниже — операции, которые чаще всего берут первыми на производстве, в торговле и в услугах Бреста и области. "
         "Критерий один: повторяемость и измеримый результат.",
     ],
     {"table": {
         "caption": "Какую задачу чем закрывают и что сравнивают",
         "head": ["Задача", "Что делает система", "Что сравнивают"],
         "rows": [
             ("Заявки из письма в 1С",
              f'<a href="/ii-v-1c/">Разбор письма и PDF</a>, черновик документа в учётной системе',
              "Время на ввод, доля заявок без ответа"),
             ("Коммерческие предложения",
              f'<a href="/avtomatizaciya-kp/">Сборка черновика КП</a> по прайсу и выбранным позициям',
              "Срок ответа клиенту, ошибки в ценах"),
             ("Архив документов",
              f'<a href="/elektronnyj-arhiv/">Распознавание сканов</a> и поиск по содержимому',
              "Время поиска документа, доля непрочитанных полей"),
             ("Нормоконтроль",
              f'<a href="/normokontrol/">Проверка по правилам</a> ЕСКД, отчёт расхождений',
              "Часы проверок, возвраты на доработку"),
             ("Сайт и запись клиентов",
              f'<a href="/razrabotka-sajtov-brest/">Форма и Telegram-бот</a> с ответами на типовые вопросы',
              "Доля обращений без оператора"),
         ],
     },
      "after": [
          "Один пилот — одна задача. Параллельные эксперименты на трёх процессах обычно заканчиваются тремя незавершёнными.",
      ]}),
    ("pilot", "Как проходит пилот: три-четыре недели",
     [],
     {"steps": [
         "Фиксация исходных данных: замеры времени, эталонная разметка части документов, согласование метрики эффекта.",
         "Прототип на реальных материалах в тестовом контуре — без записи в рабочую систему.",
         "Прогон на согласованной выборке, разбор ошибок вместе с сотрудником, правила и подсказки для спорных случаев.",
         "Итог: сравнение «до/после», список ограничений и решение — тиражировать, доработать или остановиться.",
     ],
      "after": [
          "Этапы, границы работ и порядок оплаты описаны в разделе <a href=\"/ceny/\">цены и этапы</a>. "
          "Оплата поэтапная: если пилот не подтвердил эффект, переходить к интеграции не требуется.",
      ]}),
    ("effect", "Как считать эффект: часы и стоимость часа",
     [
         "<b>Условный пример расчёта</b>, а не клиентский кейс: так считают окупаемость, подставляя свои цифры.",
         "Было: 40 заявок в неделю, 12 минут на перенос данных — 8 часов работы в неделю. "
         "Стало: система готовит черновик, сотрудник сверяет и правит — 4 минуты, около 2,7 часа. "
         "Разница — примерно полтора рабочих дня в неделю на команду.",
         "Дальше часы переводят в деньги: стоимость часа сотрудника — это оклад с налогами, поделённый на месячную норму часов. "
         "Полученную сумму сравнивают со сметой пилота и регулярными расходами, а не только с ценой лицензии на модель.",
     ],
     {"note": "Высвобожденные часы — это не обязательно сокращения. Чаще их возвращают в продажи, приёмку или обслуживание, "
              "которым не хватало времени; решение о штате всегда остаётся за руководителем.",
      "after": [
          "Как не подменить метрику удобной: <a href=\"/blog/kak-izmerit-effekt-avtomatizacii/\">как измерить эффект автоматизации</a>.",
      ]}),
    ("data", "Данные, NDA и контур обработки",
     [
         "Для предприятия вопрос «куда уходят документы» важнее вопроса о модели. Решение фиксируют до старта работ.",
     ],
     {"bullets": bullets([
         "NDA подписывают до передачи образцов, включая переписку и файлы.",
         "Локальный контур: обработка на вашем сервере или рабочей станции, без отправки содержимого во внешние сервисы.",
         "Обезличивание: ФИО, телефоны и суммы убирают или заменяют до обращения к облачной модели.",
         "Доступы и роли описаны в разделе <a href=\"/faq/\">вопросы о данных и безопасности</a>.",
     ]),
      "after": [
          "Если чувствительны только отдельные поля, их можно исключить из контура пилота и вернуться к ним на этапе интеграции.",
      ]}),
    ("errors", "Четыре ошибки, которые съедают эффект",
     [],
     {"bullets": bullets([
         "Брать процесс без владельца: после сдачи правила никто не поддерживает, и через месяц всё делают по-старому.",
         "Начинать с интеграции вместо черновика: сначала проверка на выгрузке, подключение рабочей базы — потом.",
         "Мерить количество ответов вместо законченных заявок: бот без результата остаётся статистикой.",
         "Ждать, что модель сама заметит ошибку: нужен эталон, контрольная выборка и разбор спорных случаев.",
     ])}),
    ("start", "С чего начать",
     [
         "Опишите операцию, месячный объём, где лежат данные и какой результат хотите получить. "
         "По таким вводным уже можно сказать, есть смысл в пилоте или нет.",
     ],
     {"links": bullets([
         "<b>Город:</b> <a href=\"/ai-dlya-biznesa-brest/\">внедрение ИИ на предприятии в Бресте и области</a>",
         "<b>Смета:</b> <a href=\"/ceny/\">сколько стоит пилот и из чего складывается бюджет</a>",
         "<b>Практика:</b> <a href=\"/blog/ii-dlya-malogo-biznesa-brest/\">семь сценариев ИИ для малого бизнеса</a>",
     ], links=True)}),
]


def prose_sections():
    out = []
    for sid, title, paras, *rest in SECTION_DEFS:
        opts = rest[0] if rest else {}
        body = [f'<h2>{title}</h2>']
        if "steps" in opts:
            body.append(steps(opts["steps"]))
        for p in paras:
            raw = p.lstrip().startswith(("<ul", "<ol", "<div", "<table", "<p"))
            body.append(p if raw else f"<p>{p}</p>")
        if "bullets" in opts:
            body.append(opts["bullets"])
        if "table" in opts:
            t = opts["table"]
            head = "".join(f'<th scope="col">{h}</th>' for h in t["head"])
            rows = "".join(
                f'<tr><th scope="row">{r[0]}</th><td>{r[1]}</td><td>{r[2]}</td></tr>' for r in t["rows"]
            )
            body.append(
                f'<div class="prose__table-scroll" role="region" aria-labelledby="{sid}-table-caption" tabindex="0">'
                f'<table class="prose__table"><caption id="{sid}-table-caption">{t["caption"]}</caption>'
                f'<thead><tr>{head}</tr></thead><tbody>{rows}</tbody></table></div>'
            )
        if "note" in opts:
            body.append(f'<p class="prose__note">{opts["note"]}</p>')
        for p in opts.get("after", []):
            body.append(f"<p>{p}</p>")
        if "links" in opts:
            body.append(opts["links"])
        out.append(f'<section class="prose__section" id="{sid}">{"".join(body)}</section>')
    return "".join(out)


def build_main():
    sections_html = prose_sections()
    toc = "".join(
        f'<li><a href="#{sid}"><span class="mono">{i:02d}</span>{title}</a></li>'
        for i, (sid, title, *_) in enumerate(SECTION_DEFS, 1)
    )
    related = "".join([
        related_link("/ai-dlya-biznesa-brest/", "Город · Брест и область", "ИИ в Бресте"),
        related_link("/ceny/", "Услуга · Стоимость и этапы", "Цены и этапы"),
        related_link("/ii-v-1c/", "Услуга · 1С и ERP", "ИИ в 1С"),
        related_link("/normokontrol/", "Услуга · Документация", "Нормоконтроль документации"),
        related_link("/elektronnyj-arhiv/", "Услуга · Документы", "Электронный архив"),
        related_link("/blog/kak-izmerit-effekt-avtomatizacii/", "Блог · Метрики", "Как измерить эффект автоматизации"),
        related_link("/blog/ii-dlya-malogo-biznesa-brest/", "Блог · Малый бизнес", "ИИ для малого бизнеса в Бресте"),
        related_link("/faq/", "Ответы · Организационное", "Частые вопросы"),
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
        f'<time dateTime="{TODAY}">17 декабря 2026</time><span>{READ_MIN} мин<!-- --> чтения</span>'
        "<span>Брест · Беларусь</span></div>"
        '<div class="subhero__actions">'
        f'<a class="btn btn--primary" href="/#contact">Обсудить задачу{ICON_ARROW}</a>'
        '<a class="btn btn--ghost" href="/ai-dlya-biznesa-brest/">Услуги в Бресте</a></div></header>'
        '<div class="article-layout"><div class="article-main">'
        + infographic()
        + f'<div class="prose">{sections_html}</div>'
        f'<section class="subfaq" aria-label="Частые вопросы"><h2 class="subfaq__title">Частые вопросы</h2>'
        '<div class="faq__list">'
        + faq_items()
        + "</div></section>"
        f'<section class="related" aria-label="Смотрите также"><h2 class="related__title">Смотрите также</h2>'
        f'<div class="related__list">{related}</div></section>'
        '<section class="subcta" aria-label="Связаться"><div>'
        '<p class="eyebrow"><span class="eyebrow__index mono">→</span>'
        '<span class="eyebrow__line" aria-hidden="true"></span>Следующий шаг</p>'
        '<h2 class="subcta__title">Проверим вашу задачу на пилоте</h2>'
        '<p class="subcta__text">Опишите операцию и объём — скажем, есть ли смысл автоматизировать, '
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


FAQ = [
    ("Сколько стоит пилот в Бресте?",
     "Смету считают под одну задачу после короткой оценки: объём, источники данных и нужный результат. "
     "Ориентиры по этапам и порядок оплаты — на странице цен, типовой срок пилота — три-четыре недели."),
    ("Нужно ли давать доступ к рабочей 1С?",
     "На пилоте достаточно выгрузок и образцов документов. Права на запись в рабочую базу обсуждают отдельно, "
     "когда эффект подтверждён и принята интеграция."),
    ("Вы приезжаете на предприятие?",
     "Да. Встречу на площадке в Бресте или районе согласуем заранее; часть работ и созвоны идут удалённо, "
     "итоговый отчёт передаём в электронном виде."),
    ("Что если эффект не подтвердится?",
     "Пилот заканчивается решением: тиражировать, доработать или оставить процесс без автоматизации. "
     "Отчёт с замерами «до/после» остаётся у вас, обязательного перехода к следующему этапу нет."),
]


def faq_items():
    out = []
    for q, a in FAQ:
        out.append(
            f'<details class="faq__item"><summary class="faq__q">{q}'
            f'<span class="faq__icon">{ICON_SM}</span></summary>'
            f'<div class="faq__a"><p>{a}</p></div></details>'
        )
    return "".join(out)


def build_article():
    tpl = TEMPLATE.read_text(encoding="utf-8")
    head = tpl[: tpl.index("<main")]
    tail = tpl[tpl.index("</main>") + len("</main>"):]

    def mutate(fragment):
        fragment = fragment.replace(OLD_TITLE, TITLE)
        fragment = fragment.replace(OLD_H1, H1)
        fragment = fragment.replace(OLD_DESC, DESC)
        fragment = fragment.replace(OLD_KEYWORDS, KEYWORDS)
        fragment = fragment.replace(OLD_ROUTE_PATH, f"blog/{SLUG}")
        fragment = fragment.replace('<meta property="article:published_time" content="2026-11-18T09:00:00+03:00">',
                                    f'<meta property="article:published_time" content="{NOW_ISO}">')
        fragment = fragment.replace('<meta property="article:section" content="Статья · Малый бизнес">',
                                    f'<meta property="article:section" content="{SECTION}">')
        return fragment

    page = mutate(head) + build_main() + mutate(tail)
    page = patch_ld(page)
    check(page, r"<h1[\s>]", 1, "article h1")
    check(page, f'<link rel="canonical" href="{NEW_URL}"', 1, "canonical", literal=True)
    check(page, OLD_TITLE, 0, "old title leaked", literal=True)
    check(mutate(head) + mutate(tail), OLD_ROUTE_PATH, 0, "old route in chrome")
    check(page, "blog/ii-dlya-malogo-biznesa-brest/", 2, "links to template article", literal=True)
    NEW_DIR.mkdir(parents=True, exist_ok=True)
    (NEW_DIR / "index.html").write_text(page, encoding="utf-8")
    print(f"статья создана: blog/{SLUG}/index.html ({len(page)} символов)")
    return page


def patch_ld(page):
    def repl(m):
        data = json.loads(m.group(1))
        graph = data.get("@graph")
        if not graph:
            return m.group(0)
        for node in graph:
            t = node.get("@type")
            base = f"{NEW_URL}#"
            if t == "WebPage":
                node["@id"] = base + "webpage"
                node["url"] = NEW_URL
                node["name"] = TITLE
                node["description"] = DESC
                node["datePublished"] = NOW_ISO
                node["dateModified"] = NOW_ISO
                node["breadcrumb"] = {"@id": base + "breadcrumb"}
            elif t == "BreadcrumbList":
                node["@id"] = base + "breadcrumb"
                node["itemListElement"][2] = {
                    "@type": "ListItem", "position": 3, "name": CRUMB, "item": NEW_URL
                }
            elif t == "BlogPosting":
                node["@id"] = base + "article"
                node["headline"] = H1
                node["url"] = NEW_URL
                node["description"] = DESC
                node["datePublished"] = NOW_ISO
                node["dateModified"] = NOW_ISO
                node["mainEntityOfPage"] = {"@id": base + "webpage"}
                node["articleSection"] = SECTION
                node["keywords"] = KEYWORDS
                node["timeRequired"] = f"PT{READ_MIN}M"
            elif t == "FAQPage":
                node["@id"] = base + "faq"
                node["mainEntity"] = [
                    {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}}
                    for q, a in FAQ
                ]
        return "<script type=\"application/ld+json\">" + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "</script>"

    new, n = re.subn(r'<script type="application/ld\+json">(.*?)</script>', repl, page, flags=re.S)
    if n != 1:
        raise SystemExit(f"ld+json blocks: {n}")
    return new


def patch_blog_index():
    path = SITE / "blog/index.html"
    html = path.read_text(encoding="utf-8")
    card = (
        f'<a class="child-card" href="{NEW_ROUTE}" data-spot="true">'
        '<span class="child-card__badge mono">Статья · Брест</span>'
        f'<span class="child-card__title">{H1}</span>'
        '<span class="child-card__text">Какую операцию брать первой, что спросить у своих за час '
        'и как перевести сэкономленные часы в деньги — без стратегии цифровизации и без обещаний экономии.</span>'
        f'<span class="child-card__foot"><span class="mono">17 декабря 2026 · {READ_MIN} мин</span>{ICON_SM}</span></a>'
    )
    anchor = '<div class="child-grid child-grid--blog">'
    if anchor not in html:
        raise SystemExit("blog grid not found")
    html = html.replace(anchor, anchor + card, 1)
    entry = (
        f'{{"@type":"BlogPosting","@id":"{NEW_URL}article","headline":{json.dumps(H1, ensure_ascii=False)},'
        f'"url":"{NEW_URL}","datePublished":"{NOW_ISO}"}}'
    )
    marker = '"blogPost":[{"@type":"BlogPosting"'
    if marker not in html:
        raise SystemExit("blogPost list not found")
    html = html.replace(marker, '"blogPost":[' + entry + ",{\"@type\":\"BlogPosting\"", 1)
    path.write_text(html, encoding="utf-8")
    print("блог: карточка и blogPost добавлены")


def patch_brest_page():
    path = SITE / "ai-dlya-biznesa-brest/index.html"
    html = path.read_text(encoding="utf-8")
    anchor = '<h2 class="related__title">Смотрите также</h2><div class="related__list">'
    if anchor in html:
        html = html.replace(
            anchor,
            anchor + related_link(NEW_ROUTE, "Блог · Брест", "С какой задачи начать внедрение ИИ"),
            1,
        )
    link = (
        f'<p class="prose__note">Как выбрать первую операцию и посчитать эффект — '
        f'в статье <a href="{NEW_ROUTE}">«ИИ в Бресте: с какой задачи начать и как посчитать эффект»</a>.</p>'
    )
    marker = "</section><section class=\"related\""
    if marker in html:
        html = html.replace(marker, "</section>" + link + marker, 1)
    else:
        print("warning: note anchor not found on brest page")
    path.write_text(html, encoding="utf-8")
    print("страница «ИИ в Бресте»: ссылка на статью добавлена")


def patch_article_sidebars():
    """Добавляет в боковые карточки блога ссылку на брестскую страницу и на новую статью."""
    targets = [
        "kak-izmerit-effekt-avtomatizacii",
        "ii-v-1c-scenarii",
        "skolko-stoit-vnedrenie-ii",
        "kak-vnedrit-ii-na-proizvodstve",
        "vnedrenie-ii-na-zavode",
        "avtomatizaciya-otdela-prodazh-ii",
        "elektronnyj-arhiv-chertezhej",
        "normokontrol-eskd-ii",
    ]
    brest_link = (
        f'<p class="aside-card__label mono">Локально</p>'
        f'<a class="aside-card__link" href="/ai-dlya-biznesa-brest/">Внедрение ИИ в Бресте</a>'
        f'<a class="aside-card__link" href="{NEW_ROUTE}">С какой задачи начать в Бресте</a>'
    )
    done = 0
    for slug in targets:
        path = SITE / "blog" / slug / "index.html"
        if not path.exists():
            print("missing article", slug)
            continue
        html = path.read_text(encoding="utf-8")
        if "С какой задачи начать в Бресте" in html:
            continue
        marker = '<div class="aside-card"><p class="aside-card__label mono">'
        i = html.find(marker)
        if i < 0:
            print("no aside-card", slug)
            continue
        end = html.index("</div>", i)
        html = html[: end] + brest_link + html[end:]
        path.write_text(html, encoding="utf-8")
        done += 1
    print(f"перелинковка: боковые блоки обновлены в {done} статьях")


def patch_sitemap():
    path = SITE / "sitemap.xml"
    xml = path.read_text(encoding="utf-8")
    if NEW_URL in xml:
        return
    entry = (
        "  <url>\n"
        f"    <loc>{NEW_URL}</loc>\n"
        f"    <lastmod>{TODAY}</lastmod>\n"
        "    <changefreq>monthly</changefreq>\n"
        "    <priority>0.7</priority>\n"
        "  </url>\n"
    )
    xml = xml.replace("  <url>\n    <loc>https://vnedreno.by/blog/ii-dlya-malogo-biznesa-brest/</loc>",
                      entry + "  <url>\n    <loc>https://vnedreno.by/blog/ii-dlya-malogo-biznesa-brest/</loc>", 1)
    path.write_text(xml, encoding="utf-8")
    print("sitemap: новая страница добавлена")


def patch_rss():
    path = SITE / "rss.xml"
    xml = path.read_text(encoding="utf-8")
    if NEW_URL in xml:
        return
    item = (
        "  <item>\n"
        f"    <title>{H1}</title>\n"
        f"    <link>{NEW_URL}</link>\n"
        f"    <guid isPermaLink=\"true\">{NEW_URL}</guid>\n"
        "    <pubDate>Thu, 17 Dec 2026 06:00:00 GMT</pubDate>\n"
        f"    <description>{DESC}</description>\n"
        "  </item>\n"
    )
    i = xml.index("<item>")
    xml = xml[:i] + item + xml[i:]
    path.write_text(xml, encoding="utf-8")
    print("rss: новый элемент добавлен")


def patch_build():
    path = SITE / "build.json"
    data = json.loads(path.read_text(encoding="utf-8"))
    if NEW_ROUTE not in data["routes"]:
        i = data["routes"].index("/blog/") + 1
        data["routes"].insert(i, NEW_ROUTE)
    data["localSeoPatch"] = TODAY
    data["builtAt"] = NOW_ISO
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"build.json: маршрутов {len(data['routes'])}")


def main():
    patch_entity()
    build_article()
    patch_blog_index()
    patch_brest_page()
    patch_article_sidebars()
    patch_sitemap()
    patch_rss()
    patch_build()


if __name__ == "__main__":
    main()
