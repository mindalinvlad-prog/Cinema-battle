import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import { HomeBlock } from "../blocks/home/HomeBlock";
import { ScreenHost } from "../blocks/screenHost/ScreenHost";
import { AchievementToast } from "../animations/achievement/AchievementToast";
import { LeagueUpModal } from "../animations/leagueUp/LeagueUpModal";
import { MatchmakingOverlay } from "../animations/matchmaking/MatchmakingOverlay";
import { createAppI18n } from "./i18nBridge";
import { loadCampaignStories } from "./campaignBridge";
import { resolveLeagueFromRating } from "./ratingBridge";
import { createDefaultLegacyMount } from "./legacyBlocksBridge";
import {
  readStorePlayerState,
  subscribeStoreState,
  updateStoreState
} from "./storeBridge";
import type { AchievementEvent, LeagueChangeEvent } from "../types/animations";
import type { I18nLike, LobbyMode, PlayerState, ScreenRoute, StoryItem } from "../types/game";
import type { MatchmakingCandidate, MatchmakingStatus } from "../types/online";

export interface AppProps {
  initialPlayerState?: PlayerState;
  i18n?: I18nLike;
  stories?: StoryItem[];
  onMountLegacyBlock?: (
    route: Exclude<ScreenRoute, "home">,
    container: HTMLDivElement
  ) => void | (() => void);
  onOnlineLobbyEnter?: () => void;
}

export function App({
  initialPlayerState,
  i18n: externalI18n,
  stories: externalStories,
  onMountLegacyBlock,
  onOnlineLobbyEnter
}: AppProps) {
  const [activeScreen, setActiveScreen] = useState<ScreenRoute>("home");
  const [playerState, setPlayerState] = useState<PlayerState>(() =>
    initialPlayerState
      ? { ...readStorePlayerState(), ...initialPlayerState }
      : readStorePlayerState()
  );
  const [achievement, setAchievement] = useState<AchievementEvent | null>(null);
  const [leagueChange, setLeagueChange] = useState<LeagueChangeEvent | null>(null);
  const [matchStatus, setMatchStatus] = useState<MatchmakingStatus>("idle");
  const [candidate, setCandidate] = useState<MatchmakingCandidate | null>(null);

  const prevLeagueRef = useRef<string | undefined>(playerState.leagueId);
  const matchTimersRef = useRef<number[]>([]);

  const currentLang = typeof playerState.lang === "string" ? playerState.lang : "ru";
  const ratingPoints = Math.max(0, Number(playerState.ratingPoints) || 0);

  const resolvedI18n = useMemo(() => {
    if (externalI18n) {
      externalI18n.setLang?.(currentLang);
      return externalI18n;
    }
    return createAppI18n(currentLang);
  }, [externalI18n, currentLang]);

  const stories = useMemo(() => {
    if (externalStories && externalStories.length > 0) {
      return externalStories;
    }
    return loadCampaignStories(currentLang);
  }, [externalStories, currentLang]);

  const normalizedPlayerState = useMemo<PlayerState>(() => {
    const rawProgress = playerState.campaignProgress;
    if (!rawProgress) return playerState;

    const mappedProgress: NonNullable<PlayerState["campaignProgress"]> = {};
    for (const [storyId, storyProg] of Object.entries(rawProgress)) {
      const rawLevels = storyProg?.levels || {};
      const mappedLevels: Record<string, { completed?: boolean; oscars?: number }> = {};
      for (const [lvlKey, lvlVal] of Object.entries(rawLevels)) {
        const oscars = Number(lvlVal?.oscars ?? lvlVal?.stars ?? 0) || 0;
        mappedLevels[lvlKey] = {
          ...lvlVal,
          oscars,
          completed: Boolean(lvlVal?.completed) || oscars >= 1
        };
      }
      mappedProgress[storyId] = { ...storyProg, levels: mappedLevels };
    }

    return {
      ...playerState,
      campaignProgress: mappedProgress
    };
  }, [playerState]);

  const latestStateRef = useRef<PlayerState>(normalizedPlayerState);
  latestStateRef.current = normalizedPlayerState;

  const latestI18nRef = useRef<I18nLike | undefined>(resolvedI18n);
  latestI18nRef.current = resolvedI18n;

  const effectiveMountBlock = useMemo(() => {
    if (onMountLegacyBlock) return onMountLegacyBlock;
    return createDefaultLegacyMount(
      () => latestStateRef.current,
      () => latestI18nRef.current,
      () => setActiveScreen("home")
    );
  }, [onMountLegacyBlock]);

  useEffect(() => {
    if (initialPlayerState) {
      const merged = updateStoreState((prev) => ({
        ...prev,
        ...initialPlayerState
      }));
      setPlayerState(merged);
    }

    const unsubscribe = subscribeStoreState((nextState) => {
      setPlayerState(nextState);
    });

    return () => {
      unsubscribe();
    };
  }, [initialPlayerState]);

  useEffect(() => {
    const computed = resolveLeagueFromRating(ratingPoints, undefined, resolvedI18n);
    const prevId = prevLeagueRef.current;
    const nextId = computed.id;

    setPlayerState((prev) => {
      if (prev.leagueId === nextId) return prev;
      return { ...prev, leagueId: nextId };
    });

    if (prevId && nextId && prevId !== nextId) {
      const prevLeague = resolveLeagueFromRating(0, prevId, resolvedI18n);
      setLeagueChange({
        id: `league_${Date.now()}`,
        fromLeague: prevLeague.name || prevId,
        toLeague: computed.name || nextId,
        badge: computed.badge || "🏅"
      });
    }

    prevLeagueRef.current = nextId;
  }, [ratingPoints, resolvedI18n]);

  const clearMatchTimers = useCallback(() => {
    matchTimersRef.current.forEach((id) => window.clearTimeout(id));
    matchTimersRef.current = [];
  }, []);

  useEffect(() => () => clearMatchTimers(), [clearMatchTimers]);

  const triggerAchievement = useCallback((event: AchievementEvent) => {
    setAchievement(event);
    if (event.rewardTickets && event.rewardTickets > 0) {
      updateStoreState((prev) => {
        const currentTickets = Number(prev.tickets ?? 0) || 0;
        return {
          ...prev,
          tickets: currentTickets + (event.rewardTickets ?? 0)
        };
      });
    }
  }, []);

  const startMatchmaking = useCallback(
    (foundCandidate?: MatchmakingCandidate) => {
      clearMatchTimers();
      setCandidate(null);
      setMatchStatus("searching");

      const foundTimer = window.setTimeout(() => {
        setCandidate(
          foundCandidate ?? {
            nickname: "CinemaFan_88",
            avatar: "🎭",
            leagueName:
              resolvedI18n?.t && normalizedPlayerState.leagueId
                ? resolvedI18n.t(`leagues.${normalizedPlayerState.leagueId}`)
                : "Зритель",
            ratingPoints: normalizedPlayerState.ratingPoints ?? 0
          }
        );
        setMatchStatus("found");
      }, 1500);

      const closeTimer = window.setTimeout(() => {
        setMatchStatus("idle");
        setCandidate(null);
      }, 3100);

      matchTimersRef.current.push(foundTimer, closeTimer);
    },
    [
      clearMatchTimers,
      resolvedI18n,
      normalizedPlayerState.leagueId,
      normalizedPlayerState.ratingPoints
    ]
  );

  const cancelMatchmaking = useCallback(() => {
    clearMatchTimers();
    setCandidate(null);
    setMatchStatus("idle");
  }, [clearMatchTimers]);

  const handleModeChange = useCallback(
    (mode: LobbyMode) => {
      if (mode === "online") {
        onOnlineLobbyEnter?.();
      }
    },
    [onOnlineLobbyEnter]
  );

  return (
    <>
      <AnimatePresence mode="wait">
        {activeScreen === "home" ? (
          <HomeBlock
            key="home"
            playerState={normalizedPlayerState}
            i18n={resolvedI18n}
            stories={stories}
            onModeChange={handleModeChange}
            onOpenCampaign={() => setActiveScreen("campaign")}
            onOpenEmojiLobby={() => setActiveScreen("emoji_lobby")}
            onOpenAlias={() => setActiveScreen("alias")}
            onOpenTournament={() => setActiveScreen("tournament")}
            onOpenSettings={() => setActiveScreen("settings")}
          />
        ) : (
          <ScreenHost
            key={activeScreen}
            route={activeScreen}
            onBackHome={() => setActiveScreen("home")}
            onMountLegacyBlock={effectiveMountBlock}
          />
        )}
      </AnimatePresence>

      <AchievementToast
        achievement={achievement}
        onDismiss={() => setAchievement(null)}
      />

      <LeagueUpModal
        leagueChange={leagueChange}
        onClose={() => setLeagueChange(null)}
      />

      <MatchmakingOverlay
        status={matchStatus}
        candidate={candidate}
        onCancel={cancelMatchmaking}
      />

      {import.meta.env.DEV && (
        <div
          style={{
            position: "fixed",
            right: 10,
            bottom: 54,
            zIndex: 50,
            display: "flex",
            gap: 6
          }}
        >
          <button
            type="button"
            onClick={() =>
              triggerAchievement({
                id: `ach_${Date.now()}`,
                title: "Знаток анимации",
                description: "Первый шаг в кампании",
                icon: "🏆",
                rewardTickets: 1
              })
            }
          >
            +Ачивка
          </button>
          <button
            type="button"
            onClick={() =>
              setLeagueChange({
                id: `lg_${Date.now()}`,
                fromLeague: "Зритель",
                toLeague: "Критик",
                badge: "🏅"
              })
            }
          >
            +Лига
          </button>
          <button type="button" onClick={() => startMatchmaking()}>
            Поиск
          </button>
        </div>
      )}
    </>
  );
}