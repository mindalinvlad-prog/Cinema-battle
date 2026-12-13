import { AnimatePresence, motion } from "motion/react";
import { SPRING_TRANSITION, TACTILE_TAP } from "../motionPresets";
import type { MatchmakingCandidate, MatchmakingStatus } from "../../types/online";
import "./MatchmakingOverlay.css";

interface MatchmakingOverlayProps {
  status: MatchmakingStatus;
  candidate?: MatchmakingCandidate | null;
  onCancel: () => void;
}

export function MatchmakingOverlay({
  status,
  candidate,
  onCancel
}: MatchmakingOverlayProps) {
  const isOpen = status === "searching" || status === "found";

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="cb-mm-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="cb-mm-card"
            initial={{ opacity: 0, scale: 0.9, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={SPRING_TRANSITION}
          >
            <div className="cb-mm-radar" aria-hidden="true">
              {status === "searching" && (
                <>
                  <motion.span
                    className="cb-mm-ring"
                    initial={{ scale: 0.65, opacity: 0.85 }}
                    animate={{ scale: 1.45, opacity: 0 }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "easeOut" }}
                  />
                  <motion.span
                    className="cb-mm-ring"
                    initial={{ scale: 0.65, opacity: 0.85 }}
                    animate={{ scale: 1.45, opacity: 0 }}
                    transition={{
                      duration: 1.5,
                      delay: 0.75,
                      repeat: Infinity,
                      ease: "easeOut"
                    }}
                  />
                </>
              )}
              <div className="cb-mm-center cb-3d-emoji">
                {status === "found" ? "🎬" : "📡"}
              </div>
            </div>

            <div className="cb-mm-title">
              {status === "found" ? "Соперник найден" : "Поиск соперника"}
            </div>
            <div className="cb-mm-sub">
              {status === "found"
                ? "Подготовка кинораунда..."
                : "Подбираем игрока близкого уровня"}
            </div>

            {status === "found" && candidate && (
              <div className="cb-mm-opponent">
                {candidate.avatar || "🎭"} {candidate.nickname}
                {candidate.leagueName ? ` • ${candidate.leagueName}` : ""}
              </div>
            )}

            {status === "searching" && (
              <motion.button
                type="button"
                className="cb-mm-cancel"
                whileTap={TACTILE_TAP}
                onClick={onCancel}
              >
                Отменить поиск
              </motion.button>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}