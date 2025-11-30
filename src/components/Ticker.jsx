import { ticker } from '../content.js';

function Group({ hidden = false }) {
  return (
    <div className="ticker__group" aria-hidden={hidden || undefined}>
      {ticker.map((item) => (
        <span key={item} className="ticker__item">
          {item}
          <i aria-hidden="true" />
        </span>
      ))}
    </div>
  );
}

export default function Ticker() {
  return (
    <div className="ticker" aria-label="Направления внедрения">
      <div className="ticker__fade ticker__fade--left" aria-hidden="true" />
      <div className="ticker__track">
        <Group />
        <Group hidden />
      </div>
      <div className="ticker__fade ticker__fade--right" aria-hidden="true" />
    </div>
  );
}
