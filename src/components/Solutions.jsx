import { useEffect, useRef, useState } from 'react';
import { slides } from '../content.js';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from './Icons.jsx';
import SectionHead from './SectionHead.jsx';
import SlideVisual from './SlideVisuals.jsx';

const AUTOPLAY_MS = 9000;

export default function Solutions() {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [epoch, setEpoch] = useState(0);
  const [direction, setDirection] = useState(1);
  const tabsRef = useRef(null);
  const stageRef = useRef(null);
  const startRef = useRef(null);
  const slide = slides[active];

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPlaying(false);
  }, []);

  useEffect(() => {
    if (!playing) return undefined;
    const timer = setTimeout(() => {
      setDirection(1);
      setActive((index) => (index + 1) % slides.length);
    }, AUTOPLAY_MS);
    return () => clearTimeout(timer);
  }, [playing, active, epoch]);

  useEffect(() => {
    const list = tabsRef.current;
    if (!list) return;
    const target = list.querySelector(`[data-tab="${active}"]`);
    if (!target) return;
    const left = target.offsetLeft - (list.clientWidth - target.offsetWidth) / 2;
    list.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
  }, [active]);

  const goTo = (index) => {
    if (index === active) return;
    setDirection(index > active ? 1 : -1);
    setActive(index);
  };

  const next = () => {
    setDirection(1);
    setActive((index) => (index + 1) % slides.length);
  };

  const prev = () => {
    setDirection(-1);
    setActive((index) => (index - 1 + slides.length) % slides.length);
  };

  const togglePlay = () => {
    setPlaying((value) => {
      if (!value) setEpoch((epochValue) => epochValue + 1);
      return !value;
    });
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
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy)) return;
    if (dx < 0) next();
    else prev();
  };

  return (
    <section className="section solutions" id="solutions" aria-labelledby="solutions-title">
      <div className="container">
        <SectionHead
          index="01"
          label="Сценарии внедрения"
          id="solutions-title"
          title={
            <>
              Девять сценариев,{' '}
              <br />
              которые <span className="text-accent">окупаются</span>
            </>
          }
          aside="Начинаем с одного участка, где эффект виден за месяц. Не перестраиваем предприятие целиком — встраиваем инструмент в существующий процесс."
        />
      </div>

      <div className="container solutions__wrap">
        <div className="sol-tabs" ref={tabsRef} role="group" aria-label="Выбор сценария">
          {slides.map((item, index) => (
            <button
              key={item.id}
              type="button"
              className={`sol-tab${index === active ? ' is-active' : ''}`}
              data-tab={index}
              aria-current={index === active ? 'true' : undefined}
              onClick={() => goTo(index)}
            >
              <span className="sol-tab__no mono">{String(index + 1).padStart(2, '0')}</span>
              <span className="sol-tab__label">{item.tab}</span>
            </button>
          ))}
        </div>

        <div
          className="sol-stage"
          ref={stageRef}
          tabIndex={0}
          onKeyDown={onKeyDown}
          onFocusCapture={(event) => {
            if (!event.target.closest('.sol-controls')) setPlaying(false);
          }}
          role="region"
          aria-roledescription="карусель"
          aria-label="Сценарии внедрения ИИ"
        >
          <p className="sr-only" aria-live="polite">
            Сценарий {active + 1} из {slides.length}: {slide.title}
          </p>

          <article
            className={`sol-card sol-card--${slide.visual}`}
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
          >
            <span className="sol-card__ghost mono" aria-hidden="true">
              {String(active + 1).padStart(2, '0')}
            </span>
            <span className="sol-card__beam" aria-hidden="true" />
            <div
              className={`sol-card__copy sol-anim ${direction > 0 ? 'sol-anim--next' : 'sol-anim--prev'}`}
              key={`copy-${active}`}
            >
              <div className="sol-card__meta">
                <span className="sol-card__category mono">{slide.category}</span>
                <span className="sol-card__count mono">
                  {String(active + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
                </span>
              </div>
              <h3 className="sol-card__title">{slide.title}</h3>
              <p className="sol-card__lede">{slide.lede}</p>
              <ul className="sol-card__list">
                {slide.bullets.map((bullet) => (
                  <li key={bullet}>
                    <span className="sol-card__bullet" aria-hidden="true" />
                    {bullet}
                  </li>
                ))}
              </ul>
              <div className="sol-card__bottom">
                <div className="sol-metric">
                  <b>{slide.metric.value}</b>
                  <span>{slide.metric.label}</span>
                </div>
                <a href="#contact" className="sol-card__link">
                  Разобрать на моём участке
                  <ArrowRight className="icon icon--sm" />
                </a>
              </div>
              <p className="sol-card__note">{slide.note}</p>
            </div>

            <div
              className={`sol-card__visual sol-anim ${direction > 0 ? 'sol-anim--next' : 'sol-anim--prev'}`}
              key={`viz-${active}`}
              aria-hidden="true"
            >
              <span className="sol-card__spot" />
              <SlideVisual type={slide.visual} />
            </div>
          </article>

          <div className="sol-controls">
            <div className="sol-controls__nav">
              <button type="button" className="round-btn" onClick={prev} aria-label="Предыдущий сценарий">
                <ChevronLeft />
              </button>
              <button type="button" className="round-btn" onClick={next} aria-label="Следующий сценарий">
                <ChevronRight />
              </button>
            </div>

            <div className="sol-progress">
              <div className="sol-progress__meta mono">
                <span>{String(active + 1).padStart(2, '0')}</span>
                <div className="sol-progress__bar" aria-hidden="true">
                  <span
                    key={`${active}-${epoch}-${playing}`}
                    className={`sol-progress__fill${playing ? '' : ' is-paused'}`}
                    style={{ animationDuration: `${AUTOPLAY_MS}ms` }}
                  />
                </div>
                <span>{String(slides.length).padStart(2, '0')}</span>
              </div>
              <p className="sol-controls__hint mono">автопрокрутка · наведите фокус, чтобы остановить</p>
            </div>

            <button
              type="button"
              className="round-btn round-btn--play"
              onClick={togglePlay}
              aria-label={playing ? 'Поставить автопрокрутку на паузу' : 'Включить автопрокрутку'}
              aria-pressed={playing}
            >
              {playing ? <Pause /> : <Play />}
            </button>
          </div>
        </div>

        <p className="solutions__disclaimer mono" data-reveal>
          * Показатели — ориентиры по пилотным сценариям, а не гарантия. Точные метрики фиксируем до старта
          работ и измеряем после пилота.
        </p>
      </div>
    </section>
  );
}
