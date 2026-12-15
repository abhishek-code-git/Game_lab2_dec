import type { Transition } from "framer-motion";

/**
 * Shared motion tokens for all Wonder World games (A6).
 * Only transform and opacity are animated for steady 60fps performance.
 */
export const MOTION_DURATIONS = {
  tapMs: 120,
  popInMs: 350,
  transitionMs: 450,
  celebrationMs: 1200,
  staggerMs: 60,
} as const;

export const MAX_CONFETTI_PARTICLES = 80;

export const MOTION_TRANSITIONS = {
  tap: { duration: 0.12, ease: "easeOut" } satisfies Transition,
  popIn: { type: "spring", stiffness: 300, damping: 18 } satisfies Transition,
  gentleSpring: { type: "spring", stiffness: 260, damping: 22 } satisfies Transition,
  transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } satisfies Transition,
  celebration: { duration: 1.2, ease: [0.16, 1, 0.3, 1] } satisfies Transition,
} as const;

export function staggerDelay(index: number): number {
  return Math.min(index, 12) * (MOTION_DURATIONS.staggerMs / 1000);
}

/** Light tactile feedback when supported by the device; no-op otherwise. */
export function triggerHaptic(kind: "snap" | "success" | "tap"): void {
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") {
    return;
  }
  try {
    if (kind === "tap") navigator.vibrate(8);
    else if (kind === "snap") navigator.vibrate(14);
    else navigator.vibrate([16, 28, 22]);
  } catch {
    // Ignore devices or browsers that block vibration.
  }
}
