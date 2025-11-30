import { process } from '../content.js';
import { ArrowUpRight, Spark } from './Icons.jsx';
import SectionHead from './SectionHead.jsx';

export default function Process() {
  return (
    <section className="section process" id="process" aria-labelledby="process-title">
      <div className="container">
        <SectionHead
          index="04"
          label="Как запускаем"
          id="process-title"
          title={
            <>
              От аудита до работающего{' '}
              <br />
              <span className="text-accent">инструмента</span> — 4 шага
            </>
          }
          aside="Не продаём «пилот навсегда». Каждый этап заканчивается результатом, который можно проверить: карта процессов, прототип на ваших данных, работающая интеграция, обученная команда."
        />

        <div className="process__grid">
          <span className="process__line" aria-hidden="true" />
          {process.map((item, index) => (
            <article
              className="process__step"
              key={item.step}
              data-reveal
              style={{ '--reveal-delay': `${index * 80}ms` }}
            >
              <div className="process__node">
                <span className="mono">{item.step}</span>
              </div>
              <div className="process__card">
                <span className="process__duration mono">{item.duration}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
                <div className="process__tags">
                  {item.tags.map((tag) => (
                    <span key={tag} className="tag-chip">{tag}</span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="process__foot" data-reveal>
          <span className="process__foot-icon"><Spark className="icon" /></span>
          <p>
            <b>Первый результат — за 4–6 недель.</b> Пилот можно остановить на любом этапе: данные, модели
            и доступы остаются у предприятия.
          </p>
          <a href="#contact" className="process__foot-link">
            Обсудить старт
            <ArrowUpRight className="icon icon--sm" />
          </a>
        </div>
      </div>
    </section>
  );
}
