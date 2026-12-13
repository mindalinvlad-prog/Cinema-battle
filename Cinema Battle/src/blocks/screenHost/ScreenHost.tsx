import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import { SPRING_TRANSITION, TACTILE_TAP } from "../../animations/motionPresets";
import type { ScreenRoute } from "../../types/game";

interface ScreenHostProps {
  route: Exclude<ScreenRoute, "home">;
  onBackHome: () => void;
  onMountLegacyBlock?: (route: Exclude<ScreenRoute, "home">, container: HTMLDivElement) => void | (() => void);
}

const ROUTE_TITLES: Record<Exclude<ScreenRoute, "home">, string> = {
  campaign: "Кампания",
  emoji_lobby: "Угадай фильм по эмодзи",
  alias: "Элиас",
  tournament: "Турнир",
  settings: "Настройки"
};

export function ScreenHost({ route, onBackHome, onMountLegacyBlock }: ScreenHostProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = hostRef.current;
    if (!el || !onMountLegacyBlock) return;
    el.innerHTML = "";
    const cleanup = onMountLegacyBlock(route, el);
    return () => {
      if (typeof cleanup === "function") cleanup();
      el.innerHTML = "";
    };
  }, [route, onMountLegacyBlock]);

  return (
    <motion.div
      className="cb-home-stage"
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -24 }}
      transition={SPRING_TRANSITION}
    >
      <div className="cb-bg-waves" aria-hidden="true" />
      <div className="cb-home-wrap">
        <div className="cb-top-bar">
          <motion.button
            type="button"
            className="cb-league-link-btn"
            whileTap={TACTILE_TAP}
            onClick={onBackHome}
          >
            ← На главную
          </motion.button>
          <span className="cb-top-brand__text">{ROUTE_TITLES[route]}</span>
          <span style={{ width: 24 }} aria-hidden="true" />
        </div>

        <div ref={hostRef} id={`cb-screen-${route}`} />
      </div>
    </motion.div>
  );
}