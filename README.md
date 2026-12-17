# Сайт «Внедрено»

Статический сайт услуг по внедрению ИИ на предприятиях: React 19, собственная сборка на esbuild, генерация страниц услуг, городов и блога.

**Стек:** React 19 · esbuild · Node.js 20+ · Schema.org · статическая генерация

---

## Что внутри

- Главная с hero-слайдером, картой покрытия и формами заявки.
- Страницы услуг: внедрение ИИ, ИИ в 1С, нормоконтроль, расчёт трудоёмкости, электронный архив.
- Локальные страницы для городов Беларуси с собственными метаданными.
- Блог со статьями и разметкой BlogPosting.
- SEO: canonical, Open Graph, Twitter, Schema.org (Organization, Service, FAQPage, BreadcrumbList), `sitemap.xml`, `robots.txt`, `_headers` для CDN.
- Сборка в статический `dist/`, готовый к обычному хостингу или Cloudflare Pages.

## Структура

```
src/content.js        контент, контакты, услуги, города
src/pages.js          маршруты и данные страниц
src/seo-pages.js      локальные страницы и метаданные
src/articles.js       статьи блога
src/App.jsx           приложение и маршрутизация
src/Page.jsx          шаблон страницы
src/styles/           стили
scripts/build.mjs     сборка: esbuild, HTML, sitemap, robots
scripts/serve.mjs     локальный предпросмотр dist/
docs/                 инструкции по деплою и рекламе
```

## Сборка

```bash
npm install
npm run build      # dist/
npm run preview    # локальный сервер на dist/
```

## Как устроена генерация страниц

Сборщик обходит описание маршрутов, собирает HTML для каждой страницы и формирует структурированные данные. Один и тот же источник контента используется для меню, sitemap и Schema.org.

```javascript
function pageStructuredData(page) {
    const url = absolute(page.path);
    const graph = [ organizationNode(), websiteNode(), {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url: url,
        name: page.title,
        description: page.description,
        inLanguage: "ru",
        isPartOf: { "@id": `${site.url}/#website` },
        dateModified: `${page.updated || today}T09:00:00+03:00`,
        breadcrumb: { "@id": `${url}#breadcrumb` }
    }, {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: crumbTrail(page).map((item, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: item.name,
            item: item.item
        }))
    }, ...page.structuredData || [] ];
    if (page.type === "service" || page.type === "city") {
        graph.push({ "@type": "Service", "@id": `${url}#service`, ... });
    }
    return { "@context": "https://schema.org", "@graph": graph };
}
```

## Прод и SEO

Живой `vnedreno.by` собран из Astro-исходников, которых в этом репозитории нет: ветка `main` — более ранняя React+esbuild-версия (33 страницы), а на сервере сейчас 44 маршрута. Чтобы работа не потерялась, в ветке `seo/vnedreno-2026-12-17` лежат:

- `live/2026-12-17/` — копия боевого корня на 2026-12-17 (после четырёх SEO-волн);
- `seo-tools/` — скрипты патчей, проверок и деплоя;
- `docs/SEO-2026-12-17.md` — что именно менялось, как повторить деплой и чем проверялось.

## Скриншоты

![Главная](screenshots/main-hero-1440.png)
![Карта покрытия](screenshots/home-map-desktop.png)
![Услуги](screenshots/uslugi-groups-desktop.png)
![Статья блога](screenshots/seo-article-desktop.png)
