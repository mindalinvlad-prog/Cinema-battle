export type ScreenRoute =
  | "home"
  | "campaign"
  | "emoji_lobby"
  | "alias"
  | "tournament"
  | "settings";

export type LobbyMode = "offline" | "online";

export type SupportedLang = "ru" | "uk" | "pl" | "en" | "de" | "fr" | "es";

export interface StoryItem {
  id: string;
  title: string;
  subtitle?: string;
  universeTag?: string;
  icon?: string;
  levelsCount?: number;
}

export interface CampaignLevelProgress {
  completed?: boolean;
  oscars?: number;
  stars?: number;
  bestScore?: number;
}

export interface CampaignStoryProgress {
  levels?: Record<number | string, CampaignLevelProgress>;
}

export interface PlayerState {
  lang?: SupportedLang | string;
  nickname?: string;
  avatar?: string;
  tickets?: number;
  ticketBalance?: number;
  onlineTickets?: number;
  ratingPoints?: number;
  leagueId?: string;
  dailyEmojiLeft?: number;
  dailyRiddlesLeft?: number;
  dailyTask?: {
    remaining?: number;
  };
  activeStoryId?: string;
  campaignProgress?: Record<string, CampaignStoryProgress>;
  leaderboardScope?: "world" | "league";
}

export interface I18nLike {
  getLang?: () => string;
  setLang?: (lang: string) => string;
  t?: (key: string, params?: Record<string, unknown>) => string;
}