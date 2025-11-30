export function Logo({ href = '#top', label = 'Внедрено — на главную' }) {
  return (
    <a className="logo" href={href} aria-label={label}>
      <span className="logo__mark" aria-hidden="true">
        <span>В</span>
        <i />
      </span>
      <span className="logo__text">
        Внедрено<span>.</span>
        <small>ИИ для предприятий</small>
      </span>
    </a>
  );
}

function Svg({ children, className = 'icon', viewBox = '0 0 24 24', ...props }) {
  return (
    <svg
      className={className}
      viewBox={viewBox}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

export const ArrowRight = (p) => (
  <Svg {...p}>
    <path d="M4 12h15" />
    <path d="m13 6 6 6-6 6" />
  </Svg>
);

export const ArrowUpRight = (p) => (
  <Svg {...p}>
    <path d="M7 17 17 7" />
    <path d="M8 7h9v9" />
  </Svg>
);

export const ArrowDown = (p) => (
  <Svg {...p}>
    <path d="M12 4v15" />
    <path d="m6 13 6 6 6-6" />
  </Svg>
);

export const ChevronLeft = (p) => (
  <Svg {...p}>
    <path d="m14.5 5-7 7 7 7" />
  </Svg>
);

export const ChevronRight = (p) => (
  <Svg {...p}>
    <path d="m9.5 5 7 7-7 7" />
  </Svg>
);

export const Play = (p) => (
  <Svg {...p}>
    <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none" />
  </Svg>
);

export const Pause = (p) => (
  <Svg {...p}>
    <path d="M9 5.5v13M15 5.5v13" strokeWidth="2.2" />
  </Svg>
);

export const Check = (p) => (
  <Svg {...p}>
    <path d="m5 12.5 4.5 4.5L19 7" />
  </Svg>
);

export const CheckCircle = (p) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="m8.5 12.2 2.4 2.4 4.6-5" />
  </Svg>
);

export const Plus = (p) => (
  <Svg {...p}>
    <path d="M12 5v14M5 12h14" />
  </Svg>
);

export const Shield = (p) => (
  <Svg {...p}>
    <path d="M12 3.5 19 6v5.5c0 4.3-2.9 7.3-7 9-4.1-1.7-7-4.7-7-9V6z" />
    <path d="m9 12 2 2 4-4.5" />
  </Svg>
);

export const Cpu = (p) => (
  <Svg {...p}>
    <rect x="7" y="7" width="10" height="10" rx="2" />
    <path d="M10 10h4v4h-4z" />
    <path d="M9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4" />
  </Svg>
);

export const Layers = (p) => (
  <Svg {...p}>
    <path d="m12 3 8 4.5-8 4.5-8-4.5z" />
    <path d="m4 12 8 4.5 8-4.5" />
    <path d="m4 16.5 8 4.5 8-4.5" />
  </Svg>
);

export const MapPin = (p) => (
  <Svg {...p}>
    <path d="M19 10.5c0 5-7 10.5-7 10.5S5 15.5 5 10.5a7 7 0 1 1 14 0Z" />
    <circle cx="12" cy="10.5" r="2.5" />
  </Svg>
);

export const Mail = (p) => (
  <Svg {...p}>
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="m4.5 7.5 7.5 6 7.5-6" />
  </Svg>
);

export const Phone = (p) => (
  <Svg {...p}>
    <path d="M6.2 3.5h2.4l1.3 3.6-1.7 1.4a13.5 13.5 0 0 0 6.9 6.9l1.4-1.7 3.6 1.3v2.4a2 2 0 0 1-2.2 2A16.8 16.8 0 0 1 4.2 5.7a2 2 0 0 1 2-2.2Z" />
  </Svg>
);

export const Telegram = (p) => (
  <Svg {...p} fill="currentColor" stroke="none">
    <path d="M20.7 4.4c.4-.2.8.1.7.6l-2.5 14.5c-.1.4-.5.6-.9.4l-4.4-3.2-2.1 2c-.3.3-.8.1-.8-.3l-.2-4.1 7.8-7.1c.2-.2 0-.5-.3-.3L7.9 13.2 4 11.9c-.5-.2-.5-.8 0-1z" />
  </Svg>
);

export const Copy = (p) => (
  <Svg {...p}>
    <rect x="9" y="9" width="11" height="11" rx="2" />
    <path d="M15 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h3" />
  </Svg>
);

export const Spark = (p) => (
  <Svg {...p}>
    <path d="M12 3.5c.6 4.3 2.2 5.9 6.5 6.5-4.3.6-5.9 2.2-6.5 6.5-.6-4.3-2.2-5.9-6.5-6.5 4.3-.6 5.9-2.2 6.5-6.5Z" />
    <path d="M18.5 16.5c.3 1.8.9 2.4 2.7 2.7-1.8.3-2.4.9-2.7 2.7-.3-1.8-.9-2.4-2.7-2.7 1.8-.3 2.4-.9 2.7-2.7Z" />
  </Svg>
);

export const Globe = (p) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M3.8 9.5h16.4M3.8 14.5h16.4" />
    <path d="M12 3.5c-2.4 2.4-3.6 5.2-3.6 8.5s1.2 6.1 3.6 8.5c2.4-2.4 3.6-5.2 3.6-8.5S14.4 5.9 12 3.5Z" />
  </Svg>
);

export const Bot = (p) => (
  <Svg {...p}>
    <rect x="4" y="7.5" width="16" height="12" rx="4" />
    <path d="M12 3.5v4M9 12.5h.01M15 12.5h.01" strokeWidth="2.2" />
    <path d="M9.5 16.5h5" />
    <path d="M2 12v3M22 12v3" />
  </Svg>
);

export const Plug = (p) => (
  <Svg {...p}>
    <path d="M9 3v5M15 3v5" />
    <path d="M6 8h12v3a6 6 0 0 1-12 0z" />
    <path d="M12 17v4" />
  </Svg>
);

export const Chart = (p) => (
  <Svg {...p}>
    <path d="M4 20h16" />
    <path d="M6 16V11M11 16V7M16 16v-3M21 16V4" />
    <path d="m5 8 5-4 5 3 5-5" />
  </Svg>
);

export const Doc = (p) => (
  <Svg {...p}>
    <path d="M6 3h8l4 4v14H6z" />
    <path d="M14 3v5h5" />
    <path d="M9 12h6M9 16h6M9 8h2" />
  </Svg>
);

export const Mic = (p) => (
  <Svg {...p}>
    <rect x="9" y="3" width="6" height="11" rx="3" />
    <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7" />
  </Svg>
);

export const Menu = (p) => (
  <Svg {...p}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </Svg>
);

export const Close = (p) => (
  <Svg {...p}>
    <path d="m6 6 12 12M18 6 6 18" />
  </Svg>
);

export const Quote = (p) => (
  <Svg {...p}>
    <path d="M9.5 7c-2.8.8-4.5 2.9-4.5 5.7V17h4.5v-4.5H7c0-1.6.8-2.7 2.5-3.3ZM19 7c-2.8.8-4.5 2.9-4.5 5.7V17H19v-4.5h-2.5c0-1.6.8-2.7 2.5-3.3Z" fill="currentColor" stroke="none" />
  </Svg>
);

export const serviceIcons = {
  web: Globe,
  bot: Bot,
  integration: Plug,
  dash: Chart,
  docs: Doc,
  assistant: Mic,
};
