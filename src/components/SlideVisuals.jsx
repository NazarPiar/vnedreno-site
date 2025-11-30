import { Check, Doc, Spark } from './Icons.jsx';

function Shell({ title, tag, children, foot }) {
  return (
    <div className="viz">
      <div className="viz__head">
        <span className="viz__title">
          <span className="viz__dot" aria-hidden="true" />
          {title}
        </span>
        <span className="viz__tag mono">{tag}</span>
      </div>
      <div className="viz__body">{children}</div>
      {foot ? <div className="viz__foot mono">{foot}</div> : null}
    </div>
  );
}

function Gost() {
  return (
    <Shell title="Нормоконтроль · лист 12" tag="VLM + правила" foot="3 замечания · 45 листов принято">
      <div className="mini-sheet">
        <svg viewBox="0 0 300 180" aria-hidden="true">
          <rect x="3" y="3" width="294" height="174" fill="#e9ece4" />
          <rect x="8" y="8" width="284" height="164" fill="none" stroke="#31402f" strokeWidth="0.8" />
          <circle cx="108" cy="82" r="48" fill="none" stroke="#31402f" strokeWidth="0.7" />
          <circle cx="108" cy="82" r="18" fill="none" stroke="#31402f" strokeWidth="0.7" />
          <circle cx="108" cy="82" r="36" fill="none" stroke="#31402f" strokeWidth="0.5" strokeDasharray="6 2 2 2" />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((index) => {
            const a = (index * Math.PI) / 4 + Math.PI / 8;
            return (
              <circle key={index} cx={108 + Math.cos(a) * 36} cy={82 + Math.sin(a) * 36} r="3.6" fill="#e9ece4" stroke="#31402f" strokeWidth="0.6" />
            );
          })}
          <path d="M45 142h126M45 138v8M171 138v8M60 82v60M156 82v60" fill="none" stroke="#7c8f7d" strokeWidth="0.5" />
          <rect x="196" y="126" width="88" height="38" fill="none" stroke="#31402f" strokeWidth="0.7" />
          <path d="M196 138h88M196 150h88M230 126v38M260 126v38" stroke="#31402f" strokeWidth="0.4" />
          <rect x="194" y="124" width="92" height="42" fill="none" stroke="#c8451d" strokeWidth="1.2" strokeDasharray="4 3" />
          <circle cx="281" cy="159" r="4" fill="none" stroke="#c8451d" strokeWidth="1" />
          <path d="M279 157l4 4M283 157l-4 4" stroke="#c8451d" strokeWidth="0.8" />
          <path d="M38 30h44M38 30v44" fill="none" stroke="#c8451d" strokeWidth="1" />
        </svg>
        <span className="mini-sheet__badge">лист 12 / 48</span>
      </div>

      <div className="check-list">
        <div className="check-row">
          <span>Основная надпись</span>
          <span className="state state--ok"><Check className="icon icon--xs" /> ок</span>
        </div>
        <div className="check-row">
          <span>Обозначение и рамка</span>
          <span className="state state--ok"><Check className="icon icon--xs" /> ок</span>
        </div>
        <div className="check-row is-warn">
          <span>Высота шрифта</span>
          <span className="state state--warn"><span className="finding__dot" /> 2,8 мм</span>
        </div>
        <div className="check-row">
          <span>Связь со спецификацией</span>
          <span className="state state--ok"><Check className="icon icon--xs" /> 2 связи</span>
        </div>
      </div>
    </Shell>
  );
}

function Labor() {
  const bars = [
    { h: 46, plan: 60 },
    { h: 72, plan: 68 },
    { h: 58, plan: 72 },
    { h: 84, plan: 80 },
    { h: 64, plan: 70 },
    { h: 90, plan: 88 },
  ];
  return (
    <Shell title="Нормирование · партия 240 шт." tag="ML-прогноз" foot="пересчёт при изменении маршрута">
      <div className="chart-block">
        <div className="chart-block__top">
          <span className="mono">Трудоёмкость по операциям, ч</span>
          <span className="badge badge--lime">−38% времени</span>
        </div>
        <div className="bar-chart" aria-hidden="true">
          {bars.map((bar, index) => (
            <div className="bar-chart__col" key={index}>
              <span className="bar-chart__plan" style={{ bottom: `${bar.plan}%` }} />
              <span className="bar-chart__bar" style={{ height: `${bar.h}%` }} />
            </div>
          ))}
        </div>
        <div className="bar-chart__axis mono" aria-hidden="true">
          <span>токарная</span><span>фрезерная</span><span>сверлильная</span><span>слесарная</span><span>сборка</span><span>контроль</span>
        </div>
      </div>
      <div className="data-table">
        <div className="data-table__row data-table__row--head mono">
          <span>операция</span><span>норма</span><span>факт</span>
        </div>
        <div className="data-table__row">
          <span>Токарная 010</span><span className="mono">00:42</span><span className="mono is-warn">00:51</span>
        </div>
        <div className="data-table__row">
          <span>Фрезерная 020</span><span className="mono">01:18</span><span className="mono">01:11</span>
        </div>
      </div>
    </Shell>
  );
}

function Archive() {
  return (
    <Shell title="Архив · поиск" tag="OCR + эмбеддинги" foot="доступ наследуется от папок предприятия">
      <div className="searchbar">
        <span className="searchbar__lens" aria-hidden="true" />
        <span>фланец DN80, старая версия</span>
        <span className="searchbar__key mono">↵</span>
      </div>
      <div className="result-list">
        <div className="result-row">
          <span className="result-row__icon"><Doc className="icon" /></span>
          <span className="result-row__main">
            <b>112-24.00.00 СБ · фланец</b>
            <small className="mono">PDF · 2019 · 12 листов</small>
          </span>
          <span className="result-row__match mono">98%</span>
        </div>
        <div className="result-row">
          <span className="result-row__icon"><Doc className="icon" /></span>
          <span className="result-row__main">
            <b>Замена 112-24.01 · версия 2</b>
            <small className="mono">PDF · 2023 · связана с 4 документами</small>
          </span>
          <span className="result-row__match mono">94%</span>
        </div>
        <div className="result-row">
          <span className="result-row__icon"><Doc className="icon" /></span>
          <span className="result-row__main">
            <b>Спецификация 112-24.00.00</b>
            <small className="mono">XLSX · актуальная</small>
          </span>
          <span className="result-row__match mono">91%</span>
        </div>
      </div>
      <div className="tag-row">
        <span className="tag-chip">старая версия</span>
        <span className="tag-chip">DN80</span>
        <span className="tag-chip">2019</span>
      </div>
    </Shell>
  );
}

function Kp() {
  return (
    <Shell title="Коммерческое предложение" tag="LLM + прайс" foot="шаблон DOCX · согласование 1 из 2">
      <div className="kp-doc">
        <div className="kp-doc__head">
          <span className="kp-doc__logo">B</span>
          <span>
            <b>КП № 218 от 26.11</b>
            <small className="mono">ООО «Заказчик» · срок 18 дней</small>
          </span>
          <span className="badge badge--lime">черновик готов</span>
        </div>
        {[
          ['Фланец 112-24', '24 шт.', '1 280,00'],
          ['Вал 112-31', '8 шт.', '940,00'],
          ['Сборка узла', '4 компл.', '2 460,00'],
        ].map(([name, qty, price]) => (
          <div className="kp-doc__row" key={name}>
            <span>{name}</span>
            <span className="mono">{qty}</span>
            <span className="mono">{price}</span>
          </div>
        ))}
        <div className="kp-doc__total">
          <span>Итого без НДС</span>
          <b className="mono">34 160,00 BYN</b>
        </div>
        <div className="kp-doc__stamp">сформировано за 9 мин</div>
      </div>
      <div className="kp-foot">
        <span className="mono">письмо → позиции → цены → PDF</span>
        <span className="state state--ok"><Check className="icon icon--xs" /> без ручной таблицы</span>
      </div>
    </Shell>
  );
}

function C1() {
  return (
    <Shell title="1С · заявка покупателя" tag="HTTP-сервис + LLM" foot="менеджер подтверждает — документ проводится">
      <div className="check-list">
        <div className="check-row">
          <span>Заявка разобрана из письма</span>
          <span className="state state--ok"><Check className="icon icon--xs" /> ок</span>
        </div>
        <div className="check-row">
          <span>Контрагент</span>
          <span className="state">ООО «Заказчик»</span>
        </div>
        <div className="check-row">
          <span>Номенклатура</span>
          <span className="state">Фланец 112-24 · 24 шт</span>
        </div>
        <div className="check-row">
          <span>Цена и остаток</span>
          <span className="state">1 280 BYN · есть</span>
        </div>
      </div>
      <div className="alert-card alert-card--compact">
        <span className="alert-card__icon">!</span>
        <span>
          <b>Скидка 12% выше лимита 10%</b>
          <small>черновик документа ждёт согласования руководителя</small>
        </span>
        <span className="badge badge--warn">проверка</span>
      </div>
    </Shell>
  );
}

function Plan() {
  const rows = [
    { name: 'Заказ 118', start: 2, width: 34, tone: 'lime' },
    { name: 'Заказ 121', start: 24, width: 40, tone: 'steel' },
    { name: 'Заказ 124', start: 44, width: 30, tone: 'steel' },
    { name: 'Термичка', start: 52, width: 38, tone: 'warn' },
    { name: 'Заказ 127', start: 70, width: 26, tone: 'steel' },
  ];
  return (
    <Shell title="План производства · неделя 48" tag="оптимизация" foot="пересчёт при смене приоритета заказа">
      <div className="gantt">
        <div className="gantt__head mono">
          <span>участок</span>
          <span>пн</span><span>ср</span><span>пт</span><span>вс</span>
        </div>
        {rows.map((row) => (
          <div className="gantt__row" key={row.name}>
            <span className="gantt__label">{row.name}</span>
            <span className="gantt__track">
              <span className={`gantt__bar gantt__bar--${row.tone}`} style={{ left: `${row.start}%`, width: `${row.width}%` }} />
            </span>
          </div>
        ))}
        <span className="gantt__now" aria-hidden="true" />
      </div>
      <div className="alert-card">
        <span className="alert-card__icon">!</span>
        <span>
          <b>Узкое место: термический участок</b>
          <small>сдвиг заказа 124 на 2 смены — предлагаем перенести заказ 127</small>
        </span>
        <span className="badge badge--warn">2 смены</span>
      </div>
    </Shell>
  );
}

function Vision() {
  return (
    <Shell title="ОТК · линия 3" tag="computer vision" foot="камера и модель в контуре цеха">
      <div className="vision-frame">
        <div className="vision-frame__bg">
          <span className="vision-part vision-part--1" />
          <span className="vision-part vision-part--2" />
          <span className="vision-part vision-part--3" />
        </div>
        <span className="vision-box vision-box--1"><i>скол · 0,94</i></span>
        <span className="vision-box vision-box--2"><i>ок · 0,99</i></span>
        <span className="vision-box vision-box--3"><i>смещение · 0,87</i></span>
        <span className="vision-frame__sweep" aria-hidden="true" />
        <span className="vision-frame__hud mono">CAM 03 · 25 fps</span>
        <span className="vision-frame__hud vision-frame__hud--right mono">REC</span>
      </div>
      <div className="vision-stats">
        <div><b className="mono">1 284</b><span>детали за смену</span></div>
        <div><b className="mono is-warn">0,8%</b><span>брак</span></div>
        <div><b className="mono">3</b><span>требуют решения</span></div>
      </div>
    </Shell>
  );
}

function Rag() {
  return (
    <Shell title="База знаний · ассистент" tag="RAG" foot="ответы только по документам предприятия">
      <div className="chat">
        <div className="chat__msg chat__msg--user">Как оформить допуск на сварной шов по ЕСКД?</div>
        <div className="chat__msg chat__msg--ai">
          <span className="chat__ai-badge"><Spark className="icon icon--xs" /> ассистент</span>
          <p>
            Укажите шов на сборочном чертеже, добавьте обозначение по ГОСТ 2.312 и ссылку на
            технологическую инструкцию. Для ответственных швов — запись в ведомости.
          </p>
          <div className="chat__sources">
            <span className="source-chip">ГОСТ 2.312-72</span>
            <span className="source-chip">Регламент 04-2025</span>
          </div>
        </div>
        <div className="chat__input mono">
          <span>спросить по документам…</span>
          <span className="chat__send">↵</span>
        </div>
      </div>
    </Shell>
  );
}

function Predict() {
  return (
    <Shell title="ТОиР · насосный узел" tag="телеметрия" foot="порог уведомления настраивается под оборудование">
      <div className="predict-chart">
        <div className="predict-chart__head">
          <span className="mono">вибрация, мм/с</span>
          <span className="badge badge--warn">аномалия</span>
        </div>
        <svg viewBox="0 0 320 120" aria-hidden="true">
          <defs>
            <linearGradient id="predict-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#c8451d" stopOpacity="0.28" />
              <stop offset="1" stopColor="#c8451d" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[24, 48, 72, 96].map((y) => (
            <line key={y} x1="0" y1={y} x2="320" y2={y} stroke="rgba(255,255,255,.07)" strokeWidth="0.7" />
          ))}
          <path d="M0 94C22 92 34 88 52 90S84 80 102 82s30-12 48-10 26 6 44 2 28-16 46-18 30 2 48-6v32H0Z" fill="url(#predict-fill)" />
          <path d="M0 94C22 92 34 88 52 90S84 80 102 82s30-12 48-10 26 6 44 2 28-16 46-18 30 2 48-6" fill="none" stroke="#c8451d" strokeWidth="1.6" />
          <circle cx="240" cy="56" r="4" fill="#c8451d" />
          <circle cx="240" cy="56" r="9" fill="none" stroke="#c8451d" strokeOpacity="0.4" />
        </svg>
      </div>
      <div className="alert-card alert-card--compact">
        <span className="alert-card__icon">!</span>
        <span>
          <b>Подшипник № 3: рост вибрации +18%</b>
          <small>прогноз: окно для планового ТО — ближайшие 6 дней</small>
        </span>
      </div>
      <div className="predict-foot">
        <span>остаточный ресурс</span>
        <b className="mono">78%</b>
        <span className="mini-bar"><i style={{ width: '78%' }} /></span>
      </div>
    </Shell>
  );
}

export default function SlideVisual({ type }) {
  switch (type) {
    case 'gost':
      return <Gost />;
    case 'labor':
      return <Labor />;
    case 'archive':
      return <Archive />;
    case 'kp':
      return <Kp />;
    case 'c1':
      return <C1 />;
    case 'plan':
      return <Plan />;
    case 'vision':
      return <Vision />;
    case 'rag':
      return <Rag />;
    case 'predict':
      return <Predict />;
    default:
      return null;
  }
}
