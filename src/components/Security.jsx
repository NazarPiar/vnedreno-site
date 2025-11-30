import { security, securityChain } from '../content.js';
import { CheckCircle, Cpu, Layers, Shield } from './Icons.jsx';
import SectionHead from './SectionHead.jsx';

const icons = [Shield, Layers, Cpu, CheckCircle];

export default function Security() {
  return (
    <section className="section security" id="security" aria-labelledby="security-title">
      <div className="container">
        <SectionHead
          index="06"
          label="Данные и доступ"
          id="security-title"
          title={
            <>
              Чертежи не уходят{' '}
              <br />
              в <span className="text-accent">чужое облако</span>
            </>
          }
          aside="По умолчанию решение живёт в контуре предприятия. Мы не обучаем модели на ваших данных без письменного разрешения и не передаём документы третьим лицам."
        />

        <div className="security__layout">
          <div className="security__grid">
            {security.map((item, index) => {
              const Icon = icons[index];
              return (
                <article
                  className="security__card"
                  key={item.title}
                  data-spot
                  data-reveal
                  style={{ '--reveal-delay': `${index * 70}ms` }}
                >
                  <span className="security__icon"><Icon /></span>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                  <span className="security__no mono">0{index + 1}</span>
                </article>
              );
            })}
          </div>

          <div className="security__scheme" data-reveal style={{ '--reveal-delay': '200ms' }}>
            <div className="scheme__head">
              <span className="mono"><span className="pulse-dot" /> контур предприятия</span>
              <span className="mono">default</span>
            </div>
            <div className="scheme__body">
              <span className="scheme__frame" aria-hidden="true" />
              {securityChain.map((item, index) => (
                <div className="scheme__node" key={item}>
                  <span className="scheme__node-no mono">{String(index + 1).padStart(2, '0')}</span>
                  <span className="scheme__node-name">{item}</span>
                  {index < securityChain.length - 1 ? (
                    <span className="scheme__arrow" aria-hidden="true">↓</span>
                  ) : null}
                </div>
              ))}
              <div className="scheme__lock">
                <Shield className="icon icon--sm" />
                модель и данные — на вашей стороне
              </div>
            </div>
            <div className="scheme__foot mono">
              <span>NDA</span>
              <span>RBAC</span>
              <span>audit log</span>
              <span>on-prem</span>
            </div>
          </div>
        </div>

        <p className="security__note" data-reveal>
          Нужно облако для тяжёлых моделей? Объясним риски, обезличим данные и оставим решение за вами —
          письменно.
        </p>
      </div>
    </section>
  );
}
