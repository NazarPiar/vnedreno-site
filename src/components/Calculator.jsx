import { useState } from 'react';
import { calcScenarios } from '../content.js';
import { ArrowUpRight, Spark } from './Icons.jsx';
import SectionHead from './SectionHead.jsx';

const WEEKS_PER_MONTH = 4.33;
const DEFAULTS = { people: 25, hours: 8, rate: 32 };

function group(value) {
  return String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
}

function percent(value) {
  return `${Math.round(value * 100)}%`;
}

export default function Calculator() {
  const [scenario, setScenario] = useState('docs');
  const [people, setPeople] = useState(DEFAULTS.people);
  const [hours, setHours] = useState(DEFAULTS.hours);
  const [rate, setRate] = useState(DEFAULTS.rate);

  const current = calcScenarios.find((item) => item.id === scenario) || calcScenarios[0];
  const routineHours = people * hours * WEEKS_PER_MONTH;
  const savedHours = Math.round(routineHours * current.share);
  const savedMoney = savedHours * rate;
  const savedYear = savedMoney * 12;
  const workdays = Math.round(savedHours / 8);

  const reset = () => {
    setPeople(DEFAULTS.people);
    setHours(DEFAULTS.hours);
    setRate(DEFAULTS.rate);
    setScenario('docs');
  };

  return (
    <section className="section calc" id="calc" aria-labelledby="calc-title">
      <div className="container">
        <SectionHead
          index="05"
          label="Экономика пилота"
          id="calc-title"
          title={
            <>
              Сколько времени{' '}
              <br />
              вернёт <span className="text-accent">ИИ</span>
            </>
          }
          aside="Прикидка по вашей команде и рутине. Это не прибыль и не оферта: до старта считаем точные метрики вместе, после пилота — фактический эффект."
        />

        <div className="calc__panel" data-reveal>
          <div className="calc__controls">
            <div className="calc__scenario">
              <span className="calc__label mono">Участок</span>
              <div className="segmented" role="group" aria-label="Выбор сценария для расчёта">
                {calcScenarios.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={item.id === scenario ? 'is-active' : ''}
                    aria-pressed={item.id === scenario}
                    onClick={() => setScenario(item.id)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <p className="calc__scenario-title">{current.title}</p>
            </div>

            <label className="range-field" htmlFor="calc-people">
              <span className="range-field__top">
                <span>Сотрудников в процессе</span>
                <output className="mono">{people}</output>
              </span>
              <input
                id="calc-people"
                type="range"
                min="3"
                max="200"
                step="1"
                value={people}
                onChange={(event) => setPeople(Number(event.target.value))}
                style={{ '--fill': `${((people - 3) / 197) * 100}%` }}
              />
              <span className="range-field__scale mono"><span>3</span><span>200</span></span>
            </label>

            <label className="range-field" htmlFor="calc-hours">
              <span className="range-field__top">
                <span>Часов рутины в неделю на человека</span>
                <output className="mono">{hours} ч</output>
              </span>
              <input
                id="calc-hours"
                type="range"
                min="2"
                max="24"
                step="1"
                value={hours}
                onChange={(event) => setHours(Number(event.target.value))}
                style={{ '--fill': `${((hours - 2) / 22) * 100}%` }}
              />
              <span className="range-field__scale mono"><span>2 ч</span><span>24 ч</span></span>
            </label>

            <label className="range-field" htmlFor="calc-rate">
              <span className="range-field__top">
                <span>Стоимость часа, BYN</span>
                <output className="mono">{rate} BYN</output>
              </span>
              <input
                id="calc-rate"
                type="range"
                min="10"
                max="120"
                step="1"
                value={rate}
                onChange={(event) => setRate(Number(event.target.value))}
                style={{ '--fill': `${((rate - 10) / 110) * 100}%` }}
              />
              <span className="range-field__scale mono"><span>10</span><span>120</span></span>
            </label>

            <div className="calc__controls-foot">
              <span className="calc__share mono">
                <Spark className="icon icon--xs" /> доля рутины, закрываемая ИИ: {percent(current.share)}
              </span>
              <button type="button" className="calc__reset" onClick={reset}>Сбросить</button>
            </div>
          </div>

          <div className="calc__result">
            <span className="calc__result-glow" aria-hidden="true" />
            <div className="calc__result-head">
              <span className="mono">оценка экономии времени</span>
              <span className="calc__badge mono">BYN / мес</span>
            </div>
            <div className="calc__big">
              <span className="calc__big-number">{group(savedMoney)}</span>
              <span className="calc__big-currency">BYN</span>
            </div>
            <p className="calc__big-caption">
              ≈ {group(savedYear)} BYN в год · {group(savedHours)} ч в месяц
            </p>

            <div className="calc__split" aria-hidden="true">
              <span style={{ width: `${current.share * 100}%` }} />
            </div>
            <div className="calc__split-legend mono">
              <span><i className="dot-lime" /> автоматизируем</span>
              <span><i className="dot-muted" /> остаётся людям</span>
            </div>

            <dl className="calc__rows">
              <div>
                <dt>Свободное время команды</dt>
                <dd className="mono">{group(savedHours)} ч / мес</dd>
              </div>
              <div>
                <dt>Это рабочих дней в месяц</dt>
                <dd className="mono">≈ {group(workdays)}</dd>
              </div>
              <div>
                <dt>Часов рутины до автоматизации</dt>
                <dd className="mono">{group(routineHours)} ч / мес</dd>
              </div>
            </dl>

            <p className="calc__formula mono">
              {people} чел × {hours} ч × 4,33 нед × {percent(current.share)} = {group(savedHours)} ч/мес
            </p>

            <a href="#contact" className="btn btn--primary calc__cta">
              Проверить на моих процессах
              <ArrowUpRight className="icon" />
            </a>
            <p className="calc__disclaimer">
              Оценка не учитывает стоимость внедрения, налоги, простои и рост объёмов. Не является
              обещанием результата.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
