import { useEffect, useRef, useState } from 'react';
import { nav, site } from '../content.js';
import { Menu, Close, ArrowUpRight, MapPin, Mail, Telegram, Logo } from './Icons.jsx';
import { useScrollEffects } from '../hooks.js';

export default function Header({ home = true, contactHref }) {
  const href = contactHref || (home ? '#contact' : '/#contact');
  const [open, setOpen] = useState(false);
  const headerRef = useRef(null);
  const progressRef = useRef(null);
  const menuRef = useRef(null);

  useScrollEffects(headerRef, progressRef);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.documentElement.classList.add('is-locked');
    const timer = setTimeout(() => {
      menuRef.current?.querySelector('a, button')?.focus();
    }, 80);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.documentElement.classList.remove('is-locked');
      clearTimeout(timer);
    };
  }, [open]);

  useEffect(() => {
    const mql = window.matchMedia('(min-width: 981px)');
    const onChange = () => {
      if (mql.matches) setOpen(false);
    };
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  const close = () => setOpen(false);

  return (
    <header className={`site-header${open ? ' is-menu-open' : ''}`} ref={headerRef}>
      <div className="scroll-line" aria-hidden="true">
        <span ref={progressRef} />
      </div>
      <div className="container header__inner">
        <Logo href={home ? '#top' : '/'} />
        <nav className="header__nav" aria-label="Основная навигация">
          {nav.map((item) => (
            <a key={item.href} href={item.href} className="header__link">
              {item.label}
            </a>
          ))}
        </nav>
        <div className="header__actions">
          <span className="header__geo" aria-label="Работаем по всей Беларуси, штаб — в Бресте">
            <span className="pulse-dot" />
            Беларусь · штаб в Бресте
          </span>
          <a href={href} className="btn btn--primary btn--sm header__cta" aria-label="Оставить заявку">
            <span className="header__cta-full">Оставить заявку</span>
            <span className="header__cta-short">Заявка</span>
            <ArrowUpRight className="icon icon--sm" />
          </a>
          <button
            className="burger"
            type="button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Закрыть меню' : 'Открыть меню'}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <Close /> : <Menu />}
          </button>
        </div>
      </div>

      <div
        id="mobile-menu"
        className={`mobile-menu${open ? ' is-open' : ''}`}
        aria-hidden={!open}
        ref={menuRef}
      >
        <div className="mobile-menu__inner">
          <p className="mobile-menu__label mono">Навигация</p>
          <nav className="mobile-menu__nav" aria-label="Мобильная навигация">
            {nav.map((item, index) => (
              <a
                key={item.href}
                href={item.href}
                onClick={close}
                tabIndex={open ? 0 : -1}
                style={{ '--i': index }}
              >
                <span className="mono">0{index + 1}</span>
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mobile-menu__footer">
            <a href={site.telegram} className="mobile-menu__contact" target="_blank" rel="noreferrer">
              <Telegram className="icon" /> {site.telegramLabel}
            </a>
            <a href={`mailto:${site.email}`} className="mobile-menu__contact">
              <Mail className="icon" /> {site.email}
            </a>
            <p className="mobile-menu__geo">
              <MapPin className="icon" /> {site.location}
            </p>
            <a href={href} className="btn btn--primary mobile-menu__cta" onClick={close} tabIndex={open ? 0 : -1}>
              Оставить заявку
              <ArrowUpRight className="icon" />
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
