import Contact from './components/Contact.jsx';
import Footer from './components/Footer.jsx';
import Header from './components/Header.jsx';
import { ArrowUpRight, Check, Plus } from './components/Icons.jsx';
import { useReveal, useSpotlight } from './hooks.js';
import { pageByPath } from './pages.js';
import { site } from './content.js';

const months = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
];

function formatDate(iso) {
  if (!iso) return '';
  const [year, month, day] = iso.split('-');
  return `${Number(day)} ${months[Number(month) - 1]} ${year}`;
}

function crumbsFor(page) {
  const items = [{ label: 'Главная', href: '/' }];
  if (page.path.startsWith('/blog/') && page.path !== '/blog/') {
    items.push({ label: 'Блог', href: '/blog/' });
  } else if (page.parent) {
    items.push(page.parent);
  } else if (page.type === 'service') {
    items.push({ label: 'Услуги', href: '/uslugi/' });
  }
  items.push({ label: page.nav, href: page.path });
  return items;
}

function Crumbs({ page }) {
  const items = crumbsFor(page);
  return (
    <nav className="crumbs" aria-label="Хлебные крошки">
      {items.map((item, index) => {
        const last = index === items.length - 1;
        return (
          <span key={item.href} className="crumbs__item">
            {last ? (
              <span aria-current="page">{item.label}</span>
            ) : (
              <a href={item.href}>{item.label}</a>
            )}
            {last ? null : <span className="crumbs__sep" aria-hidden="true">/</span>}
          </span>
        );
      })}
    </nav>
  );
}

function Toc({ page }) {
  if (!page.sections || page.sections.length < 3) return null;
  return (
    <nav className="toc" aria-label="Содержание страницы">
      <p className="toc__label mono">Содержание</p>
      <ol className="toc__list">
        {page.sections.map((section, index) => (
          <li key={section.id}>
            <a href={`#${section.id}`}>
              <span className="mono">{String(index + 1).padStart(2, '0')}</span>
              {section.h2}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

function Prose({ page }) {
  return (
    <div className="prose">
      {page.intro ? page.intro.map((text, index) => (
        <p key={index} className={index === 0 ? 'prose__intro' : undefined}>{text}</p>
      )) : null}

      {(page.sections || []).map((section) => (
        <section className="prose__section" id={section.id} key={section.id}>
          <h2>{section.h2}</h2>
          {section.paragraphs ? section.paragraphs.map((text, index) => (
            <p key={index}>{text}</p>
          )) : null}

          {section.bullets ? (
            <ul className="prose__list">
              {section.bullets.map((item) => (
                <li key={item}>
                  <Check className="icon icon--sm" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ) : null}

          {section.steps ? (
            <ol className="prose__steps">
              {section.steps.map((item, index) => (
                <li key={item}>
                  <span className="prose__step-no mono">{String(index + 1).padStart(2, '0')}</span>
                  <span>{item}</span>
                </li>
              ))}
            </ol>
          ) : null}

          {section.note ? <p className="prose__note">{section.note}</p> : null}
        </section>
      ))}
    </div>
  );
}

function ChildCards({ paths, isBlog, cards }) {
  return (
    <div className={isBlog ? 'child-grid child-grid--blog' : 'child-grid'}>
      {paths.map((path) => {
        const child = pageByPath[path];
        if (!child) return null;
        const card = cards?.[path] || {};
        return (
          <a className="child-card" href={child.path} key={child.path} data-spot>
            <span className="child-card__badge mono">{card.badge || child.badge}</span>
            <span className="child-card__title">{card.title || child.h1}</span>
            <span className="child-card__text">{card.text || child.lead}</span>
            <span className="child-card__foot">
              <span className="mono">
                {isBlog ? `${formatDate(child.date)} · ${child.readingTime}` : 'Подробнее'}
              </span>
              <ArrowUpRight className="icon icon--sm" />
            </span>
          </a>
        );
      })}
    </div>
  );
}

function Children({ page }) {
  const isBlog = page.type === 'blog-index';

  if (page.childGroups && page.childGroups.length) {
    return (
      <div className="child-groups">
        {page.childGroups.map((group, index) => (
          <section className="child-group" key={group.id} aria-label={group.title}>
            <div className="child-group__head">
              <span className="child-group__no mono">{String(index + 1).padStart(2, '0')}</span>
              <h2 className="child-group__title">{group.title}</h2>
              <p className="child-group__text">{group.text}</p>
            </div>
            <ChildCards paths={group.paths} isBlog={isBlog} cards={group.cards} />
          </section>
        ))}
      </div>
    );
  }

  if (!page.children || !page.children.length) return null;
  return <ChildCards paths={page.children} isBlog={isBlog} />;
}

function PageFaq({ page }) {
  if (!page.faq || !page.faq.length) return null;
  return (
    <section className="subfaq" aria-label="Частые вопросы">
      <h2 className="subfaq__title">Частые вопросы</h2>
      <div className="faq__list">
        {page.faq.map((item, index) => (
          <details
            className="faq__item"
            key={item.q}
            name={`faq-${page.key}`}
            open={index === 0 ? true : undefined}
          >
            <summary>
              <span className="faq__q">{item.q}</span>
              <span className="faq__icon" aria-hidden="true"><Plus className="icon icon--sm" /></span>
            </summary>
            <div className="faq__a">
              <p>{item.a}</p>
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}

function Related({ page }) {
  if (!page.related || !page.related.length) return null;
  const items = page.related.map((path) => pageByPath[path]).filter(Boolean);
  if (!items.length) return null;
  return (
    <section className="related" aria-label="Смотрите также">
      <h2 className="related__title">Смотрите также</h2>
      <div className="related__list">
        {items.map((item) => (
          <a className="related__link" href={item.path} key={item.path}>
            <span>
              <span className="related__badge mono">{item.badge}</span>
              <span className="related__name">{item.nav}</span>
            </span>
            <ArrowUpRight className="icon icon--sm" />
          </a>
        ))}
      </div>
    </section>
  );
}

function Cta({ page }) {
  const title = page.cta?.title || 'Обсудим задачу';
  const text = page.cta?.text || 'Расскажите, где теряется время, — предложим сценарий и метрики эффекта.';
  return (
    <section className="subcta" aria-label="Связаться">
      <div>
        <p className="eyebrow">
          <span className="eyebrow__index mono">→</span>
          <span className="eyebrow__line" aria-hidden="true" />
          Следующий шаг
        </p>
        <h2 className="subcta__title">{title}</h2>
        <p className="subcta__text">{text}</p>
      </div>
      <div className="subcta__actions">
        <a className="btn btn--primary" href={page.withForm ? '#contact' : '/#contact'}>
          Обсудить задачу
          <ArrowUpRight className="icon" />
        </a>
      </div>
    </section>
  );
}

export default function Page({ page }) {
  useReveal();
  useSpotlight();

  const isArticle = page.type === 'article';
  const backLink = isArticle
    ? { href: '/blog/', label: 'Все статьи' }
    : page.type === 'blog-index'
      ? { href: '/', label: 'На главную' }
      : page.path === '/uslugi/'
        ? { href: '/blog/', label: 'Блог' }
        : page.parent
          ? { href: page.parent.href, label: page.parent.label }
          : { href: '/uslugi/', label: 'Все услуги' };

  return (
    <div className="page" id="top">
      <Header home={false} contactHref={page.withForm ? '#contact' : '/#contact'} />
      <main id="main">
        <article className={isArticle ? 'subpage subpage--article' : 'subpage'}>
          <div className="container">
            <Crumbs page={page} />

            <header className="subhero">
              <p className="eyebrow subhero__eyebrow">
                <span className="eyebrow__index mono">■</span>
                <span className="eyebrow__line" aria-hidden="true" />
                {page.badge}
              </p>
              <h1 className="subhero__title">{page.h1}</h1>
              <p className="subhero__lead">{page.lead}</p>
              <div className="subhero__meta mono">
                {isArticle ? <span>{formatDate(page.date)}</span> : null}
                {isArticle ? <span>{page.readingTime} чтения</span> : null}
                <span>обновлено {formatDate(page.updated)}</span>
                <span>{page.geoLabel || 'Брест · Беларусь'}</span>
              </div>
              <div className="subhero__actions">
                <a className="btn btn--primary" href={page.withForm ? '#contact' : '/#contact'}>
                  Обсудить задачу
                  <ArrowUpRight className="icon" />
                </a>
                <a className="btn btn--ghost" href={backLink.href}>{backLink.label}</a>
              </div>
            </header>

            <div className="article-layout">
              <div className="article-main">
                <Children page={page} />
                <Prose page={page} />
                <PageFaq page={page} />
                <Related page={page} />
                {page.withForm ? null : <Cta page={page} />}
              </div>
              <aside className="article-aside">
                <Toc page={page} />
                <div className="aside-card">
                  <p className="aside-card__label mono">Связаться</p>
                  <a className="aside-card__link" href={`mailto:${site.email}`}>{site.email}</a>
                  <a className="aside-card__link" href={site.telegram} target="_blank" rel="noreferrer">
                    Telegram {site.telegramLabel}
                  </a>
                  <p className="aside-card__note">Ответит инженер, который ведёт проект.</p>
                </div>
              </aside>
            </div>
          </div>
        </article>
        {page.withForm ? <Contact /> : null}
      </main>
      <Footer />
    </div>
  );
}
