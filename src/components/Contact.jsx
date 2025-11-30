import { useState } from 'react';
import { formTasks, metrika, site } from '../content.js';
import { ArrowUpRight, Check, Mail, MapPin, Spark, Telegram } from './Icons.jsx';

const initialForm = {
  name: '',
  company: '',
  phone: '',
  contact: '',
  task: formTasks[0],
  message: '',
};

const countDigits = (value) => value.replace(/\D/g, '').length;

export default function Contact() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [honey, setHoney] = useState('');

  const update = (field) => (event) => {
    setForm((value) => ({ ...value, [field]: event.target.value }));
    if (errors[field]) setErrors((value) => ({ ...value, [field]: undefined }));
  };

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Укажите имя — так проще начать разговор.';
    if (form.company.trim().length < 2) next.company = 'Нужно название предприятия.';
    if (countDigits(form.phone) < 9) next.phone = 'Укажите телефон — по нему свяжемся первым делом.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    if (status === 'sending' || !validate()) return;
    setStatus('sending');
    try {
      const response = await fetch(site.formEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          company: form.company.trim(),
          phone: form.phone.trim(),
          contact: form.contact.trim() || '—',
          task: form.task,
          message: form.message.trim() || '—',
          _subject: `Заявка с сайта «Внедрено»: ${form.task}`,
          _template: 'table',
          _captcha: 'false',
          _honey: honey,
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || String(result.success) !== 'true') throw new Error('send failed');
      setStatus('sent');
      window.ym?.(metrika.id, 'reachGoal', metrika.goal);
    } catch {
      setStatus('error');
    }
  };

  const reset = () => {
    setForm(initialForm);
    setErrors({});
    setStatus('idle');
  };

  return (
    <section className="section contact" id="contact" aria-labelledby="contact-title">
      <div className="container">
        <div className="contact__panel" data-reveal>
          <span className="contact__glow" aria-hidden="true" />
          <div className="contact__grid-bg" aria-hidden="true" />

          <div className="contact__copy">
            <p className="eyebrow">
              <span className="eyebrow__index mono">08</span>
              <span className="eyebrow__line" aria-hidden="true" />
              Заявка
            </p>
            <h2 className="section-title" id="contact-title">
              Покажем{' '}
              <br />
              на <span className="text-accent">ваших документах</span>
            </h2>
            <p className="contact__lede">
              30 минут — разбор процесса и честный ответ, есть ли здесь эффект. Если польза не очевидна,
              скажем прямо и не предложим пилот.
            </p>

            <ol className="contact__steps">
              <li><span className="mono">01</span><b>Созвон 30 минут</b><small>процесс, данные, ограничения</small></li>
              <li><span className="mono">02</span><b>Аудит 2–3 дня</b><small>сценарии и карта эффекта</small></li>
              <li><span className="mono">03</span><b>Пилот 2–4 недели</b><small>прототип на реальных файлах</small></li>
            </ol>

            <div className="contact__links">
              <a href={site.telegram} target="_blank" rel="noreferrer">
                <Telegram className="icon icon--sm" />
                <span><b>{site.telegramLabel}</b><small>Telegram</small></span>
              </a>
              <a href={`mailto:${site.email}`}>
                <Mail className="icon icon--sm" />
                <span><b>{site.email}</b><small>почта</small></span>
              </a>
              <span>
                <MapPin className="icon icon--sm" />
                <span><b>{site.location}</b><small>GMT+3 · выезд по Беларуси</small></span>
              </span>
            </div>

            <p className="contact__note mono">
              <Spark className="icon icon--xs" /> ответим в течение рабочего дня · NDA по запросу
            </p>
          </div>

          <div className="contact__form-wrap">
            {status === 'sent' ? (
              <div className="form-ready" role="status" aria-live="polite">
                <span className="form-ready__icon"><Check className="icon" /></span>
                <h3>Заявка отправлена</h3>
                <p>
                  Мы получили вашу заявку и ответим в течение рабочего дня. Если вопрос срочный —
                  напишите в Telegram.
                </p>
                <div className="form-ready__actions">
                  <a href={site.telegram} target="_blank" rel="noreferrer" className="btn btn--primary">
                    <Telegram className="icon" /> Написать в Telegram
                  </a>
                  <button type="button" className="btn btn--ghost" onClick={reset}>
                    Новая заявка
                  </button>
                </div>
              </div>
            ) : (
              <form className="contact-form" onSubmit={onSubmit} noValidate>
                <input
                  type="text"
                  name="_honey"
                  value={honey}
                  onChange={(event) => setHoney(event.target.value)}
                  className="contact-form__honey"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                />
                <div className="contact-form__head">
                  <span className="mono">brief / 01</span>
                  <span className="mono">заполнение — 1 минута</span>
                </div>

                <div className="field-row">
                  <div className={`field${errors.name ? ' has-error' : ''}`}>
                    <label htmlFor="contact-name">Имя <span aria-hidden="true">*</span></label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      placeholder="Как к вам обращаться"
                      value={form.name}
                      onChange={update('name')}
                      aria-invalid={errors.name ? 'true' : undefined}
                      aria-describedby={errors.name ? 'error-name' : undefined}
                    />
                    {errors.name ? <p className="field__error" id="error-name">{errors.name}</p> : null}
                  </div>
                  <div className={`field${errors.company ? ' has-error' : ''}`}>
                    <label htmlFor="contact-company">Предприятие <span aria-hidden="true">*</span></label>
                    <input
                      id="contact-company"
                      name="company"
                      type="text"
                      autoComplete="organization"
                      placeholder="Название или сфера"
                      value={form.company}
                      onChange={update('company')}
                      aria-invalid={errors.company ? 'true' : undefined}
                      aria-describedby={errors.company ? 'error-company' : undefined}
                    />
                    {errors.company ? <p className="field__error" id="error-company">{errors.company}</p> : null}
                  </div>
                </div>

                <div className={`field${errors.phone ? ' has-error' : ''}`}>
                  <label htmlFor="contact-phone">Телефон <span aria-hidden="true">*</span></label>
                  <input
                    id="contact-phone"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="+375 (29) 123-45-67"
                    value={form.phone}
                    onChange={update('phone')}
                    required
                    aria-required="true"
                    aria-invalid={errors.phone ? 'true' : undefined}
                    aria-describedby={errors.phone ? 'error-phone' : undefined}
                  />
                  {errors.phone ? <p className="field__error" id="error-phone">{errors.phone}</p> : null}
                </div>

                <div className="field">
                  <label htmlFor="contact-contact">E-mail или Telegram <span className="field__optional">по желанию</span></label>
                  <input
                    id="contact-contact"
                    name="contact"
                    type="text"
                    autoComplete="email"
                    placeholder="name@company.by или @username"
                    value={form.contact}
                    onChange={update('contact')}
                  />
                </div>

                <div className="field">
                  <label htmlFor="contact-task">Задача</label>
                  <div className="select-wrap">
                    <select id="contact-task" name="task" value={form.task} onChange={update('task')}>
                      {formTasks.map((task) => (
                        <option key={task} value={task}>{task}</option>
                      ))}
                    </select>
                    <span className="select-arrow" aria-hidden="true" />
                  </div>
                </div>

                <div className="field">
                  <label htmlFor="contact-message">Комментарий <span className="field__optional">необязательно</span></label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows="3"
                    placeholder="Что проверить первым? Сколько людей в процессе?"
                    value={form.message}
                    onChange={update('message')}
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn--primary contact-form__submit"
                  disabled={status === 'sending'}
                >
                  {status === 'sending' ? 'Отправляем…' : 'Отправить заявку'}
                  {status === 'sending' ? null : <ArrowUpRight className="icon" />}
                </button>
                {status === 'error' ? (
                  <p className="contact-form__error" role="alert">
                    Не удалось отправить. Попробуйте ещё раз, напишите в{' '}
                    <a href={site.telegram} target="_blank" rel="noreferrer">Telegram</a> или на{' '}
                    <a href={`mailto:${site.email}`}>{site.email}</a>.
                  </p>
                ) : null}
                <p className="contact-form__hint">
                  Заявка сразу уходит нам на почту. Данные используем только для ответа на неё.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
