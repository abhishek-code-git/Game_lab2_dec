"use client";

import type { ReactElement } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { PlayItem, VisualAidConfig } from "@/lib/expanded-games";
import type { Language } from "@/lib/i18n";
import { MOTION_TRANSITIONS, staggerDelay } from "@/lib/motion-tokens";
import { ItemPicture } from "@/components/games/game-art";

/**
 * Renders a clearly countable cluster of icons (used by More vs Fewer, Number Match, etc.)
 * so preschool children can subitize and visually compare quantities immediately.
 */
export function VisualClusterBasket({
  count,
  picture,
  itemId,
  label,
}: {
  count: number;
  picture: string;
  itemId: string;
  label: string;
}): ReactElement {
  const reduce = useReducedMotion();
  const clamped = Math.max(1, Math.min(10, count));
  const iconSize = clamped >= 6 ? 42 : clamped >= 4 ? 48 : 58;

  return (
    <div
      className="flex min-h-[122px] w-full max-w-[260px] flex-wrap items-center justify-center gap-2 rounded-3xl border-3 border-amber-200/90 bg-amber-50/75 px-4 py-3 shadow-inner"
      aria-label={`${clamped} ${label}`}
    >
      {Array.from({ length: clamped }, (_, i) => (
        <motion.div
          key={`${itemId}-unit-${i}`}
          initial={reduce ? false : { scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ ...MOTION_TRANSITIONS.popIn, delay: staggerDelay(i) }}
        >
          <ItemPicture picture={picture} id={itemId} size={iconSize} />
        </motion.div>
      ))}
    </div>
  );
}

/**
 * Bespoke Desert Pyramid builder for `pyramid-rush`:
 * Builds real stacked sandstone tiers from capstone (Row 1 = 1 block) down to the wide base,
 * with drifting sunrise sun, gentle conveyor belt, and stone placement thud.
 */
export function PyramidRushScene({
  order,
  placed,
  items,
  language,
  disabled,
  hintLevel,
  onPick,
}: {
  order: readonly string[];
  placed: readonly string[];
  items: readonly PlayItem[];
  language: Language;
  disabled: boolean;
  hintLevel: number;
  onPick: (id: string) => void;
}): ReactElement {
  const reduce = useReducedMotion();
  const tierColors = [
    "from-amber-300 to-amber-500 border-amber-200",
    "from-orange-300 to-amber-500 border-amber-200",
    "from-yellow-400 to-orange-500 border-amber-200",
    "from-amber-500 to-orange-700 border-amber-300",
  ];

  return (
    <div className="relative flex w-full max-w-[1260px] flex-col items-center gap-5 overflow-hidden rounded-[36px] border-4 border-amber-200/80 bg-gradient-to-b from-amber-100/85 via-orange-50/80 to-amber-200/80 p-6 shadow-xl">
      {/* Desert Sunrise Backdrop */}
      <motion.div
        aria-hidden="true"
        animate={reduce ? {} : { y: [0, -6, 0], scale: [1, 1.04, 1] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute top-4 right-10 h-20 w-20 rounded-full bg-gradient-to-br from-yellow-200 to-orange-400 opacity-85 shadow-lg"
      />
      <motion.span
        aria-hidden="true"
        animate={reduce ? {} : { x: [-20, 35, -20] }}
        transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute bottom-32 left-10 text-4xl opacity-60"
      >
        🐪
      </motion.span>

      {/* Stacked Stepped Pyramid Visual */}
      <div
        className="relative z-10 flex flex-col items-center gap-2 pt-2"
        aria-label="Step-by-step pyramid structure"
      >
        {order.map((expectedId, tierIdx) => {
          const blockCount = tierIdx + 1;
          const isFilled = Boolean(placed[tierIdx]);
          const isNext = tierIdx === placed.length;
          const tierGrad = tierColors[tierIdx % tierColors.length] ?? tierColors[0]!;
          return (
            <motion.div
              key={`${expectedId}-${tierIdx}`}
              initial={false}
              animate={
                isFilled && !reduce
                  ? { scale: [1.08, 0.96, 1], y: [-14, 3, 0] }
                  : { scale: 1, y: 0 }
              }
              transition={{ type: "spring", stiffness: 320, damping: 16 }}
              className="flex items-center justify-center gap-2"
            >
              {Array.from({ length: blockCount }, (_, bIdx) => (
                <div
                  key={bIdx}
                  className={`flex h-[68px] w-[112px] items-center justify-center rounded-2xl border-3 transition-all ${
                    isFilled
                      ? `bg-gradient-to-b ${tierGrad} text-amber-950 shadow-md`
                      : isNext
                        ? "border-dashed border-sky-500 bg-white/85 text-sky-700 ring-4 ring-sky-200/70"
                        : "border-dashed border-amber-400/60 bg-white/50 text-amber-700/50"
                  }`}
                >
                  {isFilled ? (
                    <span className="text-[26px] font-bold">
                      {tierIdx === 0 ? "✨" : "🧱"}
                    </span>
                  ) : (
                    <span className="text-[20px] font-bold">
                      {bIdx === 0 ? `R${tierIdx + 1}` : ""}
                    </span>
                  )}
                </div>
              ))}
            </motion.div>
          );
        })}
      </div>

      {/* Friendly Stone Conveyor Belt (no stress, waits for child) */}
      <div className="relative z-10 mt-2 w-full rounded-3xl border-3 border-amber-300 bg-amber-900/10 p-4">
        <div className="mb-2 text-center text-[18px] font-bold text-amber-950">
          {language === "hi" ? "पत्थर की पंक्ति — ऊपर से नीचे चुनें" : "Stone Conveyor — Pick next pyramid layer"}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-4">
          {items.map((item) => {
            const isDone = placed.includes(item.id);
            const isNext = item.id === order[placed.length];
            const hintGlow = hintLevel >= 2 && isNext;
            return (
              <motion.button
                key={item.id}
                type="button"
                data-seq-id={item.id}
                data-seq-next={String(isNext)}
                disabled={disabled || isDone}
                whileHover={disabled || isDone ? {} : { y: -4 }}
                whileTap={disabled || isDone ? {} : { scale: 0.92 }}
                onClick={() => onPick(item.id)}
                className={`flex min-h-[112px] min-w-[175px] flex-col items-center justify-center gap-1.5 rounded-3xl border-4 px-5 py-3 shadow-md ${
                  isDone
                    ? "border-emerald-300 bg-emerald-50 opacity-40"
                    : hintGlow
                      ? "border-amber-400 bg-amber-50 ring-6 ring-amber-300"
                      : "border-white bg-white hover:border-amber-400"
                }`}
              >
                <span className="text-[36px]">{item.picture}</span>
                <span className={`font-bold text-slate-900 ${language === "hi" ? "font-hindi text-[22px]" : "text-[22px]"}`}>
                  {item.label[language]}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/**
 * Animated Train Cars Sequence for `number-train` and `hindi-train`.
 */
export function TrainSequenceScene({
  order,
  placed,
  items,
  language,
  disabled,
  hintLevel,
  onPick,
}: {
  order: readonly string[];
  placed: readonly string[];
  items: readonly PlayItem[];
  language: Language;
  disabled: boolean;
  hintLevel: number;
  onPick: (id: string) => void;
}): ReactElement {
  const reduce = useReducedMotion();

  return (
    <div className="flex w-full max-w-[1300px] flex-col items-center gap-7">
      {/* Moving Engine + Connected Carriages */}
      <div className="relative flex w-full flex-wrap items-center justify-center gap-2 rounded-[36px] border-4 border-sky-200 bg-gradient-to-b from-sky-50 to-emerald-50 p-6 shadow-inner">
        <motion.div
          animate={reduce ? {} : { y: [0, -4, 0] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
          className="flex h-[116px] w-[124px] flex-col items-center justify-center rounded-3xl border-4 border-rose-300 bg-rose-500 text-white shadow-lg"
        >
          <span className="text-[48px]">🚂</span>
          <span className="text-[14px] font-bold">{language === "hi" ? "इंजन" : "Engine"}</span>
        </motion.div>

        {order.map((expectedId, idx) => {
          const filledId = placed[idx];
          const filledItem = filledId ? items.find((x) => x.id === filledId) : undefined;
          const isNext = idx === placed.length;
          return (
            <div key={`${expectedId}-${idx}`} className="flex items-center gap-2">
              <div className="h-2 w-4 rounded-full bg-slate-500" aria-hidden="true" />
              <motion.div
                initial={false}
                animate={filledItem && !reduce ? { scale: [0.85, 1.08, 1] } : { scale: 1 }}
                transition={MOTION_TRANSITIONS.popIn}
                className={`relative flex h-[116px] min-w-[116px] flex-col items-center justify-center rounded-3xl border-4 px-4 ${
                  filledItem
                    ? "border-emerald-400 bg-emerald-100 shadow-md"
                    : isNext
                      ? "border-dashed border-sky-500 bg-white ring-4 ring-sky-200/70"
                      : "border-dashed border-slate-300 bg-white/60"
                }`}
              >
                {filledItem ? (
                  <span className="text-[40px] font-extrabold text-emerald-950">
                    {filledItem.label[language]}
                  </span>
                ) : (
                  <span className="text-[28px] font-bold text-slate-400">{idx + 1}</span>
                )}
                {/* Train wheels */}
                <div className="mt-1 flex gap-6" aria-hidden="true">
                  <span className="h-3.5 w-3.5 rounded-full bg-slate-700" />
                  <span className="h-3.5 w-3.5 rounded-full bg-slate-700" />
                </div>
              </motion.div>
            </div>
          );
        })}
      </div>

      {/* Cars to pick */}
      <div className="flex flex-wrap items-center justify-center gap-5">
        {items.map((item) => {
          const isDone = placed.includes(item.id);
          const isNext = item.id === order[placed.length];
          const hintGlow = hintLevel >= 2 && isNext;
          return (
            <motion.button
              key={item.id}
              type="button"
              data-seq-id={item.id}
              data-seq-next={String(isNext)}
              disabled={disabled || isDone}
              whileTap={disabled || isDone ? {} : { scale: 0.92 }}
              onClick={() => onPick(item.id)}
              className={`flex min-h-[126px] min-w-[146px] flex-col items-center justify-center gap-1 rounded-3xl border-4 px-5 py-3 shadow-md ${
                isDone
                  ? "border-emerald-300 bg-emerald-50 opacity-40"
                  : hintGlow
                    ? "border-amber-400 bg-amber-50 ring-6 ring-amber-300"
                    : "border-white bg-white hover:border-sky-300"
              }`}
            >
              <span className={`font-extrabold text-slate-900 ${language === "hi" ? "font-hindi text-[38px]" : "text-[38px]"}`}>
                {item.label[language]}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Clock Dial Sequence for `one-two-twelve`:
 * Sweeping animated clock hand tracks each tapped number on the clock!
 */
export function ClockSequenceScene({
  order,
  placed,
  items,
  language,
  disabled,
  hintLevel,
  onPick,
}: {
  order: readonly string[];
  placed: readonly string[];
  items: readonly PlayItem[];
  language: Language;
  disabled: boolean;
  hintLevel: number;
  onPick: (id: string) => void;
}): ReactElement {
  const reduce = useReducedMotion();
  const handAngle = placed.length * 30;

  return (
    <div className="flex w-full max-w-[1260px] flex-col items-center gap-6 sm:flex-row sm:justify-center sm:gap-10">
      {/* Live Animated Clock Face */}
      <div className="relative flex h-[300px] w-[300px] shrink-0 items-center justify-center rounded-full border-8 border-indigo-400 bg-white shadow-xl">
        {/* Tapped numbers around dial */}
        {Array.from({ length: 12 }, (_, idx) => {
          const num = idx + 1;
          const rad = ((num * 30 - 90) * Math.PI) / 180;
          const x = 150 + Math.cos(rad) * 108;
          const y = 150 + Math.sin(rad) * 108;
          const lit = items.some((it) => it.label.en === String(num) && placed.includes(it.id));
          return (
            <span
              key={num}
              style={{ left: x - 18, top: y - 18 }}
              className={`absolute flex h-9 w-9 items-center justify-center rounded-full text-[20px] font-extrabold transition ${
                lit ? "bg-emerald-500 text-white shadow" : "text-slate-400"
              }`}
            >
              {num}
            </span>
          );
        })}
        {/* Sweeping Clock Hand */}
        <motion.div
          animate={reduce ? {} : { rotate: handAngle }}
          transition={{ type: "spring", stiffness: 180, damping: 16 }}
          className="absolute bottom-1/2 left-1/2 h-24 w-2.5 -translate-x-1/2 origin-bottom rounded-full bg-rose-500 shadow"
        />
        <div className="z-10 h-6 w-6 rounded-full border-4 border-white bg-indigo-600 shadow" />
      </div>

      {/* Selectable Number Tiles */}
      <div className="flex max-w-[680px] flex-wrap items-center justify-center gap-4">
        {items.map((item) => {
          const isDone = placed.includes(item.id);
          const isNext = item.id === order[placed.length];
          const hintGlow = hintLevel >= 2 && isNext;
          return (
            <motion.button
              key={item.id}
              type="button"
              data-seq-id={item.id}
              data-seq-next={String(isNext)}
              disabled={disabled || isDone}
              whileTap={disabled || isDone ? {} : { scale: 0.92 }}
              onClick={() => onPick(item.id)}
              className={`flex h-[112px] w-[112px] flex-col items-center justify-center rounded-full border-4 shadow-md ${
                isDone
                  ? "border-emerald-400 bg-emerald-100 opacity-45"
                  : hintGlow
                    ? "border-amber-400 bg-amber-50 ring-6 ring-amber-300"
                    : "border-white bg-white hover:border-indigo-300"
              }`}
            >
              <span className="text-[40px] font-extrabold text-indigo-950">{item.label[language]}</span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

export function VisualAidStage({
  aid,
  language,
}: {
  aid?: VisualAidConfig | undefined;
  language: Language;
}): ReactElement | null {
  const reduce = useReducedMotion();
  if (!aid) return null;

  if (aid.kind === "addition") {
    const left = Math.max(1, aid.leftCount ?? 2);
    const right = Math.max(1, aid.rightCount ?? 2);
    const pic = aid.icon ?? "🍎";
    return (
      <div className="flex flex-wrap items-center justify-center gap-4 rounded-[32px] border-4 border-emerald-200 bg-white/95 px-6 py-4 shadow-md">
        <div className="flex flex-wrap items-center gap-1.5 rounded-2xl bg-emerald-50 px-4 py-2">
          {Array.from({ length: left }, (_, i) => (
            <motion.span
              key={`l-${i}`}
              initial={reduce ? false : { scale: 0.5 }}
              animate={{ scale: 1 }}
              transition={{ ...MOTION_TRANSITIONS.popIn, delay: staggerDelay(i) }}
              className="text-[38px]"
            >
              {pic}
            </motion.span>
          ))}
        </div>
        <span className="text-[40px] font-black text-emerald-700">+</span>
        <div className="flex flex-wrap items-center gap-1.5 rounded-2xl bg-sky-50 px-4 py-2">
          {Array.from({ length: right }, (_, i) => (
            <motion.span
              key={`r-${i}`}
              initial={reduce ? false : { scale: 0.5 }}
              animate={{ scale: 1 }}
              transition={{ ...MOTION_TRANSITIONS.popIn, delay: staggerDelay(left + i) }}
              className="text-[38px]"
            >
              {pic}
            </motion.span>
          ))}
        </div>
        <span className="text-[40px] font-black text-slate-700">= ?</span>
      </div>
    );
  }

  if (aid.kind === "number-line" && aid.nums && aid.nums.length > 0) {
    const miss = aid.missingIndex ?? 1;
    return (
      <div className="flex flex-wrap items-center justify-center gap-3 rounded-[32px] border-4 border-sky-200 bg-gradient-to-r from-sky-50 to-emerald-50 px-7 py-4 shadow-md">
        {aid.nums.map((num, idx) => {
          const isMissing = idx === miss;
          return (
            <div key={idx} className="flex items-center gap-3">
              {idx > 0 && <span className="text-[22px] font-bold text-emerald-500">→</span>}
              <motion.div
                animate={isMissing && !reduce ? { y: [0, -6, 0] } : {}}
                transition={{ duration: 1.4, repeat: Infinity }}
                className={`flex h-20 w-20 flex-col items-center justify-center rounded-2xl border-4 text-[34px] font-extrabold shadow ${
                  isMissing
                    ? "border-dashed border-amber-500 bg-amber-50 text-amber-700 ring-4 ring-amber-200"
                    : "border-white bg-white text-slate-800"
                }`}
              >
                {isMissing ? "🐸?" : num}
              </motion.div>
            </div>
          );
        })}
      </div>
    );
  }

  if (aid.kind === "phonics-picture") {
    return (
      <motion.div
        initial={reduce ? false : { scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={MOTION_TRANSITIONS.popIn}
        className="flex items-center gap-5 rounded-[32px] border-4 border-amber-200 bg-white/95 px-8 py-3 shadow-md"
      >
        <span className="text-[64px]" aria-hidden="true">{aid.icon ?? "🍎"}</span>
        <div className="text-left">
          <p className="text-[16px] font-bold uppercase tracking-wider text-amber-700">
            {language === "hi" ? "चित्र पहचानो" : "Say this picture aloud"}
          </p>
          <p className={`font-extrabold text-slate-900 ${language === "hi" ? "font-hindi text-[32px]" : "text-[32px]"}`}>
            {language === "hi" ? aid.hiWord ?? aid.word : aid.word}
          </p>
        </div>
      </motion.div>
    );
  }

  if (aid.kind === "spatial-scene") {
    const rel = aid.spatialRelation ?? "in";
    const obj = aid.icon ?? "🥭";
    return (
      <div className="flex h-[155px] w-[320px] items-center justify-center rounded-[32px] border-4 border-teal-200 bg-gradient-to-b from-sky-100 to-emerald-100 p-4 shadow-md">
        {rel === "in" && (
          <div className="relative flex flex-col items-center">
            <motion.span
              animate={reduce ? {} : { y: [0, -4, 0] }}
              transition={{ duration: 1.6, repeat: Infinity }}
              className="z-10 -mb-5 text-[44px]"
            >
              {obj} {obj}
            </motion.span>
            <span className="text-[76px] leading-none">🧺</span>
          </div>
        )}
        {rel === "up" && (
          <div className="flex h-full w-full flex-col items-center justify-between">
            <motion.span
              animate={reduce ? {} : { x: [-8, 8, -8], y: [0, -6, 0] }}
              transition={{ duration: 2.2, repeat: Infinity }}
              className="text-[52px]"
            >
              {obj} ☁️
            </motion.span>
            <div className="h-3 w-48 rounded-full bg-emerald-500" />
          </div>
        )}
        {rel === "under" && (
          <div className="flex h-full w-full flex-col items-center justify-between">
            <div className="flex w-48 justify-around text-[32px]">🌊 🌊 🌊</div>
            <motion.span
              animate={reduce ? {} : { x: [-12, 12, -12] }}
              transition={{ duration: 2.4, repeat: Infinity }}
              className="text-[48px]"
            >
              {obj}
            </motion.span>
          </div>
        )}
      </div>
    );
  }

  if (aid.kind === "colour-swatch") {
    const bgHex = aid.hex ?? "#EF4444";
    return (
      <motion.div
        initial={reduce ? false : { scale: 0.88, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={MOTION_TRANSITIONS.popIn}
        className="flex items-center gap-5 rounded-[32px] border-4 border-white bg-white/95 px-7 py-3 shadow-md"
      >
        <div
          className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-white text-[28px] font-black text-white shadow-md"
          style={{ backgroundColor: bgHex }}
        >
          {aid.icon ?? "●"}
        </div>
        <div className="text-left">
          <p className="text-[15px] font-bold uppercase tracking-wider text-slate-500">
            {language === "hi" ? "रंग पहचानो" : "Colour Clue"}
          </p>
          <p className={`font-extrabold text-slate-900 ${language === "hi" ? "font-hindi text-[30px]" : "text-[30px]"}`}>
            {language === "hi" ? aid.hiWord ?? aid.word : aid.word}
          </p>
        </div>
      </motion.div>
    );
  }

  if (aid.kind === "ten-frame") {
    const count = Math.max(1, Math.min(10, aid.leftCount ?? 3));
    const pic = aid.icon ?? "🌟";
    return (
      <div className="flex flex-col items-center gap-2 rounded-[28px] border-4 border-sky-200 bg-white/95 px-5 py-3 shadow-md">
        <p className="text-[16px] font-bold text-sky-800">
          {language === "hi" ? "गिनती खाँचा (1–10)" : "Count the dots"}
        </p>
        <div className="grid grid-cols-5 gap-2">
          {Array.from({ length: count <= 5 ? 5 : 10 }, (_, idx) => (
            <div
              key={idx}
              className={`flex h-11 w-11 items-center justify-center rounded-xl border-2 text-[24px] ${
                idx < count
                  ? "border-sky-400 bg-sky-100 shadow-2xs"
                  : "border-slate-200 bg-slate-50"
              }`}
            >
              {idx < count ? pic : ""}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return null;
}

/**
 * Animated Scene Header Props tailored to specific games so each game looks alive & unique!
 */
export function BespokeSceneBanner({
  slug,
  language,
  storyText,
  progressCount = 0,
  targetCount = 0,
}: {
  slug: string;
  language: Language;
  storyText?: string | undefined;
  progressCount?: number;
  targetCount?: number;
}): ReactElement | null {
  const reduce = useReducedMotion();

  if (slug === "solar-system-explorer") {
    return (
      <div className="flex items-center gap-6 rounded-full border-4 border-indigo-400/60 bg-slate-900/90 px-8 py-3 text-white shadow-lg">
        <motion.span
          animate={reduce ? {} : { rotate: 360 }}
          transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
          className="text-[42px]"
        >
          ☀️
        </motion.span>
        <span className="text-[24px] font-bold">
          {language === "hi" ? "सौरमंडल: ग्रह सूर्य के चारों ओर घूमते हैं!" : "Solar System: Planets orbit around the Sun!"}
        </span>
        <motion.span
          animate={reduce ? {} : { y: [0, -6, 0] }}
          transition={{ duration: 2.2, repeat: Infinity }}
          className="text-[40px]"
        >
          🪐
        </motion.span>
      </div>
    );
  }

  if (slug === "five-senses") {
    return (
      <div className="flex items-center gap-4 rounded-full border-3 border-emerald-200 bg-white/95 px-6 py-2.5 text-[28px] shadow">
        <span>👁️</span><span>👂</span><span>👃</span><span>👅</span><span>🖐️</span>
        <span className="text-[20px] font-bold text-emerald-900">
          {language === "hi" ? "मेरी 5 इंद्रियाँ" : "Five Senses"}
        </span>
      </div>
    );
  }

  if (slug === "knock-knock") {
    return (
      <motion.div
        animate={reduce ? {} : { rotate: [0, -2, 2, -2, 0] }}
        transition={{ duration: 0.8, repeat: Infinity, repeatDelay: 2.2 }}
        className="flex items-center gap-4 rounded-[32px] border-4 border-amber-300 bg-gradient-to-r from-amber-100 to-orange-100 px-8 py-4 shadow-md"
      >
        <span className="text-[52px]" aria-hidden="true">🚪</span>
        <span className="text-[28px] font-bold text-amber-950">
          {language === "hi" ? "ठक ठक! दरवाज़ा खटखटाओ…" : "Knock, knock! Listen to the helper's clue…"}
        </span>
      </motion.div>
    );
  }

  if (slug === "numbo-jumbo") {
    return (
      <div className="flex items-center gap-5 rounded-full border-4 border-sky-200 bg-white/95 px-8 py-3 shadow-md">
        <motion.span
          animate={reduce ? {} : { rotate: [-5, 5, -5] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          className="text-[52px]"
          aria-hidden="true"
        >
          🐘
        </motion.span>
        <span className="text-[28px] font-extrabold text-sky-950">
          🥜 {progressCount} / {Math.max(1, targetCount)}
        </span>
      </div>
    );
  }

  if (slug === "festival-friends") {
    return (
      <div className="flex items-center gap-5 rounded-full border-4 border-amber-200 bg-gradient-to-r from-rose-50 via-amber-50 to-emerald-50 px-8 py-3 shadow-md">
        <motion.span
          animate={reduce ? {} : { scale: [1, 1.15, 1] }}
          transition={{ duration: 1.8, repeat: Infinity }}
          className="text-[38px]"
          aria-hidden="true"
        >
          🪔
        </motion.span>
        <span className="text-[26px] font-bold text-amber-950">
          {language === "hi" ? "त्योहारों के प्यारे मित्र" : "Joyful Festival Friends"}
        </span>
        <motion.span
          animate={reduce ? {} : { rotate: [0, 12, -12, 0] }}
          transition={{ duration: 2.2, repeat: Infinity }}
          className="text-[38px]"
          aria-hidden="true"
        >
          🎊
        </motion.span>
      </div>
    );
  }

  if (slug === "body-rhyme" && storyText) {
    return (
      <motion.div
        animate={reduce ? {} : { y: [0, -4, 0] }}
        transition={{ duration: 1.1, repeat: Infinity }}
        className="flex items-center gap-4 rounded-full border-4 border-rose-200 bg-white/95 px-8 py-3 shadow-md"
      >
        <span className="text-[40px]" aria-hidden="true">🎶</span>
        <span className="text-[30px] font-bold text-rose-950">{storyText}</span>
      </motion.div>
    );
  }

  if (storyText) {
    return (
      <div className="rounded-3xl bg-white/92 px-8 py-4 text-[32px] font-bold text-slate-900 shadow">
        {storyText}
      </div>
    );
  }

  return null;
}
