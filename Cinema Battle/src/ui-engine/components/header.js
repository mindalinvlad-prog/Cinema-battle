export function renderHeader({
  lang = "ru",
  showBack = false,
  showLang = false,
  showSettings = true,
  backId = "cb-back-btn",
  settingsId = "cb-settings-btn"
} = {}) {
  const backHtml = showBack
    ? `<button type="button" id="${backId}" class="cb-back-btn" aria-label="Back">←</button>`
    : "";

  const langHtml = showLang
    ? `<select class="cb-lang-select" data-lang-select aria-label="Language">
        <option value="ru" ${lang === "ru" ? "selected" : ""}>RU</option>
        <option value="en" ${lang === "en" ? "selected" : ""}>EN</option>
      </select>`
    : "";

  const settingsHtml = showSettings
    ? `<button type="button" id="${settingsId}" class="cb-gear-btn" aria-label="Settings">⚙</button>`
    : "";

  return `
    <header class="cb-top-bar">
      <div class="cb-top-left">
        ${backHtml}
        <div class="cb-top-brand">
          <span class="cb-top-brand__emoji" aria-hidden="true">🎬</span>
          <span class="cb-top-brand__text">CINEMA <span class="cb-top-brand__accent">BATTLE</span></span>
        </div>
      </div>
      <div class="cb-top-right">
        ${langHtml}
        ${settingsHtml}
      </div>
    </header>
  `;
}

export function bindHeader({ container, backId = "cb-back-btn", settingsId = "cb-settings-btn", onBack, onOpenSettings } = {}) {
  if (!container) return;

  if (typeof onBack === "function") {
    container.querySelector(`#${backId}`)?.addEventListener("click", onBack);
  }

  if (typeof onOpenSettings === "function") {
    container.querySelector(`#${settingsId}`)?.addEventListener("click", onOpenSettings);
  }
}