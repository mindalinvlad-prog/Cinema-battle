const THEME_CLASS_MAP = {
  alias: "cb-mode-tile cb-mode-tile--alias",
  tournament: "cb-mode-tile cb-mode-tile--tournament",
  duel: "cb-online-mode-tile cb-online-mode-tile--duel",
  "online-tournament": "cb-online-mode-tile cb-online-mode-tile--tourn"
};

export function renderGameModeCard({
  id = "cb-mode-card",
  theme = "alias", // "alias" | "tournament" | "duel" | "online-tournament"
  icon = "🎮",
  title = "",
  description = "",
  arrow = "›",
  disabled = false
} = {}) {
  const tileClass = THEME_CLASS_MAP[theme] || THEME_CLASS_MAP.alias;

  return `
    <button type="button" id="${id}" class="${tileClass}" ${disabled ? "disabled" : ""}>
      <span class="cb-mode-tile__ico">${icon}</span>
      <span class="cb-mode-tile__name">${title}</span>
      <span class="cb-mode-tile__desc">${description}</span>
      ${arrow ? `<span class="cb-mode-tile__arr">${arrow}</span>` : ""}
    </button>
  `;
}

export function renderGameModeGrid({
  items = [],
  layout = "offline" // "offline" | "online"
} = {}) {
  const gridClass = layout === "online" ? "cb-online-modes-row" : "cb-two-modes";
  return `
    <div class="${gridClass}">
      ${items.map((item) => renderGameModeCard(item)).join("")}
    </div>
  `;
}