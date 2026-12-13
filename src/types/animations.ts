export interface AchievementEvent {
  id: string;
  title: string;
  description?: string;
  icon?: string;
  rewardTickets?: number;
}

export interface LeagueChangeEvent {
  id: string;
  fromLeague: string;
  toLeague: string;
  badge?: string;
}