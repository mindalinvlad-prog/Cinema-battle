import { createStore } from "./game-engine/store.js";
import { createI18n, SUPPORTED_LANGS } from "./localization-engine/i18n.js";
import { CAMPAIGN_STORIES, getStoryOscarsSummary, isStoryUnlocked } from "./game-engine/campaignData.js";
import { TEN_LEAGUES, resolveTenLeague, applyMatchRating } from "./game-engine/ratingSystem.js";
import { createSettingsBlock } from "./blocks/settings/settingsBlock.js";
import { renderHomeBlock } from "./blocks/home/homeBlock.js";
import { renderEmojiLobbyBlock } from "./blocks/emojiLobby/emojiLobbyBlock.js";
import { renderOnlineModesBlock } from "./blocks/onlineModes/onlineModesBlock.js";
import { renderCampaignScreen } from "./ui-engine/offline/campaignScreen.js";
import { renderMatchScreen } from "./ui-engine/offline/matchScreen.js";
import { renderOfflineTournamentScreen } from "./ui-engine/offline/offlineTournamentScreen.js";

const FALLBACK_DICTS = {
  ru: {
    offlineTab: "Офлайн",
    onlineTab: "Онлайн",
    freeBadge: "FREE",
    home: {
      continueTitle: "Кампания",
      continueSub: "Погружайся в культовые франшизы и сериалы",
      dailyTitle: "Ежедневное задание",
      dailyCardTitle: "Угадай фильм по эмодзи",
      dailySub: "Увлекательные ребусы о кино каждый день",
      allStories: "Все истории ›",
      playBtn: "Играть →",
      modesTitle: "Режимы игры",
      aliasTitle: "Элиас",
      aliasDesc: "Объясняй на скорость",
      tournamentTitle: "Турнир",
      tournamentDesc: "Битва на одном экране"
    },
    settings: {
      title: "Настройки",
      nicknamePlaceholder: "Никнейм игрока",
      countryLabel: "Страна",
      languageLabel: "Язык",
      soundLabel: "Звуковые эффекты",
      saveBtn: "Сохранить",
      resetBtn: "Сбросить прогресс"
    },
    online: {
      title: "Онлайн-арена",
      pointsLabel: "Очки",
      duel1v1: "Дуэль 1 vs 1",
      onlineTournament: "Онлайн-турнир",
      leaderboardTitle: "Рейтинг игроков",
      worldTab: "Мир",
      countryTab: "Страна"
    },
    leagues: {
      league_1: "Зритель",
      league_2: "Киноман",
      league_3: "Критик",
      league_4: "Сценарист",
      league_5: "Оператор",
      league_6: "Продюсер",
      league_7: "Режиссёр",
      league_8: "Шоураннер",
      league_9: "Академик",
      league_10: "Легенда кино"
    }
  }
};

const appContainer = document.getElementById("app");
const store = createStore();
const initialState = store.getState();
const startLang = initialState.language || initialState.lang || "ru";
const i18n = createI18n(initialState.dictionaries || FALLBACK_DICTS, startLang);

let activeScreen = "home";
let activeStoryId = CAMPAIGN_STORIES[0]?.id || "story_1_cosmos";
let activeOnlineView = "arena";
let cleanupScreen = null;
let renderToken = 0;

function runCleanup() {
  if (typeof cleanupScreen === "function") {
    cleanupScreen();
    cleanupScreen = null;
  }
}

function navigateTo(nextScreen, extra = {}) {
  runCleanup();
  activeScreen = nextScreen;
  if (extra.storyId) {
    activeStoryId = extra.storyId;
  }
  activeOnlineView = extra.onlineView || "arena";
  render();
}

function handleLevelComplete(storyId, levelIdx, oscars) {
  store.update((state) => {
    const nextProgress = { ...(state.campaignProgress || {}) };
    const storyProg = { ...(nextProgress[storyId] || { levels: {} }) };
    const levels = { ...(storyProg.levels || {}) };
    const prevOscars = Number(levels[levelIdx]?.oscars) || 0;

    levels[levelIdx] = {
      completed: true,
      oscars: Math.max(prevOscars, oscars)
    };

    storyProg.levels = levels;
    nextProgress[storyId] = storyProg;

    return {
      ...state,
      campaignProgress: nextProgress
    };
  });
}

function handleMarkPlayed(ids = []) {
  if (!Array.isArray(ids) || ids.length === 0) return;
  store.update((state) => {
    const existing = Array.isArray(state.playedIds) ? state.playedIds : [];
    const merged = [...new Set([...existing, ...ids])];
    return {
      ...state,
      playedIds: merged
    };
  });
}

function handleOnlineMatch(modeId, result = {}) {
  const state = store.getState();
  const currentPoints = Math.max(0, Number(state.ratingPoints) || 0);
  const currentTickets = Math.max(
    0,
    Number(state.tickets ?? state.ticketBalance ?? state.onlineTickets ?? currentPoints) || 0
  );
  const isTournament = modeId === "online_tournament";
  const won = Boolean(result.won);

  if (!isTournament) {
    const delta = typeof result.ticketDelta === "number"
      ? result.ticketDelta
      : (won ? 25 : -20);
    const nextPoints = Math.max(0, currentPoints + delta);
    const nextTickets = Math.max(0, currentTickets + delta);

    store.update((prev) => ({
      ...prev,
      ratingPoints: nextPoints,
      tickets: nextTickets,
      ticketBalance: nextTickets
    }));

    return { nextPoints, nextTickets, delta };
  }

  const stake = Math.max(0, Number(result.stake) || 50);
  const outcome = won ? "1st" : "quarter";
  const ratingRes = applyMatchRating({
    currentPoints,
    matchType: "tournament",
    outcome,
    stake
  });
  const ticketDelta = won ? stake : -stake;
  const nextTickets = Math.max(0, currentTickets + ticketDelta);

  store.update((prev) => ({
    ...prev,
    ratingPoints: ratingRes.nextPoints,
    tickets: nextTickets,
    ticketBalance: nextTickets
  }));

  return { ...ratingRes, nextTickets, ticketDelta };
}

function getInitialActiveStoryId(state) {
  for (let i = 0; i < CAMPAIGN_STORIES.length; i += 1) {
    const story = CAMPAIGN_STORIES[i];
    if (!isStoryUnlocked(i, state, 10)) break;
    const summary = getStoryOscarsSummary(story.id, state, 10);
    if (!summary.canAdvanceNextStory) {
      return story.id;
    }
  }
  return CAMPAIGN_STORIES[CAMPAIGN_STORIES.length - 1]?.id || "story_1_cosmos";
}

const settingsBlock = createSettingsBlock({
  supportedLangs: Array.isArray(SUPPORTED_LANGS) ? SUPPORTED_LANGS : ["ru", "uk", "pl", "en", "de", "fr", "es"],
  onSave: (nextPatch) => {
    const nextLang = nextPatch.language || i18n.getLang();
    runCleanup();
    i18n.setLang(nextLang);
    store.update((prev) => ({
      ...prev,
      ...nextPatch,
      lang: nextLang,
      language: nextLang
    }));
    render();
  },
  onReset: () => {
    runCleanup();
    store.update((prev) => ({
      ...prev,
      ratingPoints: 0,
      tickets: 0,
      ticketBalance: 0,
      dailyEmojiLeft: 3,
      campaignProgress: {},
      playedIds: []
    }));
    activeStoryId = CAMPAIGN_STORIES[0]?.id || "story_1_cosmos";
    render();
  }
});

function openSettings() {
  const state = store.getState();
  const lang = i18n.getLang();
  const dicts = state.dictionaries || FALLBACK_DICTS;
  settingsBlock.open({
    playerState: {
      ...state,
      language: state.language || state.lang || lang
    },
    lang,
    texts: dicts[lang]?.settings || dicts.ru?.settings || FALLBACK_DICTS.ru.settings
  });
}

function withFreshPlayerState(state) {
  const pts = Math.max(0, Number(state?.ratingPoints) || 0);
  const tickets = Math.max(0, Number(state?.tickets ?? state?.ticketBalance ?? state?.onlineTickets ?? pts) || 0);
  return {
    ...state,
    ratingPoints: pts,
    tickets,
    ticketBalance: tickets
  };
}

async function openDuelScreen(token) {
  try {
    const mod = await import("./blocks/onlineModes/onlineDuelBlock.js");
    if (token !== renderToken || activeScreen !== "duel" || !appContainer) return;
    const freshState = withFreshPlayerState(store.getState());
    const { league: currentLeague, index: idx } = resolveTenLeague(freshState.ratingPoints, TEN_LEAGUES);
    const nextLeague = TEN_LEAGUES[idx + 1] || null;
    mod.renderOnlineDuelBlock({
      container: appContainer,
      playerState: freshState,
      currentLeague,
      nextLeague,
      onStartMatch: (modeId, res) => handleOnlineMatch(modeId, res),
      onOpenLeagues: () => navigateTo("online", { onlineView: "leagues" }),
      onSwitchToOffline: () => navigateTo("home"),
      onBack: () => navigateTo("online"),
      onOpenSettings: openSettings,
      onRegisterCleanup: (fn) => {
        cleanupScreen = fn;
      }
    });
  } catch (err) {
    console.warn("onlineDuelBlock fallback to onlineModesBlock:", err);
    if (token === renderToken && activeScreen === "duel") {
      navigateTo("online");
    }
  }
}

async function openOnlineTournamentScreen(token) {
  try {
    const mod = await import("./blocks/onlineModes/onlineTournamentBlock.js");
    if (token !== renderToken || activeScreen !== "online_tournament" || !appContainer) return;
    const freshState = withFreshPlayerState(store.getState());
    const { league: currentLeague, index: idx } = resolveTenLeague(freshState.ratingPoints, TEN_LEAGUES);
    const nextLeague = TEN_LEAGUES[idx + 1] || null;
    mod.renderOnlineTournamentBlock({
      container: appContainer,
      playerState: freshState,
      currentLeague,
      nextLeague,
      onStartMatch: (modeId, res) => handleOnlineMatch(modeId, res),
      onOpenLeagues: () => navigateTo("online", { onlineView: "leagues" }),
      onSwitchToOffline: () => navigateTo("home"),
      onBack: () => navigateTo("online"),
      onOpenSettings: openSettings,
      onRegisterCleanup: (fn) => {
        cleanupScreen = fn;
      }
    });
  } catch (err) {
    console.warn("onlineTournamentBlock fallback to onlineModesBlock:", err);
    if (token === renderToken && activeScreen === "online_tournament") {
      navigateTo("online");
    }
  }
}

function render() {
  if (!appContainer) return;
  renderToken += 1;
  const token = renderToken;

  const state = withFreshPlayerState(store.getState());
  const lang = i18n.getLang();
  const { league } = resolveTenLeague(state.ratingPoints, TEN_LEAGUES);

  if (activeScreen === "online") {
    renderOnlineModesBlock({
      container: appContainer,
      playerState: state,
      i18n,
      leagues: TEN_LEAGUES,
      initialView: activeOnlineView,
      scope: state.leaderboardScope || "world",
      onChangeScope: (nextScope) => {
        store.update((prev) => ({ ...prev, leaderboardScope: nextScope }));
      },
      onStartMatch: handleOnlineMatch,
      onOpenDuel: () => navigateTo("duel"),
      onOpenOnlineTournament: () => navigateTo("online_tournament"),
      onSwitchToOffline: () => navigateTo("home"),
      onBack: () => navigateTo("home"),
      onOpenSettings: openSettings,
      onRegisterCleanup: (fn) => {
        cleanupScreen = fn;
      }
    });
    return;
  }

  if (activeScreen === "duel") {
    openDuelScreen(token);
    return;
  }

  if (activeScreen === "online_tournament") {
    openOnlineTournamentScreen(token);
    return;
  }

  if (activeScreen === "emoji_lobby") {
    renderEmojiLobbyBlock({
      container: appContainer,
      playerState: state,
      onBack: () => navigateTo("home"),
      onOpenSettings: openSettings,
      onDailyProgressChange: ({ remaining }) => {
        store.update((prev) => ({
          ...prev,
          dailyEmojiLeft: remaining
        }));
      }
    });
    return;
  }

  if (activeScreen === "campaign") {
    renderCampaignScreen({
      container: appContainer,
      playerState: state,
      storyId: activeStoryId || getInitialActiveStoryId(state),
      lang,
      onSelectStory: (storyId) => {
        activeStoryId = storyId;
      },
      onBack: () => navigateTo("home"),
      onLevelComplete: handleLevelComplete,
      onOpenSettings: openSettings
    });
    return;
  }

  if (activeScreen === "alias") {
    renderMatchScreen({
      container: appContainer,
      catalogItems: state.catalogItems || [],
      playedIds: state.playedIds || [],
      lang,
      roundSeconds: Number(state.roundSeconds) || 45,
      roundsCount: Number(state.roundsCount) || 20,
      initialFilters: state.aliasFilters || {},
      onSaveFilters: (filters) => {
        store.update((prev) => ({ ...prev, aliasFilters: filters }));
      },
      onOpenSettings: openSettings,
      onBack: () => navigateTo("home"),
      onMarkPlayed: handleMarkPlayed
    });
    return;
  }

  if (activeScreen === "tournament") {
    renderOfflineTournamentScreen({
      container: appContainer,
      playerState: state,
      lang,
      onOpenSettings: openSettings,
      onBack: () => navigateTo("home")
    });
    return;
  }

  renderHomeBlock({
    container: appContainer,
    playerState: {
      ...state,
      leagueId: league.id
    },
    i18n,
    onOpenCampaign: (storyId) => navigateTo("campaign", { storyId: storyId || getInitialActiveStoryId(state) }),
    onOpenEmojiLobby: () => navigateTo("emoji_lobby"),
    onOpenAlias: () => navigateTo("alias"),
    onOpenTournament: () => navigateTo("tournament"),
    onOpenLeagues: () => navigateTo("online", { onlineView: "leagues" }),
    onSwitchToOnline: () => navigateTo("online"),
    onOpenSettings: openSettings
  });
}

render();