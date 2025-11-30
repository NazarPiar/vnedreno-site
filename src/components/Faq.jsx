import { faq, site } from '../content.js';
import { ArrowUpRight, Mail, Plus, Telegram } from './Icons.jsx';

export default function Faq() {
  return (
    <section className="section faq" id="faq" aria-labelledby="faq-title">
      <div className="container faq__layout">
        <div className="faq__aside">
          <p className="eyebrow" data-reveal>
            <span className="eyebrow__index mono">07</span>
            <span className="eyebrow__line" aria-hidden="true" />
            Вопросы
          </p>
          <h2 className="section-title" id="faq-title" data-reveal style={{ '--reveal-delay': '60ms' }}>
            Коротко{' '}
            <br />
            о <span className="text-accent">главном</span>
          </h2>
          <p className="faq__lede" data-reveal style={{ '--reveal-delay': '120ms' }}>
            Если ответа нет — напишите. Ответит инженер, который будет вести проект, а не менеджер по
            скриптам.
          </p>
          <div className="faq__contacts" data-reveal style={{ '--reveal-delay': '180ms' }}>
            <a href={site.telegram} target="_blank" rel="noreferrer" className="faq__contact">
              <Telegram className="icon icon--sm" />
              <span><b>Telegram</b><small>{site.telegramLabel}</small></span>
              <ArrowUpRight className="icon icon--xs" />
            </a>
            <a href={`mailto:${site.email}`} className="faq__contact">
              <Mail className="icon icon--sm" />
              <span><b>Почта</b><small>{site.email}</small></span>
              <ArrowUpRight className="icon icon--xs" />
            </a>
          </div>
          <a href="#contact" className="btn btn--ghost faq__cta" data-reveal style={{ '--reveal-delay': '240ms' }}>
            Задать свой вопрос
            <ArrowUpRight className="icon" />
          </a>
        </div>

        <div className="faq__list">
          {faq.map((item, index) => (
            <details
              className="faq__item"
              key={item.q}
              name="faq"
              open={index === 0 ? true : undefined}
              data-reveal
              style={{ '--reveal-delay': `${index * 40}ms` }}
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
      </div>
    </section>
  );
}
