import { motion } from "motion/react";
import { TACTILE_TAP } from "../../animations/motionPresets";
import type { StoryItem } from "../../types/game";

const DAILY_REBUS_PREVIEW = ["🦁", "👑", "🌅"];

interface HomeOfflineViewProps {
  activeStory: StoryItem;
  completedCount: number;
  levelsCount: number;
  storyLevels: Record<number | string, { completed?: boolean }>;
  dailyLeft: number;
  campaignHeader: string;
  campaignDesc: string;
  dailyHeader: string;
  dailyCardTitle: string;
  dailySub: string;
  modesHeader: string;
  aliasTitle: string;
  aliasDesc: string;
  tournamentTitle: string;
  tournamentDesc: string;
  onOpenCampaign?: (storyId: string) => void;
  onOpenEmojiLobby?: () => void;
  onOpenAlias?: () => void;
  onOpenTournament?: () => void;
}

export function HomeOfflineView({
  activeStory,
  completedCount,
  levelsCount,
  storyLevels,
  dailyLeft,
  campaignHeader,
  campaignDesc,
  dailyHeader,
  dailyCardTitle,
  dailySub,
  modesHeader,
  aliasTitle,
  aliasDesc,
  tournamentTitle,
  tournamentDesc,
  onOpenCampaign,
  onOpenEmojiLobby,
  onOpenAlias,
  onOpenTournament
}: HomeOfflineViewProps) {
  const pills = Array.from({ length: 5 }, (_, idx) => {
    const done = Boolean(storyLevels[idx]?.completed);
    const isCurrent = !done && idx === completedCount;
    const cls = done
      ? "cb-mini-pill is-done"
      : isCurrent
        ? "cb-mini-pill is-next"
        : "cb-mini-pill";
    const label = done || isCurrent ? String(idx + 1) : "🔒";
    return (
      <span key={idx} className={cls}>
        {label}
      </span>
    );
  });

  return (
    <div className="cb-modes-page cb-modes-page--offline">
      <section className="cb-section-block" aria-label={campaignHeader}>
        <div className="cb-section-heading">{campaignHeader}</div>
        <motion.div
          className="cb-campaign-card"
          role="button"
          tabIndex={0}
          whileTap={TACTILE_TAP}
          onClick={() => onOpenCampaign?.(activeStory.id)}
        >
          <div className="cb-campaign-card__grid">
            <div className="cb-campaign-card__art">
              <span className="cb-campaign-card__art-icon cb-3d-emoji">
                {activeStory.icon || "🏰"}
              </span>
            </div>
            <div className="cb-campaign-card__body">
              <div className="cb-campaign-card__title cb-card-title-glow">
                {activeStory.title}
              </div>
              <div className="cb-campaign-card__sub">
                {activeStory.subtitle || campaignDesc}
              </div>
              <div className="cb-campaign-card__pills">{pills}</div>
              <div className="cb-campaign-card__stat">
                🏆 {completedCount} / {levelsCount} раундов
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      <section className="cb-section-block" aria-label={dailyHeader}>
        <div className="cb-section-heading">{dailyHeader}</div>
        <motion.div
          className="cb-daily-card"
          role="button"
          tabIndex={0}
          whileTap={TACTILE_TAP}
          onClick={() => onOpenEmojiLobby?.()}
        >
          <div className="cb-daily-card__row">
            <div className="cb-daily-card__rebus" aria-hidden="true">
              {DAILY_REBUS_PREVIEW.map((em) => (
                <span key={em} className="cb-3d-emoji">
                  {em}
                </span>
              ))}
            </div>
            <div className="cb-daily-card__content">
              <div className="cb-daily-card__title cb-card-title-glow">
                {dailyCardTitle}
              </div>
              <div className="cb-daily-card__sub">{dailySub}</div>
              <div className="cb-daily-card__meta">
                <span className="cb-daily-card__counter">Доступно: {dailyLeft}</span>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      <section className="cb-section-block" aria-label={modesHeader}>
        <div className="cb-section-heading">{modesHeader}</div>
        <div className="cb-home-modes-grid">
          <motion.button
            type="button"
            className="cb-home-mode-tile"
            whileTap={TACTILE_TAP}
            onClick={() => onOpenAlias?.()}
          >
            <span className="cb-home-mode-tile__badge cb-3d-emoji" aria-hidden="true">
              🎭⚡
            </span>
            <span className="cb-home-mode-tile__title cb-card-title-glow">
              {aliasTitle}
            </span>
            <span className="cb-home-mode-tile__desc">{aliasDesc}</span>
          </motion.button>

          <motion.button
            type="button"
            className="cb-home-mode-tile"
            whileTap={TACTILE_TAP}
            onClick={() => onOpenTournament?.()}
          >
            <span className="cb-home-mode-tile__badge cb-3d-emoji" aria-hidden="true">
              🏅👑
            </span>
            <span className="cb-home-mode-tile__title cb-card-title-glow">
              {tournamentTitle}
            </span>
            <span className="cb-home-mode-tile__desc">{tournamentDesc}</span>
          </motion.button>
        </div>
      </section>
    </div>
  );
}