"use client";

import type { ReactElement } from "react";
import { motion, useReducedMotion } from "framer-motion";

export type WorldKind =
  | "meadow"
  | "night-sky"
  | "toy-room"
  | "library-tree"
  | "studio"
  | "puzzle-meadow"
  | "jungle-ocean"
  | "cosy-home"
  | "stage"
  | "market-street";

const CATEGORY_WORLD_MAP: Record<string, WorldKind> = {
  numbers: "meadow",
  writing: "night-sky",
  sorting: "toy-room",
  language: "library-tree",
  art: "studio",
  puzzles: "puzzle-meadow",
  world: "jungle-ocean",
  feelings: "cosy-home",
  music: "stage",
  community: "market-street",
};

export function resolveWorldKind(category: string, slug = ""): WorldKind {
  if (slug === "little-shopper" || slug === "walk-to-school" || slug === "knock-knock") {
    return "market-street";
  }
  return CATEGORY_WORLD_MAP[category] ?? "meadow";
}

const WORLD_PALETTES: Record<
  WorldKind,
  { skyTop: string; skyBottom: string; farHill: string; nearHill: string; ground: string; accent: string }
> = {
  meadow: {
    skyTop: "#BEE7FF",
    skyBottom: "#EBF9FF",
    farHill: "#93DBA8",
    nearHill: "#65C184",
    ground: "#4EA86D",
    accent: "#FDE047",
  },
  "night-sky": {
    skyTop: "#1E2A5E",
    skyBottom: "#3D4E96",
    farHill: "#2D3B7A",
    nearHill: "#233067",
    ground: "#1A2452",
    accent: "#FDE68A",
  },
  "toy-room": {
    skyTop: "#FFF1DC",
    skyBottom: "#FFF9F0",
    farHill: "#FAD7B8",
    nearHill: "#F5C29B",
    ground: "#E8A87C",
    accent: "#60A5FA",
  },
  "library-tree": {
    skyTop: "#D9F5E3",
    skyBottom: "#F4FBF6",
    farHill: "#A8DFBA",
    nearHill: "#7CC795",
    ground: "#57A673",
    accent: "#FBBF24",
  },
  studio: {
    skyTop: "#FFE4E6",
    skyBottom: "#FFF7F5",
    farHill: "#FECDD3",
    nearHill: "#FDA4AF",
    ground: "#B7E4C7",
    accent: "#F59E0B",
  },
  "puzzle-meadow": {
    skyTop: "#CCFBF1",
    skyBottom: "#F0FDFA",
    farHill: "#99F6E4",
    nearHill: "#5EEAD4",
    ground: "#2DD4BF",
    accent: "#A78BFA",
  },
  "jungle-ocean": {
    skyTop: "#BFEFFF",
    skyBottom: "#E6FAFF",
    farHill: "#7DD3FC",
    nearHill: "#4ADE80",
    ground: "#22C55E",
    accent: "#38BDF8",
  },
  "cosy-home": {
    skyTop: "#FEF3C7",
    skyBottom: "#FFFBEB",
    farHill: "#FDE68A",
    nearHill: "#FCD34D",
    ground: "#F59E0B",
    accent: "#FB7185",
  },
  stage: {
    skyTop: "#EDE9FE",
    skyBottom: "#FAF5FF",
    farHill: "#DDD6FE",
    nearHill: "#C4B5FD",
    ground: "#8B5CF6",
    accent: "#FDE047",
  },
  "market-street": {
    skyTop: "#E0F2FE",
    skyBottom: "#FFF7ED",
    farHill: "#FED7AA",
    nearHill: "#FDBA74",
    ground: "#E2E8F0",
    accent: "#FB7185",
  },
};

export function WorldBackground({
  category,
  slug = "",
  paused = false,
}: {
  category: string;
  slug?: string;
  paused?: boolean;
}): ReactElement {
  const reduce = useReducedMotion();
  const world = resolveWorldKind(category, slug);
  const p = WORLD_PALETTES[world];
  const animateAmbient = !reduce && !paused;

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{ background: `linear-gradient(180deg, ${p.skyTop} 0%, ${p.skyBottom} 68%, ${p.ground} 100%)` }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1600 1000"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
      >
        <defs>
          <linearGradient id={`sky-${world}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={p.skyTop} />
            <stop offset="100%" stopColor={p.skyBottom} />
          </linearGradient>
        </defs>
        <rect width="1600" height="1000" fill={`url(#sky-${world})`} />

        {/* Sun or Moon */}
        {world === "night-sky" ? (
          <g>
            <circle cx="1360" cy="170" r="68" fill="#FEF08A" />
            <circle cx="1390" cy="155" r="56" fill={p.skyTop} />
            {[
              [220, 140],
              [480, 95],
              [780, 165],
              [1060, 110],
              [340, 260],
              [1180, 250],
            ].map(([cx, cy], idx) => (
              <motion.circle
                key={idx}
                cx={cx}
                cy={cy}
                r={idx % 2 === 0 ? 7 : 5}
                fill="#FEF9C3"
                animate={animateAmbient ? { opacity: [0.4, 1, 0.4], scale: [0.9, 1.2, 0.9] } : {}}
                transition={{ duration: 2.8 + idx * 0.4, repeat: Infinity }}
              />
            ))}
          </g>
        ) : (
          <g>
            <circle cx="1380" cy="150" r="76" fill={p.accent} opacity="0.25" />
            <circle cx="1380" cy="150" r="54" fill={p.accent} />
            <motion.g
              animate={animateAmbient ? { x: [0, 38, 0] } : {}}
              transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
            >
              <g fill="#FFFFFF" opacity="0.85">
                <ellipse cx="290" cy="150" rx="75" ry="30" />
                <ellipse cx="245" cy="158" rx="45" ry="24" />
                <ellipse cx="335" cy="158" rx="45" ry="24" />
                <ellipse cx="890" cy="120" rx="68" ry="26" />
                <ellipse cx="850" cy="128" rx="40" ry="20" />
                <ellipse cx="930" cy="128" r="22" rx="40" ry="20" />
              </g>
            </motion.g>
          </g>
        )}

        {/* Far Scenery */}
        <path
          d="M-40 720 Q360 560 780 700 Q1200 560 1640 700 L1640 1000 L-40 1000 Z"
          fill={p.farHill}
          opacity="0.85"
        />

        {/* World-specific mid scenery */}
        {world === "market-street" && (
          <g opacity="0.9">
            <rect x="90" y="540" width="200" height="190" rx="18" fill="#FDE68A" />
            <path d="M75 545 L190 485 L305 545 Z" fill="#FB7185" />
            <rect x="1310" y="550" width="210" height="180" rx="18" fill="#BAE6FD" />
            <path d="M1295 555 L1415 495 L1535 555 Z" fill="#38BDF8" />
          </g>
        )}
        {world === "library-tree" && (
          <g opacity="0.85">
            <rect x="130" y="520" width="46" height="240" rx="18" fill="#B45309" />
            <circle cx="155" cy="480" r="95" fill="#4ADE80" />
            <circle cx="110" cy="515" r="65" fill="#22C55E" />
            <circle cx="205" cy="515" r="65" fill="#22C55E" />
          </g>
        )}
        {world === "stage" && (
          <g opacity="0.35">
            <polygon points="320,0 500,820 140,820" fill="#FEF08A" />
            <polygon points="1280,0 1460,820 1100,820" fill="#FEF08A" />
          </g>
        )}

        {/* Near Scenery & Ground */}
        <path
          d="M-40 810 Q420 715 840 795 Q1240 725 1640 800 L1640 1000 L-40 1000 Z"
          fill={p.nearHill}
        />
        <rect x="0" y="860" width="1600" height="140" fill={p.ground} opacity="0.92" />

        {/* Ambient drifting leaves/fireflies/bubbles */}
        {[210, 560, 1020, 1380].map((x, idx) => (
          <motion.circle
            key={x}
            cx={x}
            cy={340 + idx * 65}
            r={world === "jungle-ocean" ? 11 : 7}
            fill={world === "night-sky" ? "#FDE047" : "#FFFFFF"}
            opacity={0.45}
            animate={
              animateAmbient
                ? {
                    y: [-16, 16, -16],
                    x: [-10, 12, -10],
                    opacity: [0.25, 0.65, 0.25],
                  }
                : {}
            }
            transition={{ duration: 5 + idx * 1.1, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}
      </svg>
    </div>
  );
}
