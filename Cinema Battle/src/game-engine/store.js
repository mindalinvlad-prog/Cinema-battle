const STORAGE_KEY = "cinema_battle_state_v1";

const DEFAULT_STATE = {
  lang: "ru",
  nickname: "Player_01",
  countryCode: "PL",
  soundEnabled: true,
  roundSeconds: 45,
  roundsCount: 20,
  ratingPoints: 0,
  leaderboardScope: "world",
  campaignProgress: {},
  playedIds: [],
  aliasFilters: {
    types: [],
    genres: [],
    studios: []
  },
  catalogItems: []
};

export function createStore(initialOverride = {}) {
  let state = { ...DEFAULT_STATE, ...initialOverride };

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        state = {
          ...state,
          ...parsed,
          aliasFilters: {
            ...state.aliasFilters,
            ...(parsed.aliasFilters || {})
          }
        };
      }
    }
  } catch {
    // Игнорируем ошибки доступа к localStorage
  }

  function persist() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Игнорируем переполнение или запрет записи
    }
  }

  function getState() {
    return state;
  }

  function update(updater) {
    if (typeof updater === "function") {
      state = updater(state);
    } else if (updater && typeof updater === "object") {
      state = { ...state, ...updater };
    }
    persist();
    return state;
  }

  return {
    getState,
    update
  };
}