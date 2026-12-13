export type LeaderboardScope = "world" | "league";

export type MatchmakingStatus = "idle" | "searching" | "found" | "error";

export interface LeagueInfo {
  id: string;
  name?: string;
  minPoints?: number;
  badge?: string;
}

export interface MatchmakingCandidate {
  nickname: string;
  avatar?: string;
  leagueName?: string;
  ratingPoints?: number;
}