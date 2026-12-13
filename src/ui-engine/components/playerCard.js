const DEFAULT_AVATAR_SVG = `
  <svg viewBox="0 0 64 64" width="46" height="46" aria-hidden="true">
    <defs>
      <linearGradient id="cbSkin" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#f6c7a8" />
        <stop offset="100%" stop-color="#d89b78" />
      </linearGradient>
      <linearGradient id="cbHair" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#4e3529" />
        <stop offset="100%" stop-color="#281a14" />
      </linearGradient>
      <linearGradient id="cbShirt" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#2f433d" />
        <stop offset="100%" stop-color="#172420" />
      </linearGradient>
    </defs>
    <path d="M14 62c2-11 9-16 18-16s16 5 18 16" fill="url(#cbShirt)" />
    <rect x="27" y="38" width="10" height="10" rx="4" fill="#d39673" />
    <rect x="20" y="16" width="24" height="26" rx="11" fill="url(#cbSkin)" />
    <path d="M19 24c0-10 6-14 14-14 9 0 13 4 13 13 0 2-1 4-2 5-1-5-4-7-11-7-6 0-10 2-12 6-1-1-2-2-2-3z" fill="url(#cbHair)" />
    <circle cx="27" cy="27" r="1.7" fill="#231815" />
    <circle cx="37" cy="27" r="1.7" fill="#231815" />
    <path d="M24 23.5c2-1 4-1 5.5 0M34.5 23.5c1.5-1 3.5-1 5.5 0" stroke="#3a261e" stroke-width="1.5" stroke-linecap="round" fill="none" />
    <path d="M29 34.5c2 1.2 4 1.2 6 0" stroke="#9d634b" stroke-width="1.5" stroke-linecap="round" fill="none" />
  </svg>
`;

export function renderPlayerCard({
  nickname = "Player_01",
  avatar = "",
  primaryStatText = "",
  primaryStatHtml = "",
  badgeText = "FREE",
  badgeType = "free"
} = {}) {
  const badgeClass = badgeType === "pro" ? "cb-pro-badge" : "cb-free-badge";
  const hasCustomAvatar = avatar && avatar !== "🧑🏻";
  const avatarInner = hasCustomAvatar
    ? `<span class="cb-profile-avatar__emoji">${avatar}</span>`
    : DEFAULT_AVATAR_SVG;
  const statContent = primaryStatHtml || primaryStatText;

  return `
    <section class="cb-profile-card" aria-label="Player profile">
      <div class="cb-profile-avatar">
        <div class="cb-profile-avatar__inner">${avatarInner}</div>
      </div>
      <div class="cb-profile-info">
        <div class="cb-profile-name">${nickname}</div>
        <div class="cb-profile-sub">${statContent}</div>
      </div>
      <span class="${badgeClass}">${badgeText}</span>
    </section>
  `;
}