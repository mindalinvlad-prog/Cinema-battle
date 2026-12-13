export function renderTicketIcon({ size = 18, className = "" } = {}) {
  const cls = ["cb-ticket-ico", className].filter(Boolean).join(" ");
  const h = Math.round((size * 16) / 24);

  return `
    <svg
      class="${cls}"
      viewBox="0 0 24 16"
      width="${size}"
      height="${h}"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="cbGoldTicketBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fff099" />
          <stop offset="38%" stop-color="#facc15" />
          <stop offset="78%" stop-color="#d97706" />
          <stop offset="100%" stop-color="#92400e" />
        </linearGradient>
        <linearGradient id="cbGoldTicketInner" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fde047" />
          <stop offset="100%" stop-color="#ca8a04" />
        </linearGradient>
      </defs>
      <path
        d="M2.2 1.5h19.6a1.2 1.2 0 0 1 1.2 1.2v3.1a2.2 2.2 0 0 0 0 4.4v3.1a1.2 1.2 0 0 1-1.2 1.2H2.2A1.2 1.2 0 0 1 1 13.3v-3.1a2.2 2.2 0 0 0 0-4.4V2.7A1.2 1.2 0 0 1 2.2 1.5Z"
        fill="url(#cbGoldTicketBody)"
        stroke="#fef08a"
        stroke-width="0.9"
      />
      <path
        d="M3.2 2.8h17.6v2.7a3.2 3.2 0 0 0 0 5v2.7H3.2v-2.7a3.2 3.2 0 0 0 0-5V2.8Z"
        fill="url(#cbGoldTicketInner)"
        opacity="0.92"
      />
      <line
        x1="15.8"
        y1="2.8"
        x2="15.8"
        y2="13.2"
        stroke="#78350f"
        stroke-width="1"
        stroke-dasharray="1.8 1.8"
      />
      <rect x="6.2" y="5.3" width="7.2" height="5.4" rx="1" fill="#78350f" opacity="0.22" />
      <path
        d="M9.8 6.1l0.8 1.65 1.8.26-1.3 1.27.31 1.82-1.61-.85-1.61.85.31-1.82-1.3-1.27 1.8-.26L9.8 6.1Z"
        fill="#713f12"
      />
    </svg>
  `;
}

export function renderTicketBalance({ count = 0, size = 18, className = "" } = {}) {
  const safeCount = Number.isFinite(Number(count)) ? Number(count) : 0;
  return `
    <span class="cb-ticket-balance ${className}">
      ${renderTicketIcon({ size })}
      <span class="cb-ticket-balance__num">${safeCount}</span>
    </span>
  `;
}