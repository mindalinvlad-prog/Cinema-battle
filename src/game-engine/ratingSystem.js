export const TEN_LEAGUES = [
  { rankNum: 1, id: "league_1", name: "Зритель", min: 0, max: 299, icon: "🎟️", mapKey: "extra" },
  { rankNum: 2, id: "league_2", name: "Киноман", min: 300, max: 599, icon: "🛡️", mapKey: "cinephile" },
  { rankNum: 3, id: "league_3", name: "Критик", min: 600, max: 899, icon: "📝", mapKey: "cinephile" },
  { rankNum: 4, id: "league_4", name: "Сценарист", min: 900, max: 1199, icon: "⌨️", mapKey: "screenwriter" },
  { rankNum: 5, id: "league_5", name: "Оператор", min: 1200, max: 1499, icon: "🎥", mapKey: "screenwriter" },
  { rankNum: 6, id: "league_6", name: "Продюсер", min: 1500, max: 1799, icon: "🎬", mapKey: "producer" },
  { rankNum: 7, id: "league_7", name: "Режиссёр", min: 1800, max: 2099, icon: "🎞️", mapKey: "director" },
  { rankNum: 8, id: "league_8", name: "Шоураннер", min: 2100, max: 2399, icon: "📺", mapKey: "director" },
  { rankNum: 9, id: "league_9", name: "Академик", min: 2400, max: 2699, icon: "🌿", mapKey: "producer" },
  { rankNum: 10, id: "league_10", name: "Легенда кино", min: 2700, max: null, icon: "🏆", mapKey: "legend" }
];

export const DEFAULT_LEAGUES = [
  { id: "extra", minPoints: 0, maxPoints: 299, duelWin: 25, duelLoss: -20 },
  { id: "cinephile", minPoints: 300, maxPoints: 699, duelWin: 25, duelLoss: -20 },
  { id: "screenwriter", minPoints: 700, maxPoints: 1199, duelWin: 30, duelLoss: -20 },
  { id: "director", minPoints: 1200, maxPoints: 1799, duelWin: 30, duelLoss: -20 },
  { id: "producer", minPoints: 1800, maxPoints: 2499, duelWin: 35, duelLoss: -20 },
  { id: "legend", minPoints: 2500, maxPoints: Infinity, duelWin: 40, duelLoss: -20 }
];

export const DEFAULT_TOURNAMENT_REWARDS = {
  firstPlace: 60,
  secondPlace: 25,
  semifinalExit: -5,
  quarterfinalExit: -15
};

export function resolveTenLeague(points, leagues = TEN_LEAGUES) {
  const safePoints = Math.max(0, Number(points) || 0);
  for (let i = leagues.length - 1; i >= 0; i -= 1) {
    if (safePoints >= leagues[i].min) {
      return { league: leagues[i], index: i };
    }
  }
  return { league: leagues[0], index: 0 };
}

export function resolveLeague(points, leagues = DEFAULT_LEAGUES) {
  const safePoints = Math.max(0, Number(points) || 0);
  const sorted = [...leagues].sort((a, b) => a.minPoints - b.minPoints);

  for (const league of sorted) {
    const max = league.maxPoints ?? Infinity;
    if (safePoints >= league.minPoints && safePoints <= max) {
      return league;
    }
  }

  return sorted[sorted.length - 1];
}

export function applyMatchRating({
  currentPoints = 0,
  matchType = "duel", // "duel" | "tournament"
  outcome = "win", // для duel: "win" | "loss" | "draw"; для tournament: "1st" | "2nd" | "semi" | "quarter"
  stake = 0,
  leagues = DEFAULT_LEAGUES,
  tournamentRewards = DEFAULT_TOURNAMENT_REWARDS
}) {
  const prevPoints = Math.max(0, Number(currentPoints) || 0);
  const prevLeague = resolveLeague(prevPoints, leagues);
  const safeStake = Math.max(0, Number(stake) || 0);

  let baseDelta = 0;

  if (matchType === "tournament") {
    const map = {
      "1st": tournamentRewards.firstPlace ?? 60,
      "2nd": tournamentRewards.secondPlace ?? 25,
      semi: tournamentRewards.semifinalExit ?? -5,
      quarter: tournamentRewards.quarterfinalExit ?? -15
    };
    baseDelta = map[outcome] ?? 0;
  } else {
    if (outcome === "win") baseDelta = prevLeague.duelWin ?? 25;
    else if (outcome === "loss") baseDelta = prevLeague.duelLoss ?? -20;
    else baseDelta = 0;
  }

  const isPositiveOutcome = outcome === "win" || outcome === "1st" || outcome === "2nd";
  const isNegativeOutcome = outcome === "loss" || outcome === "semi" || outcome === "quarter";
  const stakeBonus = safeStake > 0
    ? isPositiveOutcome
      ? Math.round(safeStake * 0.2)
      : isNegativeOutcome
        ? -Math.min(prevPoints, Math.round(safeStake * 0.2))
        : 0
    : 0;

  const delta = baseDelta + stakeBonus;
  const nextPoints = Math.max(0, prevPoints + delta);
  const nextLeague = resolveLeague(nextPoints, leagues);

  const prevIndex = leagues.findIndex((l) => l.id === prevLeague.id);
  const nextIndex = leagues.findIndex((l) => l.id === nextLeague.id);

  return {
    prevPoints,
    nextPoints,
    delta,
    prevLeagueId: prevLeague.id,
    nextLeagueId: nextLeague.id,
    leagueChanged: prevLeague.id !== nextLeague.id,
    promoted: nextIndex > prevIndex,
    demoted: nextIndex < prevIndex
  };
}

export function buildLeaderboard({
  entries = [],
  scope = "world", // "world" | "country"
  countryCode = null,
  currentPlayerId = null,
  limit = 100
}) {
  const normalizedCountry = countryCode ? String(countryCode).toUpperCase() : null;

  const filtered =
    scope === "country" && normalizedCountry
      ? entries.filter((entry) => String(entry.countryCode || "").toUpperCase() === normalizedCountry)
      : [...entries];

  const sorted = filtered.sort((a, b) => {
    const diffPoints = (b.ratingPoints || 0) - (a.ratingPoints || 0);
    if (diffPoints !== 0) return diffPoints;
    return (b.tournamentsWon || 0) - (a.tournamentsWon || 0);
  });

  const ranked = sorted.map((entry, idx) => ({
    ...entry,
    rank: idx + 1,
    isCurrentPlayer: currentPlayerId ? entry.id === currentPlayerId : false
  }));

  const playerEntry = currentPlayerId
    ? ranked.find((item) => item.id === currentPlayerId) || null
    : null;

  return {
    scope,
    countryCode: scope === "country" ? normalizedCountry : null,
    top: ranked.slice(0, limit),
    playerEntry
  };
}