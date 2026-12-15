"use client";

import { useRef, useState } from "react";
import type { ReactElement, ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useDrag } from "@use-gesture/react";
import { findSnapTarget } from "@/lib/stage-layout";
import { MOTION_TRANSITIONS, triggerHaptic } from "@/lib/motion-tokens";
import { playSfx } from "@/lib/sound";

interface DraggableCardProps {
  id: string;
  disabled?: boolean;
  placed?: boolean;
  selected?: boolean;
  hintGlow?: boolean;
  stageScale?: number;
  ariaLabel: string;
  className?: string;
  onSelect?: (id: string) => void;
  onDropTarget: (itemId: string, targetId: string | null) => boolean;
  onHoverTargetChange?: (targetId: string | null) => void;
  children: ReactNode;
}

/**
 * Shared accessible drag-and-tap tile (A4, A6):
 * - Computes live stage scale directly from DOM `[data-testid="game-stage"]` so
 *   pointer movement and dragged card stay 1:1 pixel-synced across every resize/orientation.
 * - Uses @use-gesture/react + pointer capture & ignores multi-touch second finger.
 * - Matches both pointer position and visual card center against targets (>=25% snap radius).
 */
export function DraggableCard({
  id,
  disabled = false,
  placed = false,
  selected = false,
  hintGlow = false,
  stageScale = 1,
  ariaLabel,
  className = "",
  onSelect,
  onDropTarget,
  onHoverTargetChange,
  children,
}: DraggableCardProps): ReactElement {
  const reduce = useReducedMotion();
  const cardRef = useRef<HTMLButtonElement>(null);
  const liveScaleRef = useRef<number>(Math.max(0.18, stageScale));
  const [dragging, setDragging] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0, tilt: 0 });
  const [wobble, setWobble] = useState(false);
  const activePointerId = useRef<number | null>(null);

  function measureStageScale(): number {
    const el = cardRef.current;
    const stageEl = el?.closest<HTMLElement>('[data-testid="game-stage"]');
    if (stageEl) {
      const rect = stageEl.getBoundingClientRect();
      const baseWidth = stageEl.dataset["orientation"] === "portrait" ? 1000 : 1600;
      if (rect.width > 0) {
        return Math.max(0.18, rect.width / baseWidth);
      }
    }
    return Math.max(0.18, stageScale);
  }

  const bind = useDrag(
    ({ active, movement: [mx, my], velocity: [vx], event, first, last, touches }) => {
      if (disabled || placed) return;
      if (touches > 1) return;

      const pe = event as PointerEvent | undefined;
      if (first) {
        liveScaleRef.current = measureStageScale();
        if (pe && typeof pe.pointerId === "number") {
          if (activePointerId.current !== null && activePointerId.current !== pe.pointerId) return;
          activePointerId.current = pe.pointerId;
          try {
            (pe.currentTarget as HTMLElement | null)?.setPointerCapture?.(pe.pointerId);
          } catch {
            // Ignore synthetic environments without pointer capture.
          }
        }
        playSfx("tap");
        triggerHaptic("tap");
      }

      if (
        pe &&
        activePointerId.current !== null &&
        typeof pe.pointerId === "number" &&
        pe.pointerId !== activePointerId.current
      ) {
        return;
      }

      const movedDist = Math.hypot(mx, my);
      const scale = liveScaleRef.current;
      if (active && movedDist > 6) {
        setDragging(true);
        const tilt = reduce ? 0 : Math.max(-6, Math.min(6, vx * 3));
        setOffset({ x: mx / scale, y: my / scale, tilt });
        const clientX = pe && typeof pe.clientX === "number" ? pe.clientX : 0;
        const clientY = pe && typeof pe.clientY === "number" ? pe.clientY : 0;
        onHoverTargetChange?.(findSnapTarget(clientX, clientY, "[data-drop-target]", cardRef.current));
      }

      if (last) {
        activePointerId.current = null;
        onHoverTargetChange?.(null);

        if (movedDist <= 6) {
          setDragging(false);
          setOffset({ x: 0, y: 0, tilt: 0 });
          onSelect?.(id);
          return;
        }

        const clientX = pe && typeof pe.clientX === "number" ? pe.clientX : 0;
        const clientY = pe && typeof pe.clientY === "number" ? pe.clientY : 0;
        const targetId = findSnapTarget(clientX, clientY, "[data-drop-target]", cardRef.current);
        const accepted = onDropTarget(id, targetId);

        setDragging(false);
        setOffset({ x: 0, y: 0, tilt: 0 });
        if (!accepted && !reduce) {
          setWobble(true);
          setTimeout(() => setWobble(false), 450);
        }
      }
    },
    { pointer: { touch: true, capture: true } },
  );

  const gestureProps = bind();

  return (
    <motion.button
      ref={cardRef}
      type="button"
      data-drag-item={id}
      aria-label={ariaLabel}
      disabled={disabled || placed}
      onClick={() => {
        if (!disabled && !placed && !dragging) {
          onSelect?.(id);
        }
      }}
      {...(gestureProps as Record<string, unknown>)}
      animate={
        dragging
          ? {
              x: offset.x,
              y: offset.y,
              rotate: offset.tilt,
              scale: 1.06,
              zIndex: 40,
            }
          : wobble
            ? { x: [0, -10, 10, -6, 6, 0], y: 0, rotate: 0, scale: 1 }
            : { x: 0, y: 0, rotate: 0, scale: placed ? 0.94 : 1 }
      }
      whileTap={disabled || placed || dragging ? {} : { scale: 0.92 }}
      transition={dragging ? { duration: 0, ease: "linear" } : MOTION_TRANSITIONS.popIn}
      style={{
        touchAction: "none",
        position: "relative",
        zIndex: dragging ? 40 : 20,
      }}
      className={`min-h-[76px] min-w-[76px] select-none rounded-3xl border-4 transition-colors ${
        placed
          ? "border-emerald-400 bg-emerald-50/90 opacity-65 shadow-none"
          : dragging
            ? "cursor-grabbing border-amber-400 bg-white shadow-2xl"
            : selected
              ? "border-sky-500 bg-sky-50 shadow-lg ring-4 ring-sky-300/60"
              : hintGlow
                ? "border-amber-400 bg-amber-50 shadow-lg ring-4 ring-amber-300"
                : "cursor-grab border-slate-200 bg-white/95 shadow-md hover:border-sky-300"
      } ${className}`}
    >
      {children}
    </motion.button>
  );
}
