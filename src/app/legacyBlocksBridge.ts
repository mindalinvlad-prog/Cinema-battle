import "../blocks/emojiLobby/emojiLobby.css";
import "../blocks/alias/alias.css";
import "../blocks/settings/settings.css";
import "../blocks/offlineTournament/offlineTournament.css";
import { renderEmojiLobbyBlock } from "../blocks/emojiLobby/emojiLobbyBlock.js";
import { renderAliasBlock } from "../blocks/alias/aliasBlock.js";
import { createSettingsBlock } from "../blocks/settings/settingsBlock.js";
import { renderCampaignBlock } from "../blocks/campaign/campaignBlock.js";
import { renderOfflineTournamentBlock } from "../blocks/offlineTournament/offlineTournamentBlock.js";
import {
  CAMPAIGN_STORIES,
  buildLevelQuestions,
  getStoryById,
  getStoryOscarsSummary,
  isStoryUnlocked
} from "../game-engine/campaignData.js";
import type { I18nLike, PlayerState, ScreenRoute } from "../types/game";
import { readStorePlayerState, updateStoreState } from "./storeBridge";

export type LegacyScreenRoute = Exclude<ScreenRoute, "home">;

export interface LegacyBlockContext {
  route: LegacyScreenRoute;
  container: HTMLDivElement;
  playerState: PlayerState;
  i18n?: I18nLike;
  onBackHome: () => void;
  onOpenSettings?: () => void;
  getState: () => PlayerState;
  updateState: (
    updater:
      | Record<string, unknown>
      | ((prev: Record<string, unknown>) => Record<string, unknown>)
  ) => PlayerState;
}

let settingsModalInstance: { open: (opts?: Record<string, unknown>) => void; close: () => void } | null = null;

export function openLegacySettingsModal(
  playerState: PlayerState,
  onClose?: () => void
): void {
  const lang =
    typeof playerState.lang === "string"
      ? playerState.lang
      : typeof (playerState as Record<string, unknown>).language === "string"
        ? String((playerState as Record<string, unknown>).language)
        : "ru";

  if (!settingsModalInstance) {
    settingsModalInstance = createSettingsBlock({
      onSave: (nextPatch: Record<string, unknown>) => {
        const nextLang = typeof nextPatch.language === "string" ? nextPatch.language : undefined;
        updateStoreState((prev) => ({
          ...prev,
          ...nextPatch,
          ...(nextLang ? { lang: nextLang, language: nextLang } : {})
        }));
      },
      onReset: () => {
        updateStoreState((prev) => ({
          ...prev,
          ratingPoints: 0,
          tickets: 0,
          campaignProgress: {},
          playedIds: []
        }));
      },
      onClose
    });
  }

  settingsModalInstance.open({
    playerState: {
      ...playerState,
      language: lang
    },
    lang
  });
}

export async function mountLegacyBlock(
  ctx: LegacyBlockContext
): Promise<(() => void) | void> {
  const rawState = ctx.getState() as Record<string, unknown>;
  const lang =
    typeof ctx.playerState.lang === "string"
      ? ctx.playerState.lang
      : typeof rawState.lang === "string"
        ? String(rawState.lang)
        : "ru";

  if (ctx.route === "settings") {
    openLegacySettingsModal(ctx.playerState, ctx.onBackHome);
    return () => {
      settingsModalInstance?.close();
    };
  }

  if (ctx.route === "campaign") {
    const activeStoryId =
      typeof rawState.activeStoryId === "string"
        ? rawState.activeStoryId
        : String(CAMPAIGN_STORIES[0]?.id || "story_1_cosmos");

    renderCampaignBlock({
      container: ctx.container,
      stories: CAMPAIGN_STORIES,
      storyId: activeStoryId,
      playerState: ctx.playerState,
      lang,
      totalLevels: 10,
      buildLevelQuestions,
      getStoryById,
      getStoryOscarsSummary,
      isStoryUnlocked,
      onSelectStory: (nextStoryId: string) => {
        ctx.updateState((prev) => ({
          ...prev,
          activeStoryId: nextStoryId
        }));
      },
      onLevelComplete: (completedStoryId: string, levelIdx: number, oscars: number) => {
        ctx.updateState((prev) => {
          const prevCampaign =
            prev.campaignProgress && typeof prev.campaignProgress === "object"
              ? (prev.campaignProgress as Record<string, { levels?: Record<string, { oscars?: number; completed?: boolean }> }>)
              : {};
          const storyEntry = prevCampaign[completedStoryId] || {};
          const levelsEntry = { ...(storyEntry.levels || {}) };
          const prevLevel = levelsEntry[String(levelIdx)] || {};
          const bestOscars = Math.max(Number(prevLevel.oscars) || 0, Number(oscars) || 0);

          levelsEntry[String(levelIdx)] = {
            ...prevLevel,
            oscars: bestOscars,
            completed: bestOscars >= 1
          };

          return {
            ...prev,
            campaignProgress: {
              ...prevCampaign,
              [completedStoryId]: {
                ...storyEntry,
                levels: levelsEntry
              }
            }
          };
        });
      },
      onBack: ctx.onBackHome,
      onOpenSettings: () => openLegacySettingsModal(ctx.playerState)
    });
    return undefined;
  }

  if (ctx.route === "emoji_lobby") {
    renderEmojiLobbyBlock({
      container: ctx.container,
      playerState: ctx.playerState,
      onBack: ctx.onBackHome,
      onOpenSettings: () => openLegacySettingsModal(ctx.playerState),
      onDailyProgressChange: (info: { remaining?: number }) => {
        if (typeof info?.remaining === "number") {
          ctx.updateState((prev) => ({
            ...prev,
            dailyEmojiLeft: info.remaining
          }));
        }
      }
    });
    return undefined;
  }

  if (ctx.route === "alias") {
    const aliasFilters =
      rawState.aliasFilters && typeof rawState.aliasFilters === "object"
        ? (rawState.aliasFilters as Record<string, unknown>)
        : {};
    const catalogItems = Array.isArray(rawState.catalogItems) ? rawState.catalogItems : [];
    const playedIds = Array.isArray(rawState.playedIds) ? rawState.playedIds : [];
    const roundSeconds = Number(rawState.roundSeconds) || 45;
    const roundsCount = Number(rawState.roundsCount) || 20;

    renderAliasBlock({
      container: ctx.container,
      catalogItems,
      playedIds,
      lang,
      roundSeconds,
      roundsCount,
      initialFilters: aliasFilters,
      onSaveFilters: (nextFilters: Record<string, unknown>) => {
        ctx.updateState((prev) => ({
          ...prev,
          aliasFilters: nextFilters
        }));
      },
      onMarkPlayed: (ids: string[]) => {
        ctx.updateState((prev) => {
          const prevIds = Array.isArray(prev.playedIds) ? (prev.playedIds as string[]) : [];
          const merged = Array.from(new Set([...prevIds, ...ids]));
          return {
            ...prev,
            playedIds: merged
          };
        });
      },
      onBack: ctx.onBackHome,
      onOpenSettings: () => openLegacySettingsModal(ctx.playerState)
    });
    return undefined;
  }

  if (ctx.route === "tournament") {
    renderOfflineTournamentBlock({
      container: ctx.container,
      onBack: ctx.onBackHome,
      onOpenSettings: () => openLegacySettingsModal(ctx.playerState)
    });
    return undefined;
  }

  return undefined;
}

export function createDefaultLegacyMount(
  getPlayerState: () => PlayerState,
  getI18n: () => I18nLike | undefined,
  onBackHome: () => void
) {
  return (route: LegacyScreenRoute, container: HTMLDivElement) => {
    let cleanupFn: (() => void) | undefined;
    let cancelled = false;

    void mountLegacyBlock({
      route,
      container,
      playerState: getPlayerState(),
      i18n: getI18n(),
      onBackHome,
      getState: () => readStorePlayerState(),
      updateState: (u) => updateStoreState(u)
    }).then((cleanup) => {
      if (cancelled) {
        cleanup?.();
        return;
      }
      cleanupFn = cleanup;
    });

    return () => {
      cancelled = true;
      cleanupFn?.();
    };
  };
}