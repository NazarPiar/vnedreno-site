import { coverageCities, footerNote, nav, site } from '../content.js';
import { serviceLinks } from '../pages.js';
import { companyLinks } from '../seo-pages.js';
import { ArrowUpRight, Mail, MapPin, Telegram, Logo } from './Icons.jsx';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer__top">
          <div className="footer__brand">
            <Logo href="/" />
            <p>
              ИИ в работе предприятия: учёт, документы, производство, продажи.
              Локально, с измеримым эффектом.
            </p>
            <p className="footer__geo mono">
              <MapPin className="icon icon--xs" />
              <span className="footer__geo-text">
                {site.location} · <span className="footer__geo-coords">{site.coords}</span>
              </span>
            </p>
          </div>

          <nav className="footer__nav" aria-label="Навигация в подвале">
            <div>
              <p className="mono">Услуги</p>
              {serviceLinks.map((item) => (
                <a key={item.path} href={item.path}>{item.label}</a>
              ))}
              <a href="/uslugi/">Все услуги</a>
            </div>
            <div>
              <p className="mono">География</p>
              {coverageCities.map((city) => (
                <a key={city.path} href={city.path}>ИИ в {city.nameIn}</a>
              ))}
              <a href="/goroda/">Все города Беларуси</a>
            </div>
            <div>
              <p className="mono">Связь</p>
              <a href={site.telegram} target="_blank" rel="noreferrer">
                <Telegram className="icon icon--xs" /> {site.telegramLabel}
              </a>
              <a href={`mailto:${site.email}`}>
                <Mail className="icon icon--xs" /> {site.email}
              </a>
              <a href="/#contact">
                Оставить заявку <ArrowUpRight className="icon icon--xs" />
              </a>
              <p className="mono">Компания</p>
              {companyLinks.map((item) => (
                <a key={item.path} href={item.path}>{item.label}</a>
              ))}
            </div>
          </nav>
        </div>

        <div className="footer__navline" aria-hidden="true">
          {nav.map((item) => (
            <a key={item.href} href={item.href}>{item.label}</a>
          ))}
        </div>

        <div className="footer__bottom">
          <span className="mono">© {site.year} {site.name}</span>
          <p>{footerNote}</p>
          <a href="#top" className="footer__up mono">наверх ↑</a>
        </div>

        <div className="footer__word" aria-hidden="true">
          <span>ВНЕДРЕНО</span>
          <span>.</span>
        </div>
        <p className="footer__made mono">
          <span className="pulse-dot" /> сделано в Бресте · выезд по всей Беларуси
        </p>
      </div>
    </footer>
  );
}
