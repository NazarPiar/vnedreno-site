import { brest, coverageCities, site } from '../content.js';
import { ArrowUpRight, Check, MapPin, Telegram } from './Icons.jsx';

const main = brest.cities.find((city) => city.main);
const hubByRegion = new Map(
  brest.cities.filter((city) => city.hub).map((city) => [city.region, city]),
);
const cityByName = new Map(coverageCities.map((city) => [city.name, city]));

const labelClass = (city) => {
  const label = city.label || (city.x > 70 ? (city.y > 70 ? 'tl' : 'l') : city.y > 70 ? 't' : 'r');
  return label === 'r' ? '' : ` brest-node--${label}`;
};

export default function Brest() {
  return (
    <section className="section brest" id="brest" aria-labelledby="brest-title">
      <div className="container brest__layout">
        <div className="brest__copy">
          <p className="eyebrow" data-reveal>
            <span className="eyebrow__index mono">03</span>
            <span className="eyebrow__line" aria-hidden="true" />
            Брест · штаб команды
          </p>
          <h2 className="section-title" id="brest-title" data-reveal style={{ '--reveal-delay': '60ms' }}>
            Локальный подрядчик{' '}
            <br />
            вместо <span className="text-accent">удалённой</span> команды
          </h2>
          <p className="brest__lede" data-reveal style={{ '--reveal-delay': '120ms' }}>
            Мы в Бресте. Приезжаем на площадку, разбираемся в техпроцессе и запускаем пилот на реальных
            документах — без переноса данных в чужое облако. Брест и область — приоритет с выездом за 48 часов;
            Минск, Гомель, Витебск, Гродно и Могилёв — по согласованию. Машиностроение, металлообработка,
            СЭЗ «Брест», пищепром и логистика — наш основной фокус.
          </p>

          <dl className="brest__stats" data-reveal style={{ '--reveal-delay': '180ms' }}>
            <div>
              <dt><b>48</b><span>ч</span></dt>
              <dd>на выезд по Бресту и области</dd>
            </div>
            <div>
              <dt><b>6</b><span>городов</span></dt>
              <dd>областных центров в работе</dd>
            </div>
            <div>
              <dt><b>1</b><span>контакт</span></dt>
              <dd>инженер, а не колл-центр</dd>
            </div>
          </dl>

          <ul className="brest__points" data-reveal style={{ '--reveal-delay': '240ms' }}>
            {brest.points.map((point) => (
              <li key={point.title}>
                <span className="brest__check"><Check className="icon icon--sm" /></span>
                <span>
                  <b>{point.title}</b>
                  <small>{point.text}</small>
                </span>
              </li>
            ))}
          </ul>

          <div className="brest__actions" data-reveal style={{ '--reveal-delay': '300ms' }}>
            <a href="#contact" className="btn btn--primary">
              Назначить выезд
              <ArrowUpRight className="icon" />
            </a>
            <a href={site.telegram} className="btn btn--ghost" target="_blank" rel="noreferrer">
              <Telegram className="icon icon--sm" />
              {site.telegramLabel}
            </a>
          </div>

          <div className="brest__industries" data-reveal style={{ '--reveal-delay': '360ms' }}>
            {brest.industries.map((industry) => (
              <span key={industry} className="tag-chip">{industry}</span>
            ))}
          </div>

          <div className="brest__cities" data-reveal style={{ '--reveal-delay': '420ms' }}>
            <p className="brest__cities-label mono">Города · страницы и выезд</p>
            <ul className="brest__cities-list">
              {coverageCities.map((city) => (
                <li key={city.path}>
                  <a href={city.path}>
                    <b>{city.name}</b>
                    <span>{city.region}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="brest__map-wrap" data-reveal style={{ '--reveal-delay': '160ms' }}>
          <div className="brest-map" data-spot>
            <div className="brest-map__bar">
              <span className="mono"><span className="pulse-dot" /> BELARUS / COVERAGE</span>
              <span className="mono">LIVE</span>
            </div>
            <div className="brest-map__field">
              <span className="brest-map__grid" aria-hidden="true" />
              <span className="brest-map__sweep" aria-hidden="true" />
              <span className="brest-map__cross brest-map__cross--h" aria-hidden="true" />
              <span className="brest-map__cross brest-map__cross--v" aria-hidden="true" />
              <span className="brest-map__ring brest-map__ring--1" aria-hidden="true" />
              <span className="brest-map__ring brest-map__ring--2" aria-hidden="true" />
              <span className="brest-map__ring brest-map__ring--3" aria-hidden="true" />

              <svg className="brest-map__outline" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                <path d={brest.outline} />
              </svg>

              <svg className="brest-map__links" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                {brest.cities
                  .filter((city) => !city.main)
                  .map((city) => {
                    const hub = city.hub ? main : hubByRegion.get(city.region) || main;
                    const trunk = hub === main;
                    return (
                      <line
                        key={city.name}
                        className={trunk ? 'brest-link brest-link--trunk' : 'brest-link'}
                        x1={hub.x}
                        y1={hub.y}
                        x2={city.x}
                        y2={city.y}
                        strokeDasharray="1.3 1.4"
                      />
                    );
                  })}
              </svg>

              {brest.cities.map((city) => {
                const page = cityByName.get(city.name);
                const className = `brest-node${city.main ? ' brest-node--main' : ''}${
                  city.hub && !city.main ? ' brest-node--hub' : ''
                }${labelClass(city)}`;
                const style = { left: `${city.x}%`, top: `${city.y}%` };
                const inner = (
                  <>
                    <i aria-hidden="true" />
                    <span className="brest-node__label">{city.name}</span>
                  </>
                );
                return page ? (
                  <a
                    key={city.name}
                    href={page.path}
                    className={className}
                    style={style}
                    aria-label={`ИИ для бизнеса в ${page.nameIn}`}
                  >
                    {inner}
                  </a>
                ) : (
                  <span key={city.name} className={className} style={style}>
                    {inner}
                  </span>
                );
              })}

              <span className="brest-map__coords mono" aria-hidden="true">
                52.0976° N<br />23.7341° E
              </span>
              <span className="brest-map__caption mono">схема покрытия · не масштаб</span>
              <span className="brest-map__legend mono">
                <i aria-hidden="true" />
                областной центр · ссылка
              </span>
            </div>

            <div className="brest-map__foot">
              <span className="brest-map__badge">
                <MapPin className="icon icon--sm" />
                <span><b>Брест</b><small>штаб команды</small></span>
              </span>
              <span className="brest-map__note mono">вся Беларусь<br />48 ч — Брест и область</span>
            </div>
          </div>

          <div className="brest-map__float mono">
            <span className="pulse-dot" />
            пилот на площадке заказчика
          </div>
        </div>
      </div>
    </section>
  );
}
