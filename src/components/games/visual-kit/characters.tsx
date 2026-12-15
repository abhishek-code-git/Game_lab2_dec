"use client";

import type { ReactElement } from "react";
import { motion, useReducedMotion } from "framer-motion";

export type CharacterId = "wonder" | "pip" | "tara" | "momo" | "numbo";
export type CharacterState = "idle" | "talk" | "cheer" | "think" | "wave" | "oops-gentle";

interface WonderCharacterProps {
  character?: CharacterId;
  state?: CharacterState;
  size?: number;
  className?: string;
  label?: string;
}

/**
 * Reusable layered flat-vector SVG characters (A5).
 * Soft rounded shapes, top-left highlight, ground shadow, 3-4 tones, zero thin lines.
 * Supports states: idle (breathing + blink), talk (mouth-flap), cheer, think, wave, oops-gentle.
 */
export function WonderCharacter({
  character = "wonder",
  state = "idle",
  size = 128,
  className = "",
  label,
}: WonderCharacterProps): ReactElement {
  const reduce = useReducedMotion();
  const isTalking = state === "talk";
  const isCheering = state === "cheer";
  const isThinking = state === "think";
  const isWaving = state === "wave";
  const isOops = state === "oops-gentle";

  const bodyAnim = reduce
    ? {}
    : isCheering
      ? { y: [0, -10, 0], rotate: [0, -5, 5, 0], scale: [1, 1.05, 1] }
      : isOops
        ? { rotate: [0, -9, -6], y: [0, 2, 0] }
        : isThinking
          ? { rotate: [0, 4, 2], y: [0, -2, 0] }
          : { y: [0, -3, 0], scaleY: [1, 1.018, 1] };

  const bodyTransition = reduce
    ? { duration: 0 }
    : isCheering
      ? { duration: 0.65, repeat: Infinity, ease: "easeInOut" as const }
      : isOops
        ? { duration: 0.55, ease: "easeOut" as const }
        : { duration: 3.4, repeat: Infinity, ease: "easeInOut" as const };

  const ariaLabel =
    label ??
    (character === "pip"
      ? "Pip the rabbit"
      : character === "tara"
        ? "Tara the turtle"
        : character === "momo" || character === "numbo"
          ? "Numbo the elephant"
          : "Wonder the owl");

  if (character === "pip") {
    return (
      <motion.svg
        viewBox="0 0 160 160"
        width={size}
        height={size}
        role="img"
        aria-label={ariaLabel}
        className={`select-none ${className}`}
        animate={bodyAnim}
        transition={bodyTransition}
      >
        <ellipse cx="80" cy="148" rx="44" ry="8" fill="#1E293B" opacity="0.12" />
        {/* Ears */}
        <ellipse cx="58" cy="40" rx="13" ry="30" transform="rotate(-10 58 40)" fill="#F5E6D3" />
        <ellipse cx="58" cy="42" rx="7" ry="20" transform="rotate(-10 58 42)" fill="#F9B4C4" />
        <ellipse cx="102" cy="40" rx="13" ry="30" transform="rotate(10 102 40)" fill="#F5E6D3" />
        <ellipse cx="102" cy="42" rx="7" ry="20" transform="rotate(10 102 42)" fill="#F9B4C4" />
        {/* Body */}
        <ellipse cx="80" cy="108" rx="42" ry="38" fill="#F5E6D3" />
        <ellipse cx="80" cy="114" rx="26" ry="24" fill="#FFFDF9" />
        {/* Head */}
        <circle cx="80" cy="76" r="34" fill="#FAF0E4" />
        <ellipse cx="66" cy="56" rx="14" ry="7" fill="#FFFFFF" opacity="0.55" />
        {/* Cheeks */}
        <circle cx="56" cy="82" r="6" fill="#F9A8B8" opacity="0.7" />
        <circle cx="104" cy="82" r="6" fill="#F9A8B8" opacity="0.7" />
        {/* Eyes */}
        <motion.g
          animate={reduce ? {} : { scaleY: [1, 1, 0.12, 1, 1] }}
          transition={{ duration: 4.2, repeat: Infinity, times: [0, 0.46, 0.5, 0.54, 1] }}
          style={{ transformOrigin: "80px 72px" }}
        >
          <circle cx="66" cy="72" r="5.5" fill="#1F2937" />
          <circle cx="94" cy="72" r="5.5" fill="#1F2937" />
          <circle cx="64.5" cy="70" r="2" fill="#FFFFFF" />
          <circle cx="92.5" cy="70" r="2" fill="#FFFFFF" />
        </motion.g>
        {/* Nose & animated mouth */}
        <ellipse cx="80" cy="81" rx="5" ry="3.5" fill="#F47292" />
        {isTalking ? (
          <motion.ellipse
            cx="80"
            cy="90"
            rx="7"
            ry="5"
            fill="#9F1239"
            animate={reduce ? {} : { ry: [2, 6, 2] }}
            transition={{ duration: 0.24, repeat: Infinity }}
          />
        ) : (
          <path d="M72 89 Q80 95 88 89" fill="none" stroke="#1F2937" strokeWidth="4" strokeLinecap="round" />
        )}
        {/* Paws */}
        <motion.ellipse
          cx="42"
          cy="108"
          rx="12"
          ry="9"
          fill="#EBD8C3"
          animate={reduce ? {} : isWaving || isCheering ? { y: [-4, -18, -4], rotate: [-12, 18, -12] } : {}}
          transition={{ duration: 0.55, repeat: Infinity }}
        />
        <ellipse cx="118" cy="108" rx="12" ry="9" fill="#EBD8C3" />
      </motion.svg>
    );
  }

  if (character === "tara") {
    return (
      <motion.svg
        viewBox="0 0 160 160"
        width={size}
        height={size}
        role="img"
        aria-label={ariaLabel}
        className={`select-none ${className}`}
        animate={bodyAnim}
        transition={bodyTransition}
      >
        <ellipse cx="80" cy="146" rx="48" ry="9" fill="#1E293B" opacity="0.12" />
        {/* Shell */}
        <path d="M30 112 C30 62, 130 62, 130 112 Z" fill="#34A874" />
        <path d="M44 108 C48 76, 112 76, 116 108 Z" fill="#52C48E" />
        <circle cx="80" cy="86" r="14" fill="#25855A" opacity="0.45" />
        <ellipse cx="64" cy="76" rx="14" ry="6" fill="#A7F3D0" opacity="0.45" />
        <rect x="26" y="108" width="108" height="14" rx="7" fill="#FBBF24" />
        {/* Head */}
        <circle cx="122" cy="88" r="24" fill="#6EE7B7" />
        <circle cx="128" cy="83" r="4.5" fill="#1F2937" />
        <circle cx="126.8" cy="81.5" r="1.6" fill="#FFFFFF" />
        <circle cx="124" cy="95" r="5" fill="#F9A8B8" opacity="0.65" />
        {isTalking ? (
          <motion.ellipse
            cx="134"
            cy="97"
            rx="5"
            ry="4"
            fill="#065F46"
            animate={reduce ? {} : { ry: [1.5, 5, 1.5] }}
            transition={{ duration: 0.25, repeat: Infinity }}
          />
        ) : (
          <path d="M126 97 Q134 102 140 96" fill="none" stroke="#1F2937" strokeWidth="3.5" strokeLinecap="round" />
        )}
        {/* Feet */}
        <rect x="42" y="120" width="22" height="18" rx="9" fill="#6EE7B7" />
        <rect x="94" y="120" width="22" height="18" rx="9" fill="#6EE7B7" />
      </motion.svg>
    );
  }

  if (character === "momo" || character === "numbo") {
    return (
      <motion.svg
        viewBox="0 0 160 160"
        width={size}
        height={size}
        role="img"
        aria-label={ariaLabel}
        className={`select-none ${className}`}
        animate={bodyAnim}
        transition={bodyTransition}
      >
        <ellipse cx="80" cy="148" rx="48" ry="9" fill="#1E293B" opacity="0.12" />
        {/* Ears */}
        <motion.ellipse
          cx="36"
          cy="78"
          rx="24"
          ry="30"
          fill="#7DA7D9"
          animate={reduce ? {} : isCheering ? { rotate: [0, -10, 0] } : {}}
          transition={{ duration: 0.6, repeat: Infinity }}
        />
        <ellipse cx="38" cy="80" rx="15" ry="20" fill="#F9B4C4" />
        <motion.ellipse
          cx="124"
          cy="78"
          rx="24"
          ry="30"
          fill="#7DA7D9"
          animate={reduce ? {} : isCheering ? { rotate: [0, 10, 0] } : {}}
          transition={{ duration: 0.6, repeat: Infinity }}
        />
        <ellipse cx="122" cy="80" rx="15" ry="20" fill="#F9B4C4" />
        {/* Body & Head */}
        <ellipse cx="80" cy="112" rx="40" ry="34" fill="#93B8E6" />
        <circle cx="80" cy="76" r="36" fill="#A5C6EE" />
        <ellipse cx="64" cy="54" rx="16" ry="7" fill="#FFFFFF" opacity="0.45" />
        {/* Eyes */}
        <motion.g
          animate={reduce ? {} : { scaleY: [1, 1, 0.12, 1, 1] }}
          transition={{ duration: 4.5, repeat: Infinity, times: [0, 0.45, 0.5, 0.55, 1] }}
          style={{ transformOrigin: "80px 68px" }}
        >
          <circle cx="64" cy="68" r="5.5" fill="#1E293B" />
          <circle cx="96" cy="68" r="5.5" fill="#1E293B" />
          <circle cx="62.5" cy="66.5" r="2" fill="#FFFFFF" />
          <circle cx="94.5" cy="66.5" r="2" fill="#FFFFFF" />
        </motion.g>
        <circle cx="52" cy="80" r="6" fill="#F9A8B8" opacity="0.7" />
        <circle cx="108" cy="80" r="6" fill="#F9A8B8" opacity="0.7" />
        {/* Trunk */}
        <motion.path
          d="M74 78 Q72 104 92 104 Q102 104 100 94"
          fill="none"
          stroke="#7DA7D9"
          strokeWidth="14"
          strokeLinecap="round"
          animate={reduce ? {} : isTalking || isCheering ? { rotate: [0, -8, 4, 0] } : {}}
          transition={{ duration: 0.5, repeat: Infinity }}
          style={{ transformOrigin: "78px 80px" }}
        />
        {/* Feet */}
        <rect x="48" y="130" width="22" height="16" rx="8" fill="#7DA7D9" />
        <rect x="90" y="130" width="22" height="16" rx="8" fill="#7DA7D9" />
      </motion.svg>
    );
  }

  // Default: Wonder the Owl (soft 3-4 tone flat vector, top-left lighting, ground shadow, animated beak/wings/eyes)
  return (
    <motion.svg
      viewBox="0 0 160 160"
      width={size}
      height={size}
      role="img"
      aria-label={ariaLabel}
      className={`select-none ${className}`}
      animate={bodyAnim}
      transition={bodyTransition}
    >
      {/* Elliptical ground shadow */}
      <ellipse cx="80" cy="149" rx="46" ry="8" fill="#1E293B" opacity="0.14" />

      {/* Left & Right Wings */}
      <motion.path
        d="M32 76 C8 90 14 128 38 122 L48 104 Z"
        fill="#5B529E"
        animate={
          reduce
            ? {}
            : isCheering || isWaving
              ? { rotate: [0, -28, 6, -24, 0] }
              : isThinking
                ? { rotate: [0, -14, -10] }
                : { rotate: [0, -3, 0] }
        }
        transition={{ duration: isCheering || isWaving ? 0.65 : 3.2, repeat: Infinity }}
        style={{ transformOrigin: "40px 84px" }}
      />
      <motion.path
        d="M128 76 C152 90 146 128 122 122 L112 104 Z"
        fill="#5B529E"
        animate={
          reduce
            ? {}
            : isCheering
              ? { rotate: [0, 28, -6, 24, 0] }
              : { rotate: [0, 3, 0] }
        }
        transition={{ duration: isCheering ? 0.65 : 3.2, repeat: Infinity }}
        style={{ transformOrigin: "120px 84px" }}
      />

      {/* Owl Ear Tufts + Body */}
      <path d="M36 56 L24 22 L62 38 Q80 26 98 38 L136 22 L124 58 Z" fill="#6F65B8" />
      <ellipse cx="80" cy="92" rx="52" ry="52" fill="#7C72C9" />
      {/* Top-left highlight */}
      <ellipse cx="58" cy="54" rx="22" ry="10" transform="rotate(-18 58 54)" fill="#A59CE8" opacity="0.45" />
      {/* Warm Belly */}
      <ellipse cx="80" cy="108" rx="35" ry="34" fill="#FFF8EB" />
      <path d="M62 104 Q80 112 98 104" fill="none" stroke="#F3E4C6" strokeWidth="5" strokeLinecap="round" />
      <path d="M66 118 Q80 125 94 118" fill="none" stroke="#F3E4C6" strokeWidth="5" strokeLinecap="round" />

      {/* Eyes */}
      <circle cx="58" cy="72" r="22" fill="#FFFFFF" />
      <circle cx="102" cy="72" r="22" fill="#FFFFFF" />
      <motion.g
        animate={
          reduce
            ? {}
            : isThinking
              ? { y: -3, x: 2 }
              : { scaleY: [1, 1, 0.1, 1, 1] }
        }
        transition={
          isThinking
            ? { duration: 0.4 }
            : { duration: 4.1, repeat: Infinity, times: [0, 0.47, 0.5, 0.53, 1] }
        }
        style={{ transformOrigin: "80px 72px" }}
      >
        <circle cx="59" cy="73" r="10.5" fill="#1E293B" />
        <circle cx="101" cy="73" r="10.5" fill="#1E293B" />
        <circle cx="55.5" cy="69" r="3.5" fill="#FFFFFF" />
        <circle cx="97.5" cy="69" r="3.5" fill="#FFFFFF" />
      </motion.g>

      {/* Rosy cheeks */}
      <circle cx="38" cy="90" r="7" fill="#F9A8B8" opacity="0.75" />
      <circle cx="122" cy="90" r="7" fill="#F9A8B8" opacity="0.75" />

      {/* Beak (flaps while speech is playing!) */}
      <path d="M70 84 L90 84 L80 96 Z" fill="#FBBF24" />
      {isTalking && (
        <motion.path
          d="M73 91 L87 91 L80 103 Z"
          fill="#D97706"
          animate={reduce ? {} : { scaleY: [0.3, 1.15, 0.3] }}
          transition={{ duration: 0.22, repeat: Infinity }}
          style={{ transformOrigin: "80px 91px" }}
        />
      )}

      {/* Feet */}
      <path d="M56 140 L46 148 M56 140 L56 149 M56 140 L65 148" stroke="#F59E0B" strokeWidth="6" strokeLinecap="round" />
      <path d="M104 140 L95 148 M104 140 L104 149 M104 140 L114 148" stroke="#F59E0B" strokeWidth="6" strokeLinecap="round" />
    </motion.svg>
  );
}
