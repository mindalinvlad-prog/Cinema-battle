import { buildPool } from "../../game-engine/poolBuilder.js";
import { createMatchController } from "../../game-engine/matchController.js";
import { renderHeader, bindHeader } from "../components/header.js";
import { renderPrimaryButton } from "../components/primaryButton.js";

const ALIAS_TEXTS = {
  ru: {
    badge: "ЭЛИАС • УГАДАЙ ФИЛЬМ",
    sub: "Объясни название фильма напарнику",
    filtersBtn: "Фильтры каталога",
    allOption: "Все",
    guessedBtn: "✓ Угадано",
    skipBtn: "✕ Пропустить",
    finishedTitle: "Раунд завершён!",
    guessedStat: "Угадано",
    skippedStat: "Пропущено",
    playAgain: "Сыграть ещё раунд",
    backHome: "На главный экран",
    emptyPool: "По выбранным фильтрам карточки не найдены. Измените фильтры и попробуйте снова.",
    typeNames: {
      movie: "ФИЛЬМ",
      series: "СЕРИАЛ",
      cartoon: "МУЛЬТФИЛЬМ"
    }
  },
  uk: {
    badge: "АЛІАС • ВГАДАЙ ФІЛЬМ",
    sub: "Поясни назву фільму напарнику",
    filtersBtn: "Фільтри каталогу",
    allOption: "Усі",
    guessedBtn: "✓ Вгадано",
    skipBtn: "✕ Пропустити",
    finishedTitle: "Раунд завершено!",
    guessedStat: "Вгадано",
    skippedStat: "Пропущено",
    playAgain: "Зіграти ще раунд",
    backHome: "На головний екран",
    emptyPool: "За вибраними фільтрами картки не знайдено. Змініть фільтри та спробуйте ще раз.",
    typeNames: {
      movie: "ФІЛЬМ",
      series: "СЕРІАЛ",
      cartoon: "МУЛЬТФІЛЬМ"
    }
  },
  pl: {
    badge: "ALIAS • ZGADNIJ FILM",
    sub: "Wyjaśnij tytuł filmu partnerowi",
    filtersBtn: "Filtry katalogu",
    allOption: "Wszystkie",
    guessedBtn: "✓ Zgadnięte",
    skipBtn: "✕ Pomiń",
    finishedTitle: "Runda zakończona!",
    guessedStat: "Zgadnięte",
    skippedStat: "Pominięte",
    playAgain: "Zagraj jeszcze raz",
    backHome: "Ekran główny",
    emptyPool: "Brak kart dla wybranych filtrów. Zmień filtry i spróbuj ponownie.",
    typeNames: {
      movie: "FILM",
      series: "SERIAL",
      cartoon: "ANIMACJA"
    }
  },
  en: {
    badge: "ALIAS • GUESS THE MOVIE",
    sub: "Explain the movie title to your teammate",
    filtersBtn: "Catalog filters",
    allOption: "All",
    guessedBtn: "✓ Guessed",
    skipBtn: "✕ Skip",
    finishedTitle: "Round finished!",
    guessedStat: "Guessed",
    skippedStat: "Skipped",
    playAgain: "Play another round",
    backHome: "Back to home",
    emptyPool: "No cards match the selected filters. Adjust filters and try again.",
    typeNames: {
      movie: "MOVIE",
      series: "SERIES",
      cartoon: "CARTOON"
    }
  },
  de: {
    badge: "ALIAS • FILM ERRATEN",
    sub: "Erkläre den Filmtitel deinem Partner",
    filtersBtn: "Katalogfilter",
    allOption: "Alle",
    guessedBtn: "✓ Erraten",
    skipBtn: "✕ Überspringen",
    finishedTitle: "Runde beendet!",
    guessedStat: "Erraten",
    skippedStat: "Übersprungen",
    playAgain: "Noch eine Runde",
    backHome: "Zum Startbildschirm",
    emptyPool: "Keine Karten für die gewählten Filter gefunden. Filter anpassen und erneut versuchen.",
    typeNames: {
      movie: "FILM",
      series: "SERIE",
      cartoon: "ZEICHENTRICK"
    }
  },
  fr: {
    badge: "ALIAS • DEVINE LE FILM",
    sub: "Fais deviner le titre du film à ton partenaire",
    filtersBtn: "Filtres du catalogue",
    allOption: "Tous",
    guessedBtn: "✓ Trouvé",
    skipBtn: "✕ Passer",
    finishedTitle: "Manche terminée !",
    guessedStat: "Trouvés",
    skippedStat: "Passés",
    playAgain: "Rejouer une manche",
    backHome: "Accueil",
    emptyPool: "Aucune carte ne correspond aux filtres sélectionnés. Modifiez-les et réessayez.",
    typeNames: {
      movie: "FILM",
      series: "SÉRIE",
      cartoon: "ANIMATION"
    }
  },
  es: {
    badge: "ALIAS • ADIVINA LA PELÍCULA",
    sub: "Explica el título de la película a tu compañero",
    filtersBtn: "Filtros del catálogo",
    allOption: "Todos",
    guessedBtn: "✓ Adivinada",
    skipBtn: "✕ Pasar",
    finishedTitle: "¡Ronda terminada!",
    guessedStat: "Adivinadas",
    skippedStat: "Omitidas",
    playAgain: "Jugar otra ronda",
    backHome: "Volver al inicio",
    emptyPool: "No hay tarjetas con los filtros elegidos. Cambia los filtros e inténtalo de nuevo.",
    typeNames: {
      movie: "PELÍCULA",
      series: "SERIE",
      cartoon: "ANIMACIÓN"
    }
  }
};

function extractCatalogOptions(items = []) {
  const types = new Set();
  const genres = new Set();
  const studios = new Set();

  for (const item of items) {
    if (!item) continue;
    if (item.type) types.add(item.type);
    if (Array.isArray(item.genres)) {
      item.genres.forEach((g) => g && genres.add(g));
    }
    if (Array.isArray(item.studios)) {
      item.studios.forEach((s) => s && studios.add(s));
    }
  }

  return {
    types: [...types],
    genres: [...genres].sort((a, b) => a.localeCompare(b)),
    studios: [...studios].sort((a, b) => a.localeCompare(b))
  };
}

export function renderMatchScreen({
  container,
  catalogItems = [],
  playedIds = [],
  lang = "ru",
  roundSeconds = 45,
  roundsCount = 20,
  initialFilters = {},
  onSaveFilters,
  onChangeLang,
  onOpenSettings,
  onBack,
  onMarkPlayed
}) {
  if (!container) return;

  const t = ALIAS_TEXTS[lang] || ALIAS_TEXTS.ru;
  const catalogOptions = extractCatalogOptions(catalogItems);

  let filters = {
    types: Array.isArray(initialFilters.types) ? [...initialFilters.types] : [],
    genres: Array.isArray(initialFilters.genres) ? [...initialFilters.genres] : [],
    studios: Array.isArray(initialFilters.studios) ? [...initialFilters.studios] : []
  };

  let filtersOpen = false;
  let controller = null;
  let snapshot = null;
  let isEmpty = false;
  const sessionIds = [];

  function buildDeckForCurrentFilters() {
    const targetCount = Math.max(1, Number(roundsCount) || 20);
    let result = buildPool({
      items: catalogItems,
      filters,
      excludeIds: playedIds,
      requiredCount: targetCount,
      lang
    });

    if (result.matchedCount === 0) {
      result = buildPool({
        items: catalogItems,
        filters,
        excludeIds: [],
        requiredCount: targetCount,
        lang
      });
    }

    return result.deck;
  }

  function destroyController() {
    if (controller) {
      controller.destroy();
      controller = null;
    }
  }

  function updateTimerDisplay(remainingSec) {
    const safeSec = Math.max(0, remainingSec);
    const timerNode = container.querySelector("#cb-alias-timer");
    if (timerNode) {
      timerNode.textContent = `⏱ 00:${String(safeSec).padStart(2, "0")}`;
    }
    const barNode = container.querySelector("#cb-alias-timer-fill");
    if (barNode && roundSeconds > 0) {
      const pct = Math.max(0, Math.min(100, (safeSec / roundSeconds) * 100));
      barNode.style.width = `${pct}%`;
    }
  }

  function startRound() {
    destroyController();
    sessionIds.length = 0;

    const deck = buildDeckForCurrentFilters();
    if (deck.length === 0) {
      isEmpty = true;
      snapshot = {
        status: "finished",
        correctCount: 0,
        wrongCount: 0,
        remainingSec: roundSeconds,
        currentItem: null
      };
      draw();
      return;
    }

    isEmpty = false;
    controller = createMatchController({
      modeId: "alias",
      deck,
      roundTimeSec: roundSeconds,
      basePoints: 100,
      speedBonusMax: 0,
      onTick: ({ remainingSec }) => {
        updateTimerDisplay(remainingSec);
      },
      onStateChange: (nextSnap) => {
        snapshot = nextSnap;
        draw();
      },
      onMatchEnd: () => {
        if (sessionIds.length > 0 && typeof onMarkPlayed === "function") {
          onMarkPlayed([...new Set(sessionIds)]);
        }
      }
    });

    snapshot = controller.getSnapshot();
    draw();
    controller.start();
  }

  function handleAnswer(isCorrect) {
    if (!controller || !snapshot || snapshot.status !== "playing") return;
    if (snapshot.currentItem?.id) {
      sessionIds.push(snapshot.currentItem.id);
    }
    controller.submitAnswer(isCorrect, 0);
  }

  function draw() {
    const snap = snapshot || {
      status: "idle",
      correctCount: 0,
      wrongCount: 0,
      remainingSec: roundSeconds,
      currentItem: null
    };

    const currentCard = snap.currentItem;
    const typeLabel = currentCard?.type ? t.typeNames[currentCard.type] || currentCard.type : "";
    const metaText = currentCard
      ? [currentCard.year, ...(currentCard.genres || []).slice(0, 2)].filter(Boolean).join(" • ")
      : "";

    const safeSec = Math.max(0, snap.remainingSec ?? roundSeconds);
    const pct = roundSeconds > 0 ? Math.max(0, Math.min(100, (safeSec / roundSeconds) * 100)) : 100;
    const isFinished = snap.status === "finished" || isEmpty;

    const selectedType = filters.types[0] || "";
    const selectedGenre = filters.genres[0] || "";
    const selectedStudio = filters.studios[0] || "";
    const activeFiltersCount = [selectedType, selectedGenre, selectedStudio].filter(Boolean).length;

    container.innerHTML = `
      <div class="cb-alias-screen">
        ${renderHeader({
          lang,
          showBack: true,
          showLang: false,
          showSettings: true,
          backId: "cb-alias-back",
          langId: "cb-alias-lang",
          settingsId: "cb-alias-settings"
        })}

        <div class="cb-alias-header-box">
          <div class="cb-alias-badge">${t.badge}</div>
          <div class="cb-alias-sub">${t.sub}</div>
          <button type="button" class="cb-link-btn" id="cb-alias-toggle-filters" style="margin-top:6px;font-size:11px;">
            🎛 ${t.filtersBtn}${activeFiltersCount > 0 ? ` (${activeFiltersCount})` : ""} ${filtersOpen ? "▴" : "▾"}
          </button>
        </div>

        ${
          filtersOpen
            ? `
              <div class="cb-alias-filter-bar">
                <select id="cb-alias-filter-type" class="cb-alias-select" aria-label="Type">
                  <option value="">${t.allOption}</option>
                  ${catalogOptions.types
                    .map(
                      (tp) =>
                        `<option value="${tp}" ${selectedType === tp ? "selected" : ""}>${t.typeNames[tp] || tp}</option>`
                    )
                    .join("")}
                </select>

                <select id="cb-alias-filter-genre" class="cb-alias-select" aria-label="Genre">
                  <option value="">${t.allOption}</option>
                  ${catalogOptions.genres
                    .map(
                      (gn) => `<option value="${gn}" ${selectedGenre === gn ? "selected" : ""}>${gn}</option>`
                    )
                    .join("")}
                </select>

                <select id="cb-alias-filter-studio" class="cb-alias-select" aria-label="Studio">
                  <option value="">${t.allOption}</option>
                  ${catalogOptions.studios
                    .map(
                      (st) => `<option value="${st}" ${selectedStudio === st ? "selected" : ""}>${st}</option>`
                    )
                    .join("")}
                </select>
              </div>
            `
            : ""
        }

        <div class="cb-alias-timer-pill">
          <div id="cb-alias-timer" class="cb-alias-timer-pill__text">⏱ 00:${String(safeSec).padStart(2, "0")}</div>
          <div class="cb-alias-timer-bar">
            <div id="cb-alias-timer-fill" class="cb-alias-timer-bar__fill" style="width:${pct}%;"></div>
          </div>
        </div>

        ${
          isFinished
            ? `
              <div class="cb-alias-summary">
                <div class="cb-alias-summary__title">${isEmpty ? t.emptyPool : t.finishedTitle}</div>
                <div class="cb-alias-summary__stats">${t.guessedStat}: <b>${snap.correctCount}</b> • ${t.skippedStat}: <b>${snap.wrongCount}</b></div>
                ${renderPrimaryButton({
                  id: "cb-alias-restart",
                  label: t.playAgain,
                  variant: "primary"
                })}
                ${renderPrimaryButton({
                  id: "cb-alias-done",
                  label: t.backHome,
                  variant: "secondary"
                })}
              </div>
            `
            : `
              <div class="cb-filmstrip-card">
                ${typeLabel ? `<div class="cb-filmstrip-type">🎬 ${typeLabel}</div>` : ""}
                <div class="cb-filmstrip-title">${currentCard?.title || ""}</div>
                ${metaText ? `<div class="cb-filmstrip-meta">${metaText}</div>` : ""}
              </div>

              <div class="cb-alias-actions">
                <button type="button" class="cb-alias-btn cb-alias-btn--ok" id="cb-alias-ok">${t.guessedBtn}</button>
                <button type="button" class="cb-alias-btn cb-alias-btn--skip" id="cb-alias-skip">${t.skipBtn}</button>
              </div>
            `
        }

        <div class="cb-footer-powered">Powered by Netlify</div>
      </div>
    `;

    bindHeader({
      container,
      backId: "cb-alias-back",
      langId: "cb-alias-lang",
      settingsId: "cb-alias-settings",
      onBeforeNavigate: destroyController,
      onBack,
      onChangeLang,
      onOpenSettings
    });

    const applySelectedFilters = () => {
      const nextType = container.querySelector("#cb-alias-filter-type")?.value || "";
      const nextGenre = container.querySelector("#cb-alias-filter-genre")?.value || "";
      const nextStudio = container.querySelector("#cb-alias-filter-studio")?.value || "";

      filters = {
        types: nextType ? [nextType] : [],
        genres: nextGenre ? [nextGenre] : [],
        studios: nextStudio ? [nextStudio] : []
      };

      if (typeof onSaveFilters === "function") {
        onSaveFilters({ ...filters });
      }
      startRound();
    };

    container.querySelector("#cb-alias-toggle-filters")?.addEventListener("click", () => {
      filtersOpen = !filtersOpen;
      draw();
    });

    container.querySelector("#cb-alias-filter-type")?.addEventListener("change", applySelectedFilters);
    container.querySelector("#cb-alias-filter-genre")?.addEventListener("change", applySelectedFilters);
    container.querySelector("#cb-alias-filter-studio")?.addEventListener("change", applySelectedFilters);

    container.querySelector("#cb-alias-ok")?.addEventListener("click", () => handleAnswer(true));
    container.querySelector("#cb-alias-skip")?.addEventListener("click", () => handleAnswer(false));

    container.querySelector("#cb-alias-restart")?.addEventListener("click", () => {
      startRound();
    });

    container.querySelector("#cb-alias-done")?.addEventListener("click", () => {
      destroyController();
      if (typeof onBack === "function") onBack();
    });
  }

  startRound();
}