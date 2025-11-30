export default function SectionHead({ index, label, title, aside, id, className = '' }) {
  return (
    <div className={`section-head ${className}`} data-reveal>
      <p className="eyebrow">
        <span className="eyebrow__index mono">{index}</span>
        <span className="eyebrow__line" aria-hidden="true" />
        {label}
      </p>
      <div className="section-head__row">
        <h2 className="section-title" id={id}>
          {title}
        </h2>
        {aside ? <p className="section-head__aside">{aside}</p> : null}
      </div>
    </div>
  );
}
