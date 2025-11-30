import { useEffect, useRef, useState } from 'react';
import { heroStats, site } from '../content.js';
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Shield,
  Spark,
} from './Icons.jsx';

const AUTOPLAY_MS = 6500;

const zones = [
  { no: '01', label: 'Учёт и 1С', tasks: 'заявки · документы · отчёты', start: true },
  { no: '02', label: 'Документы', tasks: 'нормоконтроль · архив · стандарты', start: true },
  { no: '03', label: 'Производство', tasks: 'нормы · план · качество' },
  { no: '04', label: 'Продажи', tasks: 'КП · прайсы · обращения', start: true },
  { no: '05', label: 'Знания', tasks: 'регламенты · история проектов' },
  { no: '06', label: 'Клиенты', tasks: 'сайт · бот · портал' },
];

const views = [
  { id: 'map', tab: 'Карта', foot: 'карта процессов' },
  { id: 'inbox', tab: 'Заявки', foot: 'заявки в 1С' },
  { id: 'docs', tab: 'Документы', foot: 'проверка документов' },
  { id: 'quote', tab: 'КП', foot: 'коммерческое предложение' },
];

function MapView() {
  return (
    <div className="hero-view__body hero-view__body--map">
      <div className="hero-map__grid">
        {zones.map((zone) => (
          <div className={`hero-map__zone${zone.start ? ' is-start' : ''}`} key={zone.no}>
            <div className="hero-map__top">
              <span className="hero-map__no mono">{zone.no}</span>
              {zone.start ? <span className="hero-map__flag mono">старт</span> : null}
            </div>
            <b>{zone.label}</b>
            <span className="hero-map__tasks mono">{zone.tasks}</span>
          </div>
        ))}
      </div>
      <div className="hero-map__legend mono">
        <span><i className="hero-map__dot" /> с чего начинают</span>
        <span><i className="hero-map__dot hero-map__dot--soft" /> расширение</span>
      </div>
    </div>
  );
}

function InboxView() {
  return (
    <div className="hero-view__body hero-inbox">
      <div className="hero-inbox__list">
        <div className="hero-msg is-active">
          <span className="hero-msg__from">ООО «Вектор»</span>
          <span className="hero-msg__sub">Заявка на 3 позиции</span>
          <span className="hero-msg__time mono">09:41</span>
        </div>
        <div className="hero-msg">
          <span className="hero-msg__from">ИП Ковалёв</span>
          <span className="hero-msg__sub">Уточнение по счёту</span>
          <span className="hero-msg__time mono">09:18</span>
        </div>
        <div className="hero-msg">
          <span className="hero-msg__from">ТД «Ритм»</span>
          <span className="hero-msg__sub">Повторный заказ</span>
          <span className="hero-msg__time mono">08:56</span>
        </div>
        <div className="hero-msg">
          <span className="hero-msg__from">ООО «Стройтех»</span>
          <span className="hero-msg__sub">Запрос прайса</span>
          <span className="hero-msg__time mono">08:32</span>
        </div>
      </div>
      <div className="hero-parse">
        <div className="hero-parse__head mono">
          <span>ассистент собрал</span>
          <span className="hero-parse__state">черновик</span>
        </div>
        <dl className="hero-fields">
          <div><dt>Клиент</dt><dd>ООО «Вектор»</dd></div>
          <div><dt>Позиций</dt><dd>3</dd></div>
          <div><dt>Срок</dt><dd>5 дней</dd></div>
          <div><dt>Сумма</dt><dd>4 280 BYN</dd></div>
        </dl>
        <div className="hero-parse__foot mono">
          <Check className="icon icon--xs" /> передано в 1С
        </div>
      </div>
    </div>
  );
}

const docRows = [
  { page: '03', check: 'основная надпись', state: 'ok' },
  { page: '07', check: 'обозначение', state: 'warn' },
  { page: '09', check: 'спецификация', state: 'warn' },
  { page: '12', check: 'ссылки и примечания', state: 'ok' },
];

function DocsView() {
  return (
    <div className="hero-view__body hero-docs">
      <div className="hero-docs__list">
        {docRows.map((row) => (
          <div className={`hero-doc${row.state === 'warn' ? ' is-warn' : ''}`} key={row.page}>
            <span className="hero-doc__page mono">лист {row.page}</span>
            <span className="hero-doc__check">{row.check}</span>
            <span className="hero-doc__state mono">{row.state === 'warn' ? 'замечание' : 'ок'}</span>
          </div>
        ))}
      </div>
      <div className="hero-docs__score">
        <div className="hero-docs__num">
          <b>4</b>
          <span className="mono">замечания<br />на 12 листах</span>
        </div>
        <div className="hero-docs__bar" aria-hidden="true">
          <span />
        </div>
        <span className="hero-docs__note mono">проверка 2 мин · без правок вручную</span>
      </div>
    </div>
  );
}

const quoteRows = [
  { name: 'Фланец DN50', qty: '8 шт', price: '42', sum: '336' },
  { name: 'Кран шаровой', qty: '4 шт', price: '118', sum: '472' },
  { name: 'Труба 57×3,5', qty: '24 м', price: '31', sum: '744' },
  { name: 'Крепёж', qty: '1 компл.', price: '88', sum: '88' },
];

function QuoteView() {
  return (
    <div className="hero-view__body hero-quote">
      <div className="hero-quote__table">
        <div className="hero-quote__row hero-quote__row--head mono">
          <span>позиция</span>
          <span>кол-во</span>
          <span>цена</span>
          <span>сумма</span>
        </div>
        {quoteRows.map((row) => (
          <div className="hero-quote__row" key={row.name}>
            <span className="hero-quote__name">{row.name}</span>
            <span className="mono">{row.qty}</span>
            <span className="mono">{row.price}</span>
            <span className="mono">{row.sum}</span>
          </div>
        ))}
      </div>
      <div className="hero-quote__foot">
        <span className="mono">4 позиции · цены из библиотеки</span>
        <span className="hero-quote__total">
          <span className="mono">итого</span>
          <b>1 640 BYN</b>
        </span>
      </div>
      <span className="hero-quote__time mono">собрано за 38 секунд</span>
    </div>
  );
}

function HeroConsole() {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovering, setHovering] = useState(false);
  const [epoch, setEpoch] = useState(0);
  const startRef = useRef(null);
  const view = views[active];

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPlaying(false);
  }, []);

  const paused = !playing || hovering;

  useEffect(() => {
    if (paused) return undefined;
    const timer = setTimeout(() => {
      setActive((index) => (index + 1) % views.length);
    }, AUTOPLAY_MS);
    return () => clearTimeout(timer);
  }, [paused, active, epoch]);

  const goTo = (index) => {
    if (index === active) return;
    setActive(index);
    setEpoch((value) => value + 1);
  };

  const next = () => {
    setActive((index) => (index + 1) % views.length);
    setEpoch((value) => value + 1);
  };

  const prev = () => {
    setActive((index) => (index - 1 + views.length) % views.length);
    setEpoch((value) => value + 1);
  };

  const onKeyDown = (event) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      next();
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      prev();
    }
  };

  const onPointerDown = (event) => {
    if (event.pointerType !== 'touch') return;
    startRef.current = { x: event.clientX, y: event.clientY };
  };

  const onPointerUp = (event) => {
    if (!startRef.current || event.pointerType !== 'touch') return;
    const dx = event.clientX - startRef.current.x;
    const dy = event.clientY - startRef.current.y;
    startRef.current = null;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
    if (dx < 0) next();
    else prev();
  };

  return (
    <div
      className="console console--slider"
      onPointerEnter={() => setHovering(true)}
      onPointerLeave={() => setHovering(false)}
      onFocusCapture={() => setHovering(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setHovering(false);
      }}
    >
      <div className="console__bar">
        <div className="console__app">
          <span className="console__glyph" aria-hidden="true">В</span>
          <b>Внедрено.Демо</b>
          <span className="console__tag">live</span>
        </div>
        <span className="console__status">
          <span className="pulse-dot" /> on-prem
        </span>
      </div>

      <div className="console__toolbar hero-toolbar">
        <div className="hero-tabs" role="tablist" aria-label="Демонстрация сценариев">
          {views.map((item, index) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={index === active}
              aria-controls="hero-stage"
              className={`hero-tab${index === active ? ' is-active' : ''}`}
              onClick={() => goTo(index)}
            >
              <span className="hero-tab__no mono">{String(index + 1).padStart(2, '0')}</span>
              {item.tab}
            </button>
          ))}
        </div>
        <div className="hero-nav">
          <button type="button" className="hero-nav__btn" onClick={prev} aria-label="Предыдущий сценарий">
            <ChevronLeft className="icon icon--xs" />
          </button>
          <button type="button" className="hero-nav__btn" onClick={next} aria-label="Следующий сценарий">
            <ChevronRight className="icon icon--xs" />
          </button>
        </div>
      </div>

      <div
        className="console__sheet hero-stage"
        id="hero-stage"
        role="tabpanel"
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
      >
        <p className="sr-only" aria-live="polite">
          Сценарий {active + 1} из {views.length}: {view.tab}
        </p>
        <div className="hero-view" key={view.id}>
          <div className="hero-view__head mono">
            <span>{view.id === 'map' ? 'карта процессов предприятия' : view.foot}</span>
            <span className="hero-view__live">
              <span className="pulse-dot" /> {view.id === 'map' ? 'ии-слой' : 'демо'}
            </span>
          </div>
          {view.id === 'map' ? <MapView /> : null}
          {view.id === 'inbox' ? <InboxView /> : null}
          {view.id === 'docs' ? <DocsView /> : null}
          {view.id === 'quote' ? <QuoteView /> : null}
        </div>
      </div>

      <div className="console__foot">
        <div className="console__score">
          <b>{String(active + 1).padStart(2, '0')}</b>
          <span>/ 04</span>
          <small>{view.foot}</small>
        </div>
        <div className="console__checks mono">
          <span><Check className="icon icon--xs" /> NDA</span>
          <span><Check className="icon icon--xs" /> локальные модели</span>
          <span><Check className="icon icon--xs" /> выезд по Беларуси</span>
        </div>
        <div className="console__progress" aria-hidden="true">
          <span
            key={`${active}-${epoch}-${paused}`}
            className={paused ? 'is-paused' : ''}
            style={{ animationDuration: `${AUTOPLAY_MS}ms` }}
          />
        </div>
      </div>
    </div>
  );
}

export default function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__backdrop" aria-hidden="true">
        <div className="hero__grid" />
      </div>

      <div className="container hero__inner">
        <div className="hero__copy">
          <p className="eyebrow" data-reveal>
            <span className="eyebrow__dot" />
            ИИ-инженерия · вся Беларусь
          </p>

          <h1 id="hero-title" className="hero__title" data-reveal style={{ '--reveal-delay': '60ms' }}>
            Внедрение ИИ{' '}
            <br />
            <span className="hero__accent">
              на предприятии
              <svg className="hero__underline" viewBox="0 0 320 16" preserveAspectRatio="none" aria-hidden="true">
                <path d="M4 11C82 3 158 15 316 5" />
              </svg>
            </span>
          </h1>
          <p className="hero__aside" data-reveal style={{ '--reveal-delay': '120ms' }}>
            <span className="hero__aside-line" aria-hidden="true" />любой участок · пилот за 3–4 недели
          </p>

          <p className="hero__lede" data-reveal style={{ '--reveal-delay': '180ms' }}>
            Внедряем ИИ в работу предприятия: учёт, документы, производство, продажи. Начинаем с участка, где
            эффект виден за месяц, — на ваших данных и в вашем контуре.
          </p>

          <div className="hero__actions" data-reveal style={{ '--reveal-delay': '240ms' }}>
            <a href="#contact" className="btn btn--primary btn--lg">
              <span>Обсудить пилот</span>
              <ArrowUpRight className="icon" />
            </a>
            <a href="#solutions" className="btn btn--ghost btn--lg">
              9 сценариев
              <ArrowDown className="icon" />
            </a>
          </div>

          <div className="hero__micro mono" data-reveal style={{ '--reveal-delay': '300ms' }}>
            <span><Shield className="icon icon--xs" /> NDA</span>
            <span><Cpu className="icon icon--xs" /> локальные модели</span>
            <span><Spark className="icon icon--xs" /> выезд по Беларуси</span>
          </div>

          <dl className="hero__stats" data-reveal style={{ '--reveal-delay': '360ms' }}>
            {heroStats.map((stat) => (
              <div key={stat.label} className="hero__stat">
                <dt>
                  <b>{stat.value}</b>
                  {stat.unit ? <span>{stat.unit}</span> : null}
                </dt>
                <dd>{stat.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="hero__visual" data-reveal style={{ '--reveal-delay': '180ms' }}>
          <div className="hero__console-wrap">
            <HeroConsole />
          </div>
        </div>
      </div>

      <div className="container hero__bottom">
        <a className="hero__scroll" href="#solutions" aria-label="Перейти к сценариям">
          <span className="hero__scroll-line" aria-hidden="true" />
          <span className="mono">листайте</span>
        </a>
        <p className="hero__note mono" aria-hidden="true">
          {site.coords} · 3–4 недели до пилота
        </p>
      </div>
    </section>
  );
}
