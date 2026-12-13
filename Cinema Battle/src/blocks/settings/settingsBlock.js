const DEFAULT_COUNTRIES = ["PL", "UA", "RU", "DE", "GB", "US", "FR", "ES"];

const SETTINGS_I18N = {
  ru: {
    title: "Настройки",
    nicknamePlaceholder: "Никнейм игрока",
    countryLabel: "Страна",
    languageLabel: "Язык",
    soundLabel: "Звуковые эффекты",
    saveBtn: "Сохранить",
    resetBtn: "Сбросить прогресс"
  },
  en: {
    title: "Settings",
    nicknamePlaceholder: "Player nickname",
    countryLabel: "Country",
    languageLabel: "Language",
    soundLabel: "Sound effects",
    saveBtn: "Save",
    resetBtn: "Reset progress"
  },
  pl: {
    title: "Ustawienia",
    nicknamePlaceholder: "Pseudonim gracza",
    countryLabel: "Kraj",
    languageLabel: "Język",
    soundLabel: "Efekty dźwiękowe",
    saveBtn: "Zapisz",
    resetBtn: "Resetuj postęp"
  }
};

export function createSettingsBlock({
  supportedLangs = ["ru", "uk", "pl", "en", "de", "fr", "es"],
  countries = DEFAULT_COUNTRIES,
  onSave,
  onReset,
  onClose
} = {}) {
  let backdropEl = null;

  function ensureModal() {
    if (backdropEl) return backdropEl;
    backdropEl = document.createElement("div");
    backdropEl.id = "cb-settings-block-modal";
    backdropEl.className = "cb-settings-backdrop";
    document.body.appendChild(backdropEl);
    return backdropEl;
  }

  function close() {
    if (!backdropEl) return;
    backdropEl.classList.remove("is-open");
    if (typeof onClose === "function") onClose();
  }

  function open({ playerState = {}, lang = "ru", texts = null } = {}) {
    const modal = ensureModal();
    const t = texts || SETTINGS_I18N[lang] || SETTINGS_I18N.ru;
    const currentLang = playerState.language || lang || "ru";
    const currentCountry = playerState.countryCode || "PL";

    modal.innerHTML = `
      <div class="cb-settings-card" role="dialog" aria-modal="true" aria-label="${t.title}">
        <div class="cb-settings-head">
          <span class="cb-settings-title">⚙ ${t.title}</span>
          <button type="button" class="cb-settings-close" id="cb-sb-close" aria-label="Close">✕</button>
        </div>

        <div class="cb-settings-field">
          <input
            id="cb-sb-nick"
            class="cb-settings-input"
            type="text"
            maxlength="24"
            placeholder="${t.nicknamePlaceholder}"
            value="${playerState.nickname || ""}"
          />
        </div>

        <div class="cb-settings-field">
          <label class="cb-settings-label" for="cb-sb-country">${t.countryLabel}</label>
          <select id="cb-sb-country" class="cb-settings-select">
            ${countries
              .map((c) => `<option value="${c}" ${currentCountry === c ? "selected" : ""}>${c}</option>`)
              .join("")}
          </select>
        </div>

        <div class="cb-settings-field">
          <label class="cb-settings-label" for="cb-sb-lang">${t.languageLabel}</label>
          <select id="cb-sb-lang" class="cb-settings-select">
            ${supportedLangs
              .map((l) => `<option value="${l}" ${currentLang === l ? "selected" : ""}>${l.toUpperCase()}</option>`)
              .join("")}
          </select>
        </div>

        <label class="cb-settings-check" for="cb-sb-sound">
          <input id="cb-sb-sound" type="checkbox" ${playerState.soundEnabled !== false ? "checked" : ""} />
          <span>${t.soundLabel}</span>
        </label>

        <button type="button" id="cb-sb-save" class="cb-settings-save">${t.saveBtn}</button>
        <button type="button" id="cb-sb-reset" class="cb-settings-reset">${t.resetBtn}</button>
      </div>
    `;

    modal.classList.add("is-open");

    modal.querySelector("#cb-sb-close")?.addEventListener("click", close);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) close();
    });

    modal.querySelector("#cb-sb-save")?.addEventListener("click", () => {
      const nextPatch = {
        nickname: (modal.querySelector("#cb-sb-nick")?.value || "").trim() || "Player_01",
        countryCode: modal.querySelector("#cb-sb-country")?.value || "PL",
        language: modal.querySelector("#cb-sb-lang")?.value || currentLang,
        soundEnabled: Boolean(modal.querySelector("#cb-sb-sound")?.checked)
      };
      if (typeof onSave === "function") onSave(nextPatch);
      close();
    });

    modal.querySelector("#cb-sb-reset")?.addEventListener("click", () => {
      if (typeof onReset === "function") onReset();
      close();
    });
  }

  return { open, close };
}