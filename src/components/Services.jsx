import { services } from '../content.js';
import { ArrowUpRight, serviceIcons } from './Icons.jsx';
import SectionHead from './SectionHead.jsx';

function Art({ type }) {
  if (type === 'web') {
    return (
      <div className="art art--web" aria-hidden="true">
        <span className="art-browser">
          <i /><i /><i />
          <span className="art-browser__hero" />
          <span className="art-browser__line" />
          <span className="art-browser__line art-browser__line--short" />
          <span className="art-browser__grid"><b /><b /><b /></span>
        </span>
      </div>
    );
  }
  if (type === 'bot') {
    return (
      <div className="art art--bot" aria-hidden="true">
        <span className="art-bubble art-bubble--in">Заявка № 42</span>
        <span className="art-bubble art-bubble--out">Принято ✓</span>
        <span className="art-bubble art-bubble--in art-bubble--small">Срок — 3 дня</span>
      </div>
    );
  }
  if (type === 'integration') {
    return (
      <div className="art art--integration" aria-hidden="true">
        <span className="art-node">1С</span>
        <span className="art-link" />
        <span className="art-node art-node--lime">AI</span>
        <span className="art-link art-link--down" />
        <span className="art-node">PDM</span>
      </div>
    );
  }
  if (type === 'dash') {
    return (
      <div className="art art--dash" aria-hidden="true">
        <span className="art-kpi"><b>98%</b><i>план</i></span>
        <span className="art-chart">
          <i style={{ height: '34%' }} /><i style={{ height: '52%' }} /><i style={{ height: '44%' }} />
          <i style={{ height: '72%' }} /><i style={{ height: '66%' }} /><i style={{ height: '88%' }} />
        </span>
      </div>
    );
  }
  if (type === 'docs') {
    return (
      <div className="art art--docs" aria-hidden="true">
        <span className="art-doc">
          <i /><i /><i /><i /><i />
          <b>PDF</b>
        </span>
        <span className="art-scan" />
      </div>
    );
  }
  return (
    <div className="art art--voice" aria-hidden="true">
      {[18, 34, 56, 76, 52, 88, 62, 40, 70, 30, 48, 22].map((height, index) => (
        <i key={index} style={{ height: `${height}%` }} />
      ))}
    </div>
  );
}

export default function Services() {
  return (
    <section className="section services" id="services" aria-labelledby="services-title">
      <div className="container">
        <SectionHead
          index="02"
          label="Цифровой контур"
          id="services-title"
          title={
            <>
              Не только ИИ.{' '}
              <br />
              Всё, что <span className="text-accent">связывает</span> его с работой
            </>
          }
          aside="Сайт, бот, интеграция и дашборд — части одной системы. Собираем так, чтобы данные не переносились руками, а люди не меняли привычный процесс без причины."
        />

        <div className="bento">
          {services.map((service, index) => {
            const Icon = serviceIcons[service.id];
            return (
              <article
                className={`service-card service-card--${service.id}`}
                key={service.id}
                data-spot
                data-reveal
                style={{ '--reveal-delay': `${index * 60}ms` }}
              >
                <div className="service-card__top">
                  <span className="service-card__icon"><Icon /></span>
                  <span className="service-card__no mono">{service.no}</span>
                </div>
                <div className="service-card__text">
                  <h3>{service.title}</h3>
                  <p>{service.text}</p>
                </div>
                <div className="service-card__foot">
                  <div className="service-card__tags">
                    {service.tags.map((tag) => (
                      <span key={tag} className="tag-chip">{tag}</span>
                    ))}
                  </div>
                  <span className="service-card__arrow" aria-hidden="true">
                    <ArrowUpRight className="icon icon--sm" />
                  </span>
                </div>
                <Art type={service.id} />
              </article>
            );
          })}

          <article className="service-card service-card--cta" data-reveal style={{ '--reveal-delay': '360ms' }}>
            <span className="service-card__no mono">07 / custom</span>
            <h3>
              Нужно что-то{' '}
              <br />
              под ваш процесс?
            </h3>
            <p>Соберём сценарий, которого нет в списке. Начнём с аудита и расчёта эффекта.</p>
            <a href="#contact" className="btn btn--dark">
              Собрать сценарий
              <ArrowUpRight className="icon" />
            </a>
            <span className="service-card__cta-ring" aria-hidden="true" />
          </article>
        </div>
      </div>
    </section>
  );
}
