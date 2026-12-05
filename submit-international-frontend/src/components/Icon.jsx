const iconShapes = {
  brand: (
    <path d="M21 7.5c-1.6-2-4.1-3-7.5-3-4.2 0-7 1.8-7 4.7 0 2.8 2.3 3.8 6.7 4.7l2.8.6c3.4.7 5 1.9 5 4.4 0 3.3-3 5.4-7.5 5.4-3.6 0-6.5-1.2-8.5-3.6" />
  ),
  dashboard: (
    <>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="3.5" width="7" height="5" rx="1.5" />
      <rect x="13.5" y="11.5" width="7" height="9" rx="1.5" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
    </>
  ),
  shieldCheck: (
    <>
      <path d="M12 3 20 6v5.3c0 4.6-3.1 8.2-8 9.7-4.9-1.5-8-5.1-8-9.7V6l8-3Z" />
      <path d="m8.5 12 2.3 2.3 4.8-4.8" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3.5 12h17M12 3c2.3 2.5 3.4 5.5 3.4 9s-1.1 6.5-3.4 9c-2.3-2.5-3.4-5.5-3.4-9S9.7 5.5 12 3Z" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
      <path d="M7.5 3.5v3M16.5 3.5v3M3.5 9.5h17M8 13h2M14 13h2M8 16.5h2" />
    </>
  ),
  fileCheck: (
    <>
      <path d="M13.5 3.5H6a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10Z" />
      <path d="M13 3.5V10h7M8 15l2.2 2.2L15.5 12" />
    </>
  ),
  chart: (
    <>
      <path d="M4 19.5h16M5.5 16V10M10 16V5.5M14.5 16v-4M19 16V8" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4.5" />
      <path d="m12 12 7-7M15 5h4v4" />
    </>
  ),
  clipboardCheck: (
    <>
      <rect x="5" y="5" width="14" height="16" rx="2" />
      <path d="M9 5.5v-1A1.5 1.5 0 0 1 10.5 3h3A1.5 1.5 0 0 1 15 4.5v1M8.5 13l2.2 2.2 4.8-4.8" />
    </>
  ),
  building: (
    <>
      <path d="M4 21V5.5L12 3l8 2.5V21M2.5 21h19M8 8h1M15 8h1M8 12h1M15 12h1M10 21v-4h4v4" />
    </>
  ),
  lock: (
    <>
      <rect x="4" y="10" width="16" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 1 1 8 0v3M12 14v3" />
    </>
  ),
  plug: (
    <>
      <path d="M9 7V3M15 7V3M7 7h10v3a5 5 0 0 1-5 5v6M12 15v6M7 7v3a5 5 0 0 0 5 5" />
    </>
  ),
  smartphone: (
    <>
      <rect x="6" y="2.5" width="12" height="19" rx="2.5" />
      <path d="M10 5h4M11 18.5h2" />
    </>
  ),
  sparkles: (
    <>
      <path d="m12 3 1.6 5.4L19 10l-5.4 1.6L12 17l-1.6-5.4L5 10l5.4-1.6L12 3ZM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z" />
    </>
  ),
  settings: (
    <>
      <path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z" />
      <path d="m19.4 13.5 1.1.8-1.5 2.6-1.3-.5a7.8 7.8 0 0 1-1.5.9l-.2 1.4h-3l-.2-1.4a7.8 7.8 0 0 1-1.5-.9l-1.3.5-1.5-2.6 1.1-.8a7 7 0 0 1 0-1.8l-1.1-.8L8 8.3l1.3.5a7.8 7.8 0 0 1 1.5-.9L11 6.5h3l.2 1.4a7.8 7.8 0 0 1 1.5.9l1.3-.5 1.5 2.6-1.1.8a7 7 0 0 1 0 1.8Z" />
    </>
  ),
  menu: <path d="M4 6.5h16M4 12h16M4 17.5h16" />,
  bell: (
    <>
      <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
    </>
  ),
  close: <path d="m6 6 12 12M18 6 6 18" />,
  folder: (
    <>
      <path d="M3.5 6.5a2 2 0 0 1 2-2H10l2 2h6.5a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-11Z" />
      <path d="M3.5 9h17" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.5 2" />
    </>
  ),
  warning: (
    <>
      <path d="M10.3 4.8 2.9 18a2 2 0 0 0 1.7 3h14.8a2 2 0 0 0 1.7-3L13.7 4.8a2 2 0 0 0-3.4 0Z" />
      <path d="M12 9v4M12 17h.01" />
    </>
  ),
  scale: (
    <>
      <path d="M12 3v18M6 6h12M5 6 2.5 12h5L5 6ZM19 6l-2.5 6h5L19 6ZM7 21h10" />
    </>
  ),
  verified: (
    <>
      <path d="M12 3.5 14.2 5l2.7-.2 1.1 2.5 2.3 1.5-.8 2.6.8 2.6-2.3 1.5-1.1 2.5-2.7-.2L12 19.5l-2.2-1.7-2.7.2L6 15.5l-2.3-1.5.8-2.6-.8-2.6L6 7.3l1.1-2.5 2.7.2L12 3.5Z" />
      <path d="m8.5 11.8 2.2 2.2 4.8-4.8" />
    </>
  ),
  chevronLeft: <path d="m15 18-6-6 6-6" />,
  refresh: (
    <>
      <path d="M20 7v5h-5M4 17v-5h5" />
      <path d="M5.5 9a7 7 0 0 1 11.8-2L20 12M4 12l2.7 5a7 7 0 0 0 11.8-2" />
    </>
  ),
  check: <path d="m5 12.5 4.2 4.2L19 7" />,
  arrowRight: <path d="M4 12h15M13 6l6 6-6 6" />,
  book: (
    <>
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22V5.5Z" />
      <path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20M8 7h7M8 10h8" />
    </>
  ),
  calculator: (
    <>
      <rect x="5" y="3" width="14" height="18" rx="2" />
      <path d="M8 6.5h8v3H8zM8 13h.01M12 13h.01M16 13h.01M8 17h.01M12 17h.01M16 17h.01" />
    </>
  ),
  edit: (
    <>
      <path d="m15 5 4 4M4 20l4.2-.9L19.2 8a2.1 2.1 0 0 0-3-3L5.2 16l-1.2 4Z" />
    </>
  ),
};

export default function Icon({ name, size = 18, strokeWidth = 1.8, className = '' }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {iconShapes[name] || iconShapes.dashboard}
    </svg>
  );
}
