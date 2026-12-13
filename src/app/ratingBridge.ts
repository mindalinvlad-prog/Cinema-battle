import { TEN_LEAGUES, resolveTenLeague } from "../game-engine/ratingSystem.js";
import type { I18nLike } from "../types/game";
import type { LeagueInfo } from "../types/online";

interface TenLeagueRaw {
  rankNum?: number;
  id?: string;
  name?: string;
  min?: number;
  max?: number | null;
  icon?: string;
  mapKey?: string;
}

function getTranslatedLeagueName(
  league: TenLeagueRaw,
  i18n?: I18nLike
): string {
  const candidates = [
    league.id ? `leagues.${league.id}` : "",
    league.mapKey ? `leagues.${league.mapKey}` : "",
    league.rankNum ? `leagues.league_${league.rankNum}` : ""
  ].filter(Boolean);

  if (i18n && typeof i18n.t === "function") {
    for (const key of candidates) {
      const val = i18n.t(key);
      if (val && val !== key) {
        return val;
      }
    }
  }

  return league.name || league.id || "Зритель";
}

export function resolveLeagueFromRating(
  points: number,
  explicitLeagueId?: string,
  i18n?: I18nLike
): LeagueInfo {
  const safePts = Math.max(0, Number(points) || 0);
  const resolved = resolveTenLeague(safePts, TEN_LEAGUES) as {
    league?: TenLeagueRaw;
    index?: number;
  };
  const computedLeague = resolved.league || (TEN_LEAGUES[0] as TenLeagueRaw);

  const matchedExplicit = explicitLeagueId
    ? (TEN_LEAGUES as TenLeagueRaw[]).find(
        (item) => item.id === explicitLeagueId || item.mapKey === explicitLeagueId
      )
    : undefined;

  const targetLeague = matchedExplicit || computedLeague;
  const id = String(targetLeague.id || computedLeague.id || "league_1");

  return {
    id,
    name: getTranslatedLeagueName(targetLeague, i18n),
    minPoints: Number(targetLeague.min) || 0,
    badge: String(targetLeague.icon || "🎟️")
  };
}