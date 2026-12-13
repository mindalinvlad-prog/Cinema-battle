const STORY_ART_MAP = {
  story_1_cosmos: { icon: "🏰", tag: "COSMOS", themeClass: "" },
  story_2_animation: { icon: "🎬", tag: "ANIMATION", themeClass: "cb-campaign-hero__art--animation" },
  story_3_series: { icon: "📺", tag: "SERIES", themeClass: "cb-campaign-hero__art--series" }
};

export function renderCampaignHeroCard({
  storyId = "story_1_cosmos",
  title = "",
  subtitle = "",
  levelsMap = {},
  passedLevels = 0,
  totalLevels = 10,
  playLabel = "Играть",
  cardId = "cb-continue-campaign-card",
  playBtnId = "cb-continue-play-btn"
} = {}) {
  const art = STORY_ART_MAP[storyId] || { icon: "🎬", tag: "CINEMA", themeClass: "" };
  const safeTotal = Math.max(1, Number(totalLevels) || 10);
  const safePassed = Math.max(0, Math.min(safeTotal, Number(passedLevels) || 0));
  const progressPct = Math.max(0, Math.min(100, Math.round((safePassed / safeTotal) * 100)));

  const pillsHtml = Array.from({ length: 5 }, (_, idx) => {
    const osc = Number(levelsMap[idx]?.oscars) || 0;
    const passed = osc >= 1;
    const isNext = !passed && idx === safePassed;
    return `<span class="cb-mini-pill ${passed ? "is-done" : ""} ${isNext ? "is-next" : ""}">${passed ? "✓" : idx + 1}</span>`;
  }).join("");

  return `
    <div class="cb-campaign-hero" id="${cardId}">
      <div class="cb-campaign-hero__art ${art.themeClass}">
        <span class="cb-campaign-hero__art-icon">${art.icon}</span>
        <span class="cb-campaign-hero__art-tag">${art.tag}</span>
      </div>
      <div class="cb-campaign-hero__body">
        <div>
          <div class="cb-campaign-hero__title">${title}</div>
          <div class="cb-campaign-hero__sub">${subtitle}</div>
        </div>
        <div>
          <div class="cb-campaign-hero__pills">${pillsHtml}</div>
          <div class="cb-progress-track" style="height:6px;margin:7px 0 0;">
            <div class="cb-progress-fill" style="width:${progressPct}%;"></div>
          </div>
        </div>
        <div class="cb-campaign-hero__foot">
          <span class="cb-campaign-hero__stat">🏆 ${safePassed} / ${safeTotal}</span>
          <button type="button" class="cb-play-inline-btn" id="${playBtnId}">▶ ${playLabel}</button>
        </div>
      </div>
    </div>
  `;
}

export function renderStoryBanner({
  title = "",
  subtitle = "",
  badgeIcon = "🎬",
  id = "cb-story-banner"
} = {}) {
  return `
    <div class="cb-story-banner" id="${id}">
      <div>
        <div class="cb-story-banner__title">${title}</div>
        <div class="cb-story-banner__sub">${subtitle}</div>
      </div>
      <div class="cb-story-banner__badge">${badgeIcon}</div>
    </div>
  `;
}