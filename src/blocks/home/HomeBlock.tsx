import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, animate, type PanInfo } from "motion/react";
import { SPRING_TRANSITION } from "../../animations/motionPresets";
import type { I18nLike, LobbyMode, PlayerState, StoryItem } from "../../types/game";
import { FilmstripLogo } from "../../ui-engine/components/FilmstripLogo";
import { HomeOfflineView } from "./HomeOfflineView";
import { HomeOnlineLobbyView } from "./HomeOnlineLobbyView";
import "./home.css";
import "./home.animations.css";

const DEFAULT_STORIES: StoryItem[] = [
  {
    id: "story_1_cosmos",
    title: "DreamWorks",
    subtitle: "Легендарная анимация в мире кино",
    icon: "🏰",
    levelsCount: 10
  }
];

interface HomeBlockProps {
  playerState: PlayerState;
  i18n?: I18nLike;
  stories?: StoryItem[];
  initialMode?: LobbyMode;
  onModeChange?: (mode: LobbyMode) => void;
  onOpenCampaign?: (storyId: string) => void;
  onOpenEmojiLobby?: () => void;
  onOpenAlias?: () => void;
  onOpenTournament?: () => void;
  onOpenLeagues?: () => void;
  onOpenSettings?: () => void;
}

function getText(i18n: I18nLike | undefined, key: string, fallback: string): string {
  if (i18n && typeof i18n.t === "function") {
    const val = i18n.t(key);
    if (val && val !== key) return val;
  }
  return fallback;
}

export function HomeBlock({
  playerState,
  i18n,
  stories = DEFAULT_STORIES,
  initialMode = "offline",
  onModeChange,
  onOpenCampaign,
  onOpenEmojiLobby,
  onOpenAlias,
  onOpenTournament,
  onOpenLeagues,
  onOpenSettings
}: HomeBlockProps) {
  const [mode, setMode] = useState<LobbyMode>(initialMode);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackX = useMotionValue(0);

  const nick = playerState.nickname || "Player_01";
  const tickets = Math.max(
    0,
    Number(playerState.tickets ?? playerState.ticketBalance ?? playerState.onlineTickets ?? 0) || 0
  );
  const points = Math.max(0, Number(playerState.ratingPoints) || 0);
  const leagueName =
    playerState.leagueId && i18n?.t
      ? i18n.t(`leagues.${playerState.leagueId}`)
      : "Зритель";
  const dailyLeft = Math.max(
    0,
    Math.min(
      3,
      Math.floor(
        Number(
          playerState.dailyEmojiLeft ??
            playerState.dailyRiddlesLeft ??
            playerState.dailyTask?.remaining ??
            3
        ) || 3
      )
    )
  );

  const list = stories.length > 0 ? stories : DEFAULT_STORIES;
  const activeStory =
    list.find((s) => s.id === playerState.activeStoryId) || list[0] || DEFAULT_STORIES[0];
  const storyLevels = playerState.campaignProgress?.[activeStory.id]?.levels || {};
  const completedCount = Object.values(storyLevels).filter((lvl) => lvl?.completed).length;
  const levelsCount = Number(activeStory.levelsCount) || 10;

  useEffect(() => {
    const width = viewportRef.current?.clientWidth || 360;
    const targetX = mode === "online" ? -width : 0;
    const controls = animate(trackX, targetX, SPRING_TRANSITION);
    onModeChange?.(mode);
    return () => controls.stop();
  }, [mode, trackX, onModeChange]);

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const width = viewportRef.current?.clientWidth || 360;
    const threshold = Math.min(72, width * 0.22);

    if (mode === "offline" && (info.offset.x < -threshold || info.velocity.x < -380)) {
      setMode("online");
      return;
    }
    if (mode === "online" && (info.offset.x > threshold || info.velocity.x > 380)) {
      setMode("offline");
      return;
    }

    animate(trackX, mode === "online" ? -width : 0, SPRING_TRANSITION);
  };

  const width = viewportRef.current?.clientWidth || 360;

  return (
    <div className="cb-home-stage" id="cb-home-shell">
      <div className="cb-bg-waves" aria-hidden="true" />

      <div className="cb-home-wrap">
        <div className="cb-top-bar" id="cb-home-shared-top">
          <div className="cb-top-brand">
            <span className="cb-top-brand__emoji">
              <FilmstripLogo />
            </span>
            <span className="cb-top-brand__text">CINEMA BATTLE</span>
          </div>
          <button
            type="button"
            className="cb-gear-btn"
            id="cb-home-settings"
            aria-label="Настройки"
            onClick={() => onOpenSettings?.()}
          >
            ⚙
          </button>
        </div>

        <div className="cb-profile-card" id="cb-home-shared-profile">
          <div className="cb-profile-avatar">
            <div className="cb-profile-avatar__inner">
              <span className="cb-profile-avatar__emoji cb-3d-emoji">
                {playerState.avatar || "🎬"}
              </span>
            </div>
          </div>
          <div className="cb-profile-info">
            <div className="cb-profile-name">{nick}</div>
            <div className="cb-profile-sub">
              <span className="cb-profile-stats-line">
                <span className="cb-ticket-balance">🎟 {tickets}</span>
                <span>•</span>
                <button
                  type="button"
                  className="cb-league-link-btn"
                  onClick={() => onOpenLeagues?.()}
                >
                  {leagueName}
                </button>
              </span>
            </div>
          </div>
          <span className="cb-free-badge">{getText(i18n, "freeBadge", "FREE")}</span>
        </div>

        <div className="cb-modes-viewport" ref={viewportRef} id="cb-modes-viewport">
          <motion.div
            className="cb-modes-track"
            id="cb-modes-track"
            style={{ x: trackX }}
            drag="x"
            dragDirectionLock
            dragConstraints={{ left: -width, right: 0 }}
            dragElastic={0.18}
            onDragEnd={handleDragEnd}
          >
            <HomeOfflineView
              activeStory={activeStory}
              completedCount={completedCount}
              levelsCount={levelsCount}
              storyLevels={storyLevels}
              dailyLeft={dailyLeft}
              campaignHeader={getText(i18n, "home.continueTitle", "Кампания")}
              campaignDesc={getText(
                i18n,
                "home.continueSub",
                "Легендарная анимация в мире кино"
              )}
              dailyHeader={getText(i18n, "home.dailyTitle", "Ежедневное задание")}
              dailyCardTitle={getText(
                i18n,
                "home.dailyCardTitle",
                "Угадай фильм по эмодзи"
              )}
              dailySub={getText(
                i18n,
                "home.dailySub",
                "Увлекательные ребусы о кино каждый день"
              )}
              modesHeader={getText(i18n, "home.modesTitle", "Режимы игры")}
              aliasTitle={getText(i18n, "home.aliasTitle", "Элиас")}
              aliasDesc={getText(i18n, "home.aliasDesc", "Объясняй фильмы на скорость")}
              tournamentTitle={getText(i18n, "home.tournamentTitle", "Турнир")}
              tournamentDesc={getText(
                i18n,
                "home.tournamentDesc",
                "Вечеринка на одном экране"
              )}
              onOpenCampaign={onOpenCampaign}
              onOpenEmojiLobby={onOpenEmojiLobby}
              onOpenAlias={onOpenAlias}
              onOpenTournament={onOpenTournament}
            />

            <HomeOnlineLobbyView
              header={getText(i18n, "online.title", "Онлайн-лобби")}
              leagueName={leagueName}
              points={points}
              pointsLabel={getText(i18n, "online.pointsLabel", "Очки")}
            />
          </motion.div>
        </div>
      </div>

      <div className="cb-mode-carousel" id="cb-home-carousel" aria-hidden="true">
        <span
          className={`cb-mode-carousel__bar ${mode === "offline" ? "is-active" : ""}`}
        />
        <span
          className={`cb-mode-carousel__bar ${mode === "online" ? "is-active" : ""}`}
        />
      </div>
    </div>
  );
}