export function FilmstripLogo() {
  return (
    <svg
      className="cb-filmstrip-cb"
      viewBox="0 0 36 28"
      width="34"
      height="26"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="cbStripBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#4ef59b" />
          <stop offset="55%" stopColor="#22c55e" />
          <stop offset="100%" stopColor="#116b34" />
        </linearGradient>
        <linearGradient id="cbStripFrame" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0b2d1e" />
          <stop offset="100%" stopColor="#04140d" />
        </linearGradient>
      </defs>
      <rect
        x="1.5"
        y="2"
        width="33"
        height="24"
        rx="5"
        fill="url(#cbStripBody)"
        stroke="#86efac"
        strokeWidth="1.2"
      />
      <g fill="#051810">
        <rect x="4.5" y="4.2" width="3.2" height="2.6" rx="0.7" />
        <rect x="10.2" y="4.2" width="3.2" height="2.6" rx="0.7" />
        <rect x="15.9" y="4.2" width="3.2" height="2.6" rx="0.7" />
        <rect x="21.6" y="4.2" width="3.2" height="2.6" rx="0.7" />
        <rect x="27.3" y="4.2" width="3.2" height="2.6" rx="0.7" />
        <rect x="4.5" y="21.2" width="3.2" height="2.6" rx="0.7" />
        <rect x="10.2" y="21.2" width="3.2" height="2.6" rx="0.7" />
        <rect x="15.9" y="21.2" width="3.2" height="2.6" rx="0.7" />
        <rect x="21.6" y="21.2" width="3.2" height="2.6" rx="0.7" />
        <rect x="27.3" y="21.2" width="3.2" height="2.6" rx="0.7" />
      </g>
      <rect
        x="4.5"
        y="8.2"
        width="27"
        height="11.6"
        rx="2.6"
        fill="url(#cbStripFrame)"
      />
      <text
        x="18"
        y="16.5"
        textAnchor="middle"
        fill="#facc15"
        fontFamily="Bebas Neue, Impact, Arial Black, sans-serif"
        fontSize="9.5"
        fontWeight="800"
        letterSpacing="1.4"
      >
        C B
      </text>
    </svg>
  );
}