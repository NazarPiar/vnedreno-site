import { execFileSync } from "node:child_process";

import { createHash } from "node:crypto";

import fs from "node:fs";

import path from "node:path";

import { fileURLToPath, pathToFileURL } from "node:url";

import { site, meta, services, slides, faq, metrika, coverageCities, servedArea } from "../src/content.js";

import { allPages, notFoundPage, pageByPath } from "../src/pages.js";

import { articles } from "../src/articles.js";

import { indexnow } from "../src/content.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const dist = path.join(root, "dist");

const work = path.join(root, ".build");

const today = process.env.BUILD_DATE || (new Date).toISOString().slice(0, 10);

function esbuildBin() {
    const candidates = [ process.env.ESBUILD_BINARY, path.join(root, "tools", process.platform === "win32" ? "esbuild.exe" : "esbuild"), path.join(root, "node_modules", ".bin", process.platform === "win32" ? "esbuild.cmd" : "esbuild") ].filter(Boolean);
    const found = candidates.find(candidate => fs.existsSync(candidate));
    if (!found) {
        throw new Error("Не найден esbuild. Установите зависимости (`npm install`) или положите бинарник в tools/.");
    }
    return found;
}

function runEsbuild(args) {
    execFileSync(esbuildBin(), args, {
        cwd: root,
        stdio: "inherit"
    });
}

const esc = value => String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const absolute = route => `${site.url}${route}`;

const GEO = {
    "@type": "GeoCoordinates",
    latitude: 52.0976,
    longitude: 23.7341
};

const HOURS = [ {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: [ "Monday", "Tuesday", "Wednesday", "Thursday", "Friday" ],
    opens: "09:00",
    closes: "18:00"
} ];

const LOGO_URL = `${site.url}/apple-touch-icon.png`;

const IMAGE_URL = `${site.url}${meta.ogImage}`;

const DEFAULT_GEO = {
    region: "BY-BR",
    place: "Брест",
    position: "52.0976;23.7341",
    icbm: "52.0976, 23.7341"
};

function organizationNode({rich: rich = false} = {}) {
    const node = {
        "@type": "Organization",
        "@id": `${site.url}/#organization`,
        name: site.name,
        legalName: site.name,
        url: `${site.url}/`,
        email: site.email,
        description: meta.description,
        slogan: "ИИ в работе предприятия: учёт, документы, производство, продажи",
        logo: {
            "@type": "ImageObject",
            url: LOGO_URL,
            width: 180,
            height: 180
        },
        image: IMAGE_URL,
        knowsLanguage: [ "ru", "be", "en" ],
        areaServed: servedArea,
        address: {
            "@type": "PostalAddress",
            addressLocality: "Брест",
            addressRegion: "Брестская область",
            addressCountry: "BY"
        },
        geo: GEO,
        openingHoursSpecification: HOURS,
        contactPoint: {
            "@type": "ContactPoint",
            contactType: "sales",
            email: site.email,
            availableLanguage: [ "ru", "be", "en" ]
        },
        sameAs: [ site.telegram ]
    };
    if (rich) {
        node.knowsAbout = [ "внедрение искусственного интеллекта на предприятии", "ИИ в 1С", "автоматизация учёта и заявок", "нормоконтроль конструкторской документации", "ЕСКД", "ГОСТ", "СТБ", "расчёт трудоёмкости", "электронный архив", "автоматизация коммерческих предложений", "компьютерное зрение", "Telegram-боты" ];
    }
    return node;
}

function websiteNode() {
    return {
        "@type": "WebSite",
        "@id": `${site.url}/#website`,
        url: `${site.url}/`,
        name: `${site.name} — ИИ в работе предприятия`,
        description: meta.description,
        inLanguage: "ru",
        publisher: {
            "@id": `${site.url}/#organization`
        }
    };
}

function homeStructuredData() {
    const offers = services.map(service => ({
        "@type": "Offer",
        itemOffered: {
            "@type": "Service",
            name: service.title,
            description: service.text,
            areaServed: servedArea,
            provider: {
                "@id": `${site.url}/#organization`
            }
        }
    }));
    return {
        "@context": "https://schema.org",
        "@graph": [ organizationNode({
            rich: true
        }), websiteNode(), {
            "@type": "ProfessionalService",
            "@id": `${site.url}/#service`,
            name: `${site.name} — ИИ для предприятий`,
            url: `${site.url}/`,
            image: IMAGE_URL,
            description: meta.description,
            provider: {
                "@id": `${site.url}/#organization`
            },
            email: site.email,
            areaServed: servedArea,
            address: {
                "@type": "PostalAddress",
                addressLocality: "Брест",
                addressRegion: "Брестская область",
                addressCountry: "BY"
            },
            geo: GEO,
            openingHoursSpecification: HOURS,
            hasOfferCatalog: {
                "@type": "OfferCatalog",
                name: "Сценарии внедрения ИИ",
                itemListElement: offers
            }
        }, {
            "@type": "ItemList",
            "@id": `${site.url}/#solutions`,
            name: "Сценарии внедрения ИИ",
            itemListElement: slides.map((slide, index) => ({
                "@type": "ListItem",
                position: index + 1,
                name: slide.title,
                description: slide.lede
            }))
        }, {
            "@type": "FAQPage",
            mainEntity: faq.map(item => ({
                "@type": "Question",
                name: item.q,
                acceptedAnswer: {
                    "@type": "Answer",
                    text: item.a
                }
            }))
        } ]
    };
}

function crumbTrail(page) {
    const trail = [ {
        name: "Главная",
        item: `${site.url}/`
    } ];
    if (page.path.startsWith("/blog/") && page.path !== "/blog/") {
        trail.push({
            name: "Блог",
            item: absolute("/blog/")
        });
    } else if (page.parent) {
        trail.push({
            name: page.parent.label,
            item: absolute(page.parent.href)
        });
    } else if (page.type === "service") {
        trail.push({
            name: "Услуги",
            item: absolute("/uslugi/")
        });
    }
    trail.push({
        name: page.nav,
        item: absolute(page.path)
    });
    return trail;
}

function pageStructuredData(page) {
    const url = absolute(page.path);
    const graph = [ organizationNode(), websiteNode(), {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url: url,
        name: page.title,
        description: page.description,
        inLanguage: "ru",
        isPartOf: {
            "@id": `${site.url}/#website`
        },
        primaryImageOfPage: {
            "@type": "ImageObject",
            url: IMAGE_URL
        },
        ...page.date ? {
            datePublished: `${page.date}T09:00:00+03:00`
        } : {},
        dateModified: `${page.updated || today}T09:00:00+03:00`,
        breadcrumb: {
            "@id": `${url}#breadcrumb`
        }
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
        const city = page.cityName ? coverageCities.find(item => item.name === page.cityName) : null;
        graph.push({
            "@type": "Service",
            "@id": `${url}#service`,
            name: page.serviceType,
            description: page.description,
            serviceType: page.serviceType,
            url: url,
            provider: {
                "@id": `${site.url}/#organization`
            },
            areaServed: city ? [ {
                "@type": "City",
                name: city.name
            }, {
                "@type": "AdministrativeArea",
                name: city.region
            }, {
                "@type": "Country",
                name: "Беларусь"
            } ] : servedArea,
            ...city ? {
                location: {
                    "@type": "Place",
                    name: city.name,
                    geo: {
                        "@type": "GeoCoordinates",
                        latitude: city.lat,
                        longitude: city.lng
                    }
                }
            } : {},
            audience: {
                "@type": "BusinessAudience",
                name: "Предприятия и организации"
            }
        });
    }
    if (page.type === "article") {
        const minutes = parseInt(page.readingTime, 10);
        graph.push({
            "@type": "BlogPosting",
            "@id": `${url}#article`,
            headline: page.h1,
            description: page.description,
            image: [ IMAGE_URL ],
            datePublished: `${page.date}T09:00:00+03:00`,
            dateModified: `${page.updated || page.date}T09:00:00+03:00`,
            author: {
                "@id": `${site.url}/#organization`
            },
            publisher: {
                "@id": `${site.url}/#organization`
            },
            mainEntityOfPage: {
                "@id": `${url}#webpage`
            },
            inLanguage: "ru",
            isAccessibleForFree: true,
            ...Number.isFinite(minutes) ? {
                timeRequired: `PT${minutes}M`
            } : {},
            articleSection: page.badge,
            keywords: page.keywords
        });
    }
    if (page.type === "blog-index") {
        graph.push({
            "@type": "Blog",
            "@id": `${url}#blog`,
            name: page.h1,
            description: page.description,
            url: url,
            inLanguage: "ru",
            publisher: {
                "@id": `${site.url}/#organization`
            },
            blogPost: page.children.map(childPath => {
                const post = pageByPath[childPath];
                return {
                    "@type": "BlogPosting",
                    "@id": `${absolute(childPath)}#article`,
                    headline: post?.h1 || childPath,
                    url: absolute(childPath),
                    datePublished: post?.date ? `${post.date}T09:00:00+03:00` : undefined,
                    dateModified: post?.updated ? `${post.updated}T09:00:00+03:00` : undefined
                };
            })
        });
    }
    if (page.children?.length) {
        graph.push({
            "@type": "ItemList",
            "@id": `${url}#list`,
            name: page.h1,
            itemListElement: page.children.map((childPath, index) => ({
                "@type": "ListItem",
                position: index + 1,
                url: absolute(childPath),
                name: pageByPath[childPath]?.h1 || childPath
            }))
        });
    }
    if (page.faq?.length) {
        graph.push({
            "@type": "FAQPage",
            "@id": `${url}#faq`,
            mainEntity: page.faq.map(item => ({
                "@type": "Question",
                name: item.q,
                acceptedAnswer: {
                    "@type": "Answer",
                    text: item.a
                }
            }))
        });
    }
    return {
        "@context": "https://schema.org",
        "@graph": graph
    };
}

function verificationMeta() {
    const lines = [];
    if (process.env.YANDEX_VERIFICATION) {
        lines.push(`<meta name="yandex-verification" content="${esc(process.env.YANDEX_VERIFICATION)}" />`);
    }
    if (process.env.GOOGLE_VERIFICATION) {
        lines.push(`<meta name="google-site-verification" content="${esc(process.env.GOOGLE_VERIFICATION)}" />`);
    }
    if (process.env.BING_VERIFICATION) {
        lines.push(`<meta name="msvalidate.01" content="${esc(process.env.BING_VERIFICATION)}" />`);
    }
    return lines.join("\n    ");
}

function analyticsSnippet() {
    const id = process.env.YANDEX_METRIKA_ID || String(metrika.id);
    if (!id || !/^\d+$/.test(id)) return "";
    return `<script type="text/javascript">\n      (function (m, e, t, r, i, k, a) {\n        m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments); };\n        m[i].l = 1 * new Date();\n        for (var j = 0; j < document.scripts.length; j++) { if (document.scripts[j].src === r) { return; } }\n        k = e.createElement(t); a = e.getElementsByTagName(t)[0];\n        k.async = 1; k.src = r; a.parentNode.insertBefore(k, a);\n      })(window, document, 'script', 'https://mc.yandex.ru/metrika/tag.js', 'ym');\n      ym(${id}, 'init', { clickmap: true, trackLinks: true, accurateTrackBounce: true, webvisor: true });\n    <\/script>\n    <noscript><div><img src="https://mc.yandex.ru/watch/${id}" style="position:absolute;left:-9999px" alt="" /></div></noscript>`;
}

function extraMeta(page) {
    const lines = [];
    if (page.type === "article") {
        lines.push(`<meta property="article:published_time" content="${page.date}T09:00:00+03:00" />`);
        lines.push(`<meta property="article:modified_time" content="${page.updated || page.date}T09:00:00+03:00" />`);
        lines.push(`<meta property="article:section" content="${esc(page.badge)}" />`);
    }
    const verification = verificationMeta();
    if (verification) lines.push(verification);
    return lines.join("\n    ");
}

function fingerprint(file, ext) {
    const buffer = fs.readFileSync(file);
    const hash = createHash("sha256").update(buffer).digest("hex").slice(0, 10);
    const target = path.join(path.dirname(file), `${path.basename(file, ext)}.${hash}${ext}`);
    fs.renameSync(file, target);
    return path.basename(target);
}

function headData(page) {
    if (page.type === "home") {
        return {
            title: meta.title,
            description: meta.description,
            keywords: meta.keywords,
            canonical: `${site.url}/`,
            ogType: "website",
            robots: "index, follow, max-image-preview:large, max-snippet:-1",
            jsonLd: homeStructuredData(),
            extra: "",
            geo: DEFAULT_GEO
        };
    }
    return {
        title: page.title,
        description: page.description,
        keywords: page.keywords,
        canonical: absolute(page.path),
        ogType: page.type === "article" ? "article" : "website",
        robots: page.key === "404" ? "noindex, follow" : "index, follow, max-image-preview:large, max-snippet:-1",
        jsonLd: pageStructuredData(page),
        extra: extraMeta(page),
        geo: page.geo || DEFAULT_GEO
    };
}

export async function buildAll() {
    fs.rmSync(dist, {
        recursive: true,
        force: true
    });
    fs.rmSync(work, {
        recursive: true,
        force: true
    });
    fs.mkdirSync(path.join(dist, "assets"), {
        recursive: true
    });
    fs.mkdirSync(work, {
        recursive: true
    });
    const common = [ "--log-level=warning", "--jsx=automatic", "--jsx-import-source=react", "--charset=utf8" ];
    runEsbuild([ "src/main.jsx", "--bundle", "--format=iife", "--platform=browser", "--target=es2020", "--minify", "--legal-comments=inline", '--define:process.env.NODE_ENV="production"', ...common, "--outfile=.build/app.js" ]);
    runEsbuild([ "src/styles/main.css", "--bundle", "--minify", "--external:/fonts/*", ...common, "--outfile=.build/styles.css" ]);
    runEsbuild([ "src/entry-server.jsx", "--bundle", "--format=cjs", "--platform=node", "--target=node20", '--define:process.env.NODE_ENV="production"', ...common, "--outfile=.build/ssr.cjs" ]);
    const appName = fingerprint(path.join(work, "app.js"), ".js");
    const cssName = fingerprint(path.join(work, "styles.css"), ".css");
    fs.copyFileSync(path.join(work, appName), path.join(dist, "assets", appName));
    fs.copyFileSync(path.join(work, cssName), path.join(dist, "assets", cssName));
    const ssrPath = pathToFileURL(path.join(work, "ssr.cjs")).href;
    const {render: render} = await (import(`${ssrPath}?t=${Date.now()}`));
    const template = fs.readFileSync(path.join(root, "src", "index.template.html"), "utf8");
    const writePage = page => {
        const appHtml = render(page.path);
        const head = headData(page);
        const jsonLd = JSON.stringify(head.jsonLd).replace(/</g, "\\u003c");
        const html = template.replaceAll("%%TITLE%%", esc(head.title)).replaceAll("%%DESCRIPTION%%", esc(head.description)).replaceAll("%%KEYWORDS%%", esc(head.keywords || "")).replaceAll("%%GEO_REGION%%", head.geo.region).replaceAll("%%GEO_PLACENAME%%", esc(head.geo.place)).replaceAll("%%GEO_POSITION%%", head.geo.position).replaceAll("%%ICBM%%", head.geo.icbm).replaceAll("%%CANONICAL%%", head.canonical).replaceAll("%%OG_TYPE%%", head.ogType).replaceAll("%%OG_IMAGE%%", `${site.url}${meta.ogImage}`).replaceAll("%%OG_IMAGE_ALT%%", esc(meta.ogImageAlt)).replaceAll("%%ROBOTS%%", head.robots).replaceAll("%%CSS%%", `/assets/${cssName}`).replaceAll("%%JS%%", `/assets/${appName}`).replaceAll("%%JSONLD%%", jsonLd).replaceAll("%%EXTRA_META%%", head.extra).replaceAll("%%ANALYTICS%%", analyticsSnippet()).replace("\x3c!--app-html--\x3e", appHtml);
        const dir = page.path === "/" ? dist : path.join(dist, page.path);
        fs.mkdirSync(dir, {
            recursive: true
        });
        fs.writeFileSync(path.join(dir, "index.html"), html);
        return html;
    };
    let homeHtml = "";
    for (const page of allPages) {
        const html = writePage(page);
        if (page.path === "/") homeHtml = html;
    }
    writePage(notFoundPage);
    fs.renameSync(path.join(dist, notFoundPage.path, "index.html"), path.join(dist, "404.html"));
    fs.rmSync(path.join(dist, notFoundPage.path), {
        recursive: true,
        force: true
    });
    fs.cpSync(path.join(root, "public"), dist, {
        recursive: true
    });
    const sitemapEntries = allPages.map(page => {
        const priority = page.path === "/" ? "1.0" : page.type === "service" ? "0.9" : page.type === "city" ? "0.85" : page.type === "hub" || page.type === "geo-hub" ? "0.8" : "0.7";
        const changefreq = page.type === "article" ? "monthly" : page.type === "hub" || page.type === "geo-hub" ? "weekly" : "monthly";
        const lastmod = page.updated || today;
        return `  <url>\n    <loc>${absolute(page.path)}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
    });
    const sitemap = [ '<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', ...sitemapEntries, "</urlset>", "" ].join("\n");
    fs.writeFileSync(path.join(dist, "sitemap.xml"), sitemap);
    fs.writeFileSync(path.join(dist, "robots.txt"), [ "User-agent: *", "Allow: /", "Disallow: /404.html", "", "Clean-param: utm_source&utm_medium&utm_campaign&utm_content&utm_term&yclid&gclid", "", `Host: ${new URL(site.url).host}`, `Sitemap: ${site.url}/sitemap.xml`, "" ].join("\n"));
    const rssItems = [ ...articles ].sort((a, b) => String(b.date).localeCompare(String(a.date))).map(article => [ "  <item>", `    <title>${esc(article.h1)}</title>`, `    <link>${absolute(article.path)}</link>`, `    <guid isPermaLink="true">${absolute(article.path)}</guid>`, `    <pubDate>${new Date(`${article.date}T09:00:00+03:00`).toUTCString()}</pubDate>`, `    <description>${esc(article.description)}</description>`, "  </item>" ].join("\n")).join("\n");
    const rss = [ '<?xml version="1.0" encoding="UTF-8"?>', '<rss version="2.0">', "  <channel>", "    <title>Блог «Внедрено» — внедрение ИИ на предприятии</title>", `    <link>${site.url}/blog/</link>`, `    <description>${esc(meta.description)}</description>`, "    <language>ru</language>", `    <lastBuildDate>${(new Date).toUTCString()}</lastBuildDate>`, rssItems, "  </channel>", "</rss>", "" ].join("\n");
    fs.writeFileSync(path.join(dist, "rss.xml"), rss);
    const indexnowKey = process.env.INDEXNOW_KEY || indexnow.key;
    fs.writeFileSync(path.join(dist, `${indexnowKey}.txt`), indexnowKey);
    const buildInfo = {
        builtAt: (new Date).toISOString(),
        routes: allPages.map(page => page.path),
        assets: {
            js: appName,
            css: cssName
        },
        indexnowKey: indexnowKey
    };
    fs.writeFileSync(path.join(dist, "build.json"), `${JSON.stringify(buildInfo, null, 2)}\n`);
    fs.rmSync(work, {
        recursive: true,
        force: true
    });
    return {
        homeHtml: homeHtml,
        appName: appName,
        cssName: cssName,
        routes: buildInfo.routes
    };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
    buildAll().then(({routes: routes}) => {
        console.log(`\n✓ Сборка готова: ${routes.length} страниц + 404.html`);
        console.log(`  ${routes.slice(0, 8).join("  ")}${routes.length > 8 ? " …" : ""}`);
    }).catch(error => {
        console.error(error);
        process.exit(1);
    });
}
