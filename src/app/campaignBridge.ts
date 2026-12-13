import { CAMPAIGN_STORIES, getStoryOscarsSummary } from "../game-engine/campaignData.js";
import type { PlayerState, StoryItem } from "../types/game";

const STORY_ICONS: Record<string, string> = {
  story_1_cosmos: "🚀",
  story_2_animation: "🏰",
  story_3_series: "🎬"
};

function pickLangText(
  field: Record<string, string> | string | undefined,
  lang: string,
  fallback = ""
): string {
  if (typeof field === "string") return field;
  if (!field || typeof field !== "object") return fallback;
  return field[lang] || field.ru || field.en || fallback;
}

export function FALLBACK_STORIES: StoryItem[] = loadCampaignStories("ru");

export function loadCampaignStories(lang = "ru"): StoryItem[] {
  const safeLang = ["ru", "uk", "pl", "en", "de", "fr", "es"].includes(lang)
    ? lang
    : "ru";

  return CAMPAIGN_STORIES.map((story) => ({
    id: String(story.id),
    title: pickLangText(story.title, safeLang, String(story.id)),
    subtitle: pickLangText(story.subtitle, safeLang, ""),
    universeTag: pickLangText(story.universeTag, safeLang, ""),
    icon: STORY_ICONS[String(story.id)] || "🎬",
    levelsCount: 10
  }));
}

export function getStoryProgressSummary(storyId: string, playerState: PlayerState) {
  return getStoryOscarsSummary(storyId, playerState, 10);
}