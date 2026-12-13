const POS_PATTERN = ["pos-left", "pos-center", "pos-right", "pos-center"];

export function renderCampaignMap({
  totalLevels = 10,
  levelsMap = {},
  nextLevelIdx = 0,
  id = "cb-campaign-winding-map"
} = {}) {
  const safeTotal = Math.max(1, Number(totalLevels) || 10);

  const nodesHtml = Array.from({ length: safeTotal }, (_, idx) => {
    const osc = Number(levelsMap[idx]?.oscars) || 0;
    const passed = osc >= 1;
    const unlocked = idx === 0 || (Number(levelsMap[idx - 1]?.oscars) || 0) >= 1;
    const isCurrent = unlocked && !passed && idx === nextLevelIdx;
    const posClass = POS_PATTERN[idx % POS_PATTERN.length];

    const nodeBadge = passed
      ? "★".repeat(Math.min(3, osc))
      : isCurrent
        ? "▶"
        : !unlocked
          ? "🔒"
          : idx === safeTotal - 1
            ? "🏆"
            : "";

    const stateClass = passed
      ? "is-passed"
      : isCurrent
        ? "is-current"
        : !unlocked
          ? "is-locked"
          : "";

    return `
      <div class="cb-winding-node-wrap ${posClass}">
        <button
          type="button"
          class="cb-level-circle ${stateClass}"
          data-level-idx="${idx}"
          ${!unlocked ? "disabled" : ""}
        >
          <span>${idx + 1}</span>
          ${nodeBadge ? `<span class="cb-level-circle__sub">${nodeBadge}</span>` : ""}
        </button>
      </div>
    `;
  }).join("");

  return `
    <div class="cb-winding-map" id="${id}">
      <span class="cb-map-prop cb-map-prop--popcorn" aria-hidden="true">🍿</span>
      <span class="cb-map-prop cb-map-prop--clapper" aria-hidden="true">🎬</span>
      <span class="cb-map-prop cb-map-prop--crown" aria-hidden="true">👑</span>
      ${nodesHtml}
    </div>
  `;
}

export function bindCampaignMap({ container, onSelectLevel } = {}) {
  if (!container || typeof onSelectLevel !== "function") return;

  container.querySelectorAll("[data-level-idx]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.disabled) return;
      onSelectLevel(Number(btn.dataset.levelIdx));
    });
  });
}