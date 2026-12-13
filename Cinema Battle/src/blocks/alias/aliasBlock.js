const FALLBACK_DECK = [
  { id: "fb_1", title: "Интерстеллар", type: "movie", genre: "sci-fi", studio: "Warner Bros", year: 2014 },
  { id: "fb_2", title: "История игрушек", type: "cartoon", genre: "family", studio: "Pixar", year: 1995 },
  { id: "fb_3", title: "Во все тяжкие", type: "series", genre: "drama", studio: "AMC", year: 2008 },
  { id: "fb_4", title: "Криминальное чтиво", type: "movie", genre: "crime", studio: "Miramax", year: 1994 },
  { id: "fb_5", title: "Шрек", type: "cartoon", genre: "comedy", studio: "DreamWorks", year: 2001 }
];

function localizeField(val, lang = "ru") {
  if (!val) return "";
  if (typeof val === "string") return val;
  return val[lang] || val.ru || val.en || "";
}

export function renderAliasBlock({
  container,
  catalogItems = [],
  playedIds = [],
  lang = "ru",
  roundSeconds = 45,
  roundsCount = 20,
  initialFilters = {},
  onSaveFilters,
  onMarkPlayed,
  onBack,
  onOpenSettings
}) {
  if (!container) return;

  let filters = {
    type: initialFilters?.types?.[0] || "",
    genre: initialFilters?.genres?.[0] || "",
    studio: initialFilters?.studios?.[0] || ""
  };

  let phase = "playing"; // "playing" | "summary"
  let timeLeft = Math.max(10, Number(roundSeconds) || 45);
  let totalSec = timeLeft;
  let score = 0;
  let skipped = 0;
  let cardIdx = 0;
  let sessionPlayedIds = [];
  let timerId = null;

  const sourcePool = Array.isArray(catalogItems) && catalogItems.length > 0 ? catalogItems : FALLBACK_DECK;

  function buildDeck() {
    const playedSet = new Set(playedIds || []);
    const filtered = sourcePool.filter((item) => {
      if (filters.type && item.type !== filters.type) return false;
      if (filters.genre && item.genre !== filters.genre) return false;
      if (filters.studio && item.studio !== filters.studio) return false;
      return true;
    });
    const base = filtered.length > 0 ? filtered : sourcePool;
    const unplayed = base.filter((item) => !playedSet.has(item.id));
    const ordered = unplayed.length > 0 ? [...unplayed, ...base] : [...base];
    return ordered.slice(0, Math.max(5, Number(roundsCount) || 20));
  }

  let deck = buildDeck();

  function stopTimer() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function finishRound() {
    stopTimer();
    phase = "summary";
    if (typeof onMarkPlayed === "function" && sessionPlayedIds.length > 0) {
      onMarkPlayed(sessionPlayedIds);
    }
    draw();
  }

  function startTimer() {
    stopTimer();
    totalSec = Math.max(10, Number(roundSeconds) || 45);
    timeLeft = totalSec;
    timerId = setInterval(() => {
      timeLeft -= 1;
      const textEl = container.querySelector("#cb-alias-timer-text");
      const barEl = container.querySelector("#cb-alias-timer-fill");
      if (textEl) textEl.textContent = `⏱ ${Math.max(0, timeLeft)}s`;
      if (barEl) {
        const pct = Math.max(0, Math.min(100, Math.round((timeLeft / totalSec) * 100)));
        barEl.style.width = `${pct}%`;
      }
      if (timeLeft <= 0) {
        finishRound();
      }
    }, 1000);
  }

  function nextCard(isGuessed) {
    const current = deck[cardIdx % deck.length];
    if (current?.id) sessionPlayedIds.push(current.id);
    if (isGuessed) score += 1;
    else skipped += 1;

    cardIdx += 1;
    if (cardIdx >= deck.length) {
      finishRound();
      return;
    }
    draw();
  }

  function restartRound() {
    score = 0;
    skipped = 0;
    cardIdx = 0;
    sessionPlayedIds = [];
    deck = buildDeck();
    phase = "playing";
    draw();
    startTimer();
  }

  function draw() {
    const types = [...new Set(sourcePool.map((x) => x.type).filter(Boolean))];
    const genres = [...new Set(sourcePool.map((x) => x.genre).filter(Boolean))];
    const studios = [...new Set(sourcePool.map((x) => x.studio).filter(Boolean))];
    const currentItem = deck[cardIdx % deck.length] || FALLBACK_DECK[0];
    const pct = Math.max(0, Math.min(100, Math.round((timeLeft / totalSec) * 100)));

    container.innerHTML = `
      <div class="cb-alias-block">
        <div class="cb-top-bar">
          <button type="button" class="cb-back-btn" id="cb-ab-back">←</button>
          <div style="font-size:13px;font-weight:800;">🎭 ALIAS • ${score} / ${skipped}</div>
          <button type="button" class="cb-gear-btn" id="cb-ab-settings">⚙</button>
        </div>

        <div class="cb-alias-head-card">
          <span class="cb-alias-badge">ALIAS MODE</span>
          <div class="cb-alias-sub">✓ ${score} • ⏭ ${skipped} • ${cardIdx + 1}/${deck.length}</div>
        </div>

        <div class="cb-alias-filters">
          <select id="cb-ab-type" class="cb-alias-select">
            <option value="">Type: All</option>
            ${types.map((t) => `<option value="${t}" ${filters.type === t ? "selected" : ""}>${t}</option>`).join("")}
          </select>
          <select id="cb-ab-genre" class="cb-alias-select">
            <option value="">Genre: All</option>
            ${genres.map((g) => `<option value="${g}" ${filters.genre === g ? "selected" : ""}>${g}</option>`).join("")}
          </select>
          <select id="cb-ab-studio" class="cb-alias-select">
            <option value="">Studio: All</option>
            ${studios.map((s) => `<option value="${s}" ${filters.studio === s ? "selected" : ""}>${s}</option>`).join("")}
          </select>
        </div>

        ${
          phase === "playing"
            ? `
              <div class="cb-alias-timer-card">
                <div class="cb-alias-timer-top">
                  <span id="cb-alias-timer-text">⏱ ${Math.max(0, timeLeft)}s</span>
                  <span>#${cardIdx + 1}</span>
                </div>
                <div class="cb-alias-timer-track">
                  <div id="cb-alias-timer-fill" class="cb-alias-timer-fill" style="width:${pct}%;"></div>
                </div>
              </div>

              <div class="cb-alias-card">
                <div class="cb-alias-card__type">${currentItem.type || "cinema"}</div>
                <div class="cb-alias-card__title">${localizeField(currentItem.title, lang)}</div>
                <div class="cb-alias-card__meta">
                  ${[currentItem.genre, currentItem.studio, currentItem.year].filter(Boolean).join(" • ")}
                </div>
              </div>

              <div class="cb-alias-actions">
                <button type="button" class="cb-alias-btn cb-alias-btn--skip" id="cb-ab-skip">⏭ Skip</button>
                <button type="button" class="cb-alias-btn cb-alias-btn--ok" id="cb-ab-ok">✓ Got it</button>
              </div>
            `
            : `
              <div class="cb-alias-summary">
                <div class="cb-alias-summary__title">Round Complete</div>
                <div class="cb-alias-summary__stats">✓ ${score} • ⏭ ${skipped}</div>
                <button type="button" class="cb-primary-btn" id="cb-ab-restart">↻ Play Again</button>
              </div>
            `
        }
      </div>
    `;

    container.querySelector("#cb-ab-back")?.addEventListener("click", () => {
      stopTimer();
      if (typeof onBack === "function") onBack();
    });

    container.querySelector("#cb-ab-settings")?.addEventListener("click", () => {
      stopTimer();
      if (typeof onOpenSettings === "function") onOpenSettings();
    });

    const onFilterChange = () => {
      filters = {
        type: container.querySelector("#cb-ab-type")?.value || "",
        genre: container.querySelector("#cb-ab-genre")?.value || "",
        studio: container.querySelector("#cb-ab-studio")?.value || ""
      };
      if (typeof onSaveFilters === "function") {
        onSaveFilters({
          types: filters.type ? [filters.type] : [],
          genres: filters.genre ? [filters.genre] : [],
          studios: filters.studio ? [filters.studio] : []
        });
      }
      restartRound();
    };

    container.querySelector("#cb-ab-type")?.addEventListener("change", onFilterChange);
    container.querySelector("#cb-ab-genre")?.addEventListener("change", onFilterChange);
    container.querySelector("#cb-ab-studio")?.addEventListener("change", onFilterChange);

    container.querySelector("#cb-ab-ok")?.addEventListener("click", () => nextCard(true));
    container.querySelector("#cb-ab-skip")?.addEventListener("click", () => nextCard(false));
    container.querySelector("#cb-ab-restart")?.addEventListener("click", restartRound);
  }

  draw();
  startTimer();
}