import type { Transition } from "motion/react";

export const SPRING_TRANSITION: Transition = {
  type: "spring",
  stiffness: 340,
  damping: 30,
  mass: 0.9
};

export const TACTILE_TAP = {
  scale: 0.98
};