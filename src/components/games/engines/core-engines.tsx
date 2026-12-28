"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactElement } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Check, Volume2 } from "lucide-react";
import type { ExpandedTask, PlayItem } from "@/lib/expanded-games";
import type { GameAction, GameState } from "@/lib/game-state-machine";
import type { Language } from "@/lib/i18n";
import { MOTION_TRANSITIONS, staggerDelay, triggerHaptic } from "@/lib/motion-tokens";
import { playAudioManifestKey, playNote, playSfx, resolveManifestKeyForId, speakDualLanguageName, speakPrompt } from "@/lib/sound";
import { getLearningAsset } from "@/lib/asset-manifest";
import type { StageDimensions } from "@/lib/stage-layout";
import { DraggableCard } from "@/components/games/drag-item";
import { GameArt, ItemPicture } from "@/components/games/game-art";
import { TraceEngine } from "@/components/games/trace-engine";
import {
  BespokeSceneBanner,
  ClockSequenceScene,
  PyramidRushScene,
  TrainSequenceScene,
  VisualAidStage,
  VisualClusterBasket,
} from "./bespoke-scenes";
import { ShapeSorterScene } from "./shape-sorter-scene";

export interface EngineProps {
  task: ExpandedTask;
  slug: string;
  language: Language;
  disabled: boolean;
  paused: boolean;
  hintLevel: number;
  stage: StageDimensions;
  scale: number;
  gameState: GameState;
  dispatch: (action: GameAction) => void;
  onSuccess: (metrics?: Record<string, string | number>) => void;
  onRetry: () => void;
}

const ANIMAL_CARD_PALETTES = [
  {
    card: "border-[#A855F7] bg-gradient-to-b from-[#F3E8FF] via-[#FAF5FF] to-[#EDE9FE] hover:border-[#9333EA] shadow-[0_8px_0_rgba(147,51,234,0.28)]",
    pill: "bg-[#9333EA] text-white shadow-[0_3px_0_rgba(107,33,168,0.35)]",
    halo: "bg-white/65",
  },
  {
    card: "border-[#F97316] bg-gradient-to-b from-[#FFEDD5] via-[#FFF7ED] to-[#FED7AA] hover:border-[#EA580C] shadow-[0_8px_0_rgba(234,88,12,0.28)]",
    pill: "bg-[#EA580C] text-white shadow-[0_3px_0_rgba(154,52,18,0.35)]",
    halo: "bg-white/65",
  },
  {
    card: "border-[#0EA5E9] bg-gradient-to-b from-[#E0F2FE] via-[#F0F9FF] to-[#BAE6FD] hover:border-[#0284C7] shadow-[0_8px_0_rgba(2,132,199,0.28)]",
    pill: "bg-[#0284C7] text-white shadow-[0_3px_0_rgba(7,89,133,0.35)]",
    halo: "bg-white/65",
  },
  {
    card: "border-[#10B981] bg-gradient-to-b from-[#D1FAE5] via-[#ECFDF5] to-[#A7F3D0] hover:border-[#059669] shadow-[0_8px_0_rgba(5,150,105,0.28)]",
    pill: "bg-[#059669] text-white shadow-[0_3px_0_rgba(6,95,70,0.35)]",
    halo: "bg-white/65",
  },
  {
    card: "border-[#84CC16] bg-gradient-to-b from-[#ECFCCB] via-[#F7FEE7] to-[#D9F99D] hover:border-[#65A30D] shadow-[0_8px_0_rgba(101,163,13,0.28)]",
    pill: "bg-[#65A30D] text-white shadow-[0_3px_0_rgba(63,98,18,0.35)]",
    halo: "bg-white/65",
  },
  {
    card: "border-[#6366F1] bg-gradient-to-b from-[#E0E7FF] via-[#EEF2FF] to-[#C7D2FE] hover:border-[#4F46E5] shadow-[0_8px_0_rgba(79,70,229,0.28)]",
    pill: "bg-[#4F46E5] text-white shadow-[0_3px_0_rgba(55,48,163,0.35)]",
    halo: "bg-white/65",
  },
] as const;

const ANIMAL_SOUND_BADGES: Record<string, { en: string; hi: string }> = {
  cat: { en: "Meow!", hi: "म्याऊँ!" },
  lion: { en: "Roar!", hi: "दहाड़!" },
  duck: { en: "Quack! Quack!", hi: "क्वैक! क्वैक!" },
  sheep: { en: "Baa!", hi: "बैं-बैं!" },
  frog: { en: "Ribbit!", hi: "टर्र-टर्र!" },
  elephant: { en: "Trumpet!", hi: "पाऊँ!" },
  cow: { en: "Moo!", hi: "माँ!" },
  dog: { en: "Woof!", hi: "भौं-भौं!" },
  bird: { en: "Chirp!", hi: "चीं-चीं!" },
  bee: { en: "Buzz!", hi: "भिन-भिन!" },
  owl: { en: "Hoo hoo!", hi: "हू-हू!" },
  horse: { en: "Neigh!", hi: "हिनहिना!" },
  crow: { en: "Caw!", hi: "काँव-काँव!" },
  parrot: { en: "Squawk!", hi: "टैं-टैं!" },
  rooster: { en: "Cock-a-doodle!", hi: "कुकड़ूँ-कूँ!" },
  goat: { en: "Meh!", hi: "मैं-मैं!" },
  peacock: { en: "May-aw!", hi: "पिहू-पिहू!" },
  mouse: { en: "Squeak!", hi: "चूँ-चूँ!" },
};

export function TapSelectEngine({
  task,
  slug,
  language,
  disabled,
  hintLevel,
  stage,
  onSuccess,
  onRetry,
}: EngineProps): ReactElement {
  const reduce = useReducedMotion();
  const [wobbleId, setWobbleId] = useState<string | null>(null);
  const isBubbles = task.template === "pop-bubbles";
  const isSpot = task.template === "odd-one-out";
  const isAnimalCardGame =
    slug === "animal-sounds" ||
    task.data.items.some((item) => {
      const cid = item.id.toLowerCase().replace(/-\d+$/, "");
      return cid in ANIMAL_SOUND_BADGES;
    });
  const isPortrait = stage.orientation === "portrait";
  const items = task.data.items;
  const cols = isPortrait ? (items.length <= 2 ? 1 : 2) : Math.min(4, items.length);

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <BespokeSceneBanner
        slug={slug}
        language={language}
        storyText={task.data.visualAid ? undefined : task.data.story?.[language]}
      />
      <VisualAidStage aid={task.data.visualAid} language={language} />
      <div
        className={`grid w-full max-w-[1260px] gap-6 ${
          isSpot
            ? "rounded-[36px] bg-emerald-100/70 p-6"
            : isAnimalCardGame
              ? "rounded-[40px] border-4 border-white bg-[linear-gradient(135deg,#FCD34D_0%,#86EFAC_48%,#38BDF8_100%)] p-5 shadow-[0_14px_30px_rgba(16,185,129,0.22)] sm:p-7"
              : ""
        }`}
        style={{ gridTemplateColumns: `repeat(${Math.max(1, cols)}, minmax(0, 1fr))` }}
      >
        {items.map((item, idx) => {
          const hintGlow = hintLevel >= 2 && item.correct === true;
          const isWobbling = wobbleId === item.id;
          const cleanId = item.id.toLowerCase().replace(/-\d+$/, "");
          const asset = getLearningAsset(cleanId);
          const palette = ANIMAL_CARD_PALETTES[idx % ANIMAL_CARD_PALETTES.length] ?? ANIMAL_CARD_PALETTES[0];
          const soundBadge = ANIMAL_SOUND_BADGES[cleanId];
          return (
            <motion.button
              key={item.id}
              type="button"
              data-choice-id={item.id}
              data-correct={String(Boolean(item.correct))}
              disabled={disabled}
              aria-label={`Choose ${item.label[language]}`}
              initial={reduce ? false : { opacity: 0, scale: 0.84 }}
              animate={
                isWobbling && !reduce
                  ? { opacity: 1, scale: 1, x: [0, -10, 10, -6, 6, 0] }
                  : isBubbles && !reduce
                    ? { opacity: 1, scale: 1, y: [0, -10, 0] }
                    : { opacity: 1, scale: 1, y: 0 }
              }
              whileHover={disabled || reduce ? {} : { y: -4, scale: 1.02 }}
              whileTap={disabled ? {} : { scale: 0.92 }}
              transition={
                isBubbles && !reduce
                  ? { duration: 3.6 + idx * 0.4, repeat: Infinity, ease: "easeInOut" }
                  : { ...MOTION_TRANSITIONS.popIn, delay: staggerDelay(idx) }
              }
              onClick={() => {
                if (disabled) return;
                if (item.correct) {
                  playSfx(isBubbles ? "pop" : "snap");
                  triggerHaptic("success");
                  onSuccess();
                } else {
                  setWobbleId(item.id);
                  setTimeout(() => setWobbleId(null), 450);
                  onRetry();
                }
              }}
              className={`relative flex min-h-[205px] flex-col items-center justify-center gap-2.5 p-5 transition-all ${
                isBubbles
                  ? "mx-auto aspect-square w-[220px] rounded-full border-4 border-sky-300 bg-white/90 shadow-xl"
                  : `rounded-[32px] border-[5px] ${palette.card}`
              } ${hintGlow ? "ring-6 ring-amber-400" : ""}`}
            >
              {asset?.visualBadge && (
                <span
                  aria-hidden="true"
                  className="absolute left-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[18px] font-bold text-slate-700 shadow-xs"
                >
                  {asset.visualBadge}
                </span>
              )}
              <span
                role="button"
                tabIndex={-1}
                aria-label={`Hear ${item.label.en} / ${item.label.hi}`}
                onClick={(e) => {
                  e.stopPropagation();
                  if (disabled) return;
                  const manifestKey = resolveManifestKeyForId(cleanId);
                  if (manifestKey && (manifestKey.startsWith("animal-") || manifestKey.startsWith("bird-"))) {
                    playAudioManifestKey(manifestKey, language, { speakAlso: true });
                  } else {
                    speakDualLanguageName(item.label.en, item.label.hi, language);
                  }
                }}
                className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-slate-700 shadow-sm hover:scale-105 hover:bg-amber-100"
              >
                <Volume2 className="h-4 w-4" />
              </span>
              {item.visualCount ? (
                <VisualClusterBasket
                  count={item.visualCount}
                  picture={item.visualIcon ?? item.picture}
                  itemId={item.id}
                  label={item.label[language]}
                />
              ) : (
                <span
                  className={`flex items-center justify-center rounded-full p-2 ${
                    isAnimalCardGame ? `${palette.halo} h-[152px] w-[152px] shadow-inner` : ""
                  }`}
                >
                  <ItemPicture
                    picture={
                      task.config.category === "language" &&
                      language === "hi" &&
                      item.picture.length < 3
                        ? item.label.hi
                        : item.picture
                    }
                    id={item.id}
                    label={asset ? (language === "hi" ? asset.altHi : asset.altEn) : item.label[language]}
                    size={isAnimalCardGame ? 136 : 96}
                  />
                </span>
              )}
              <span
                className={`font-bold text-slate-900 ${
                  language === "hi" ? "font-hindi text-[28px]" : "ww-display text-[28px]"
                }`}
              >
                {item.label[language]}
              </span>
              {soundBadge && (
                <span
                  className={`rounded-full px-4 py-1 text-base font-extrabold tracking-wide shadow-xs ${palette.pill} ${
                    language === "hi" ? "font-hindi" : ""
                  }`}
                >
                  {soundBadge[language]}
                </span>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

export function DragMatchSortEngine({
  task,
  slug,
  language,
  disabled,
  hintLevel,
  stage,
  scale,
  onSuccess,
  onRetry,
}: EngineProps): ReactElement {
  const [selected, setSelected] = useState<string | null>(null);
  const [doneIds, setDoneIds] = useState<string[]>([]);
  const [hoverTarget, setHoverTarget] = useState<string | null>(null);
  const isPortrait = stage.orientation === "portrait";
  const isShadow = slug === "shadow" || slug === "match-shadow";
  const targets = task.data.targets ?? [];
  const wanted = task.data.targetCount ?? task.data.items.filter((i) => i.target !== "unused").length;

  useEffect(() => {
    setSelected(null);
    setDoneIds([]);
    setHoverTarget(null);
  }, [task.id]);

  function attemptPlace(itemId: string, targetId: string | null): boolean {
    if (disabled || !targetId) return false;
    const item = task.data.items.find((x) => x.id === itemId);
    if (!item || doneIds.includes(itemId)) return false;

    if (item.target !== targetId) {
      setSelected(null);
      onRetry();
      return false;
    }

    const next = [...doneIds, itemId];
    setDoneIds(next);
    setSelected(null);
    playSfx("snap");
    triggerHaptic("snap");

    if (slug === "fill-the-basket" || slug === "numbo-jumbo") {
      speakPrompt(String(next.length), language);
    }

    if (next.length >= wanted) {
      onSuccess({ placed: next.length });
    }
    return true;
  }

  const isShapeSorterGame =
    slug === "sort-shapes-2d" || slug === "match-2d-shapes" || slug === "explore-3d-shapes";

  if (isShapeSorterGame) {
    return (
      <ShapeSorterScene
        task={task}
        language={language}
        disabled={disabled}
        hintLevel={hintLevel}
        scale={scale}
        doneIds={doneIds}
        selected={selected}
        hoverTarget={hoverTarget}
        onSelect={setSelected}
        onHoverTargetChange={setHoverTarget}
        onAttemptPlace={attemptPlace}
      />
    );
  }

  return (
    <div
      className={`flex w-full max-w-[1360px] items-center justify-center gap-6 ${
        isPortrait ? "flex-col" : "flex-col"
      }`}
    >
      <BespokeSceneBanner
        slug={slug}
        language={language}
        progressCount={doneIds.length}
        targetCount={wanted}
      />
      {/* Draggable items */}
      <div className="flex flex-wrap items-center justify-center gap-5">
        {task.data.items.map((item, idx) => {
          const isPlaced = doneIds.includes(item.id);
          const hintGlow =
            hintLevel >= 2 &&
            !isPlaced &&
            item.target === targets[0]?.id;
          const palette = ANIMAL_CARD_PALETTES[idx % ANIMAL_CARD_PALETTES.length] ?? ANIMAL_CARD_PALETTES[0];
          return (
            <DraggableCard
              key={item.id}
              id={item.id}
              disabled={disabled}
              placed={isPlaced}
              selected={selected === item.id}
              hintGlow={hintGlow}
              stageScale={scale}
              ariaLabel={`Drag ${item.label[language]}`}
              onSelect={(id) => {
                setSelected((prev) => (prev === id ? null : id));
                const spokenLang = slug === "hindi-swar-vyanjan" ? "hi" : language;
                speakPrompt(item.label[spokenLang], spokenLang);
              }}
              onDropTarget={attemptPlace}
              onHoverTargetChange={setHoverTarget}
              className={`flex min-w-[180px] flex-col items-center gap-2 rounded-[30px] border-[4px] px-5 py-4 transition-all ${palette.card}`}
            >
              <span className="flex h-[96px] w-[96px] items-center justify-center rounded-full bg-white/75 shadow-inner">
                <ItemPicture
                  picture={item.picture}
                  id={item.id}
                  label={item.label[language]}
                  size={
                    slug === "big-small"
                      ? item.target === "big"
                        ? 106
                        : 52
                      : 84
                  }
                />
              </span>
              <span
                className={`font-bold text-slate-900 ${
                  language === "hi" ? "font-hindi text-[28px]" : "ww-display text-[26px]"
                }`}
              >
                {isPlaced ? `✓ ${item.label[language]}` : item.label[language]}
              </span>
              <span className="sr-only">{idx}</span>
            </DraggableCard>
          );
        })}
      </div>

      {/* Drop targets with >=20% snap radius & valid glow */}
      <div className="flex flex-wrap items-center justify-center gap-6">
        {targets.map((target) => {
          const countInTarget = doneIds.filter(
            (id) => task.data.items.find((x) => x.id === id)?.target === target.id,
          ).length;
          const isHovered = hoverTarget === target.id;
          const validSelected =
            selected !== null &&
            task.data.items.find((x) => x.id === selected)?.target === target.id;
          const isNightTarget = slug === "day-night" && target.id === "night";
          const isWaterTank =
            (slug === "sink-or-float" && (target.id === "float" || target.id === "sink")) ||
            (slug === "where-do-i-live" && target.id === "ocean");
          const isDayTarget = slug === "day-night" && target.id === "day";
          const hasPlacedShadow = isShadow && countInTarget > 0;
          return (
            <motion.button
              key={target.id}
              type="button"
              data-drop-target={target.id}
              disabled={disabled}
              aria-label={`Drop in ${target.label[language]}`}
              whileTap={disabled ? {} : { scale: 0.94 }}
              onClick={() => {
                if (selected) attemptPlace(selected, target.id);
              }}
              className={`flex min-h-[160px] min-w-[220px] flex-col items-center justify-center gap-2 border-4 border-dashed px-7 py-5 transition-all ${
                slug === "on-my-plate" && target.id === "plate"
                  ? "min-h-[200px] min-w-[260px] rounded-full border-amber-400 bg-amber-50/95"
                  : isNightTarget
                    ? "rounded-[36px] border-indigo-400 bg-gradient-to-b from-indigo-900 to-slate-900 text-white"
                    : isDayTarget
                      ? "rounded-[36px] border-amber-400 bg-gradient-to-b from-sky-200 to-amber-100"
                      : isWaterTank
                        ? "rounded-[36px] border-cyan-500 bg-gradient-to-b from-sky-100 to-cyan-200/80"
                        : "rounded-[36px]"
              } ${
                isHovered || validSelected
                  ? "scale-105 border-emerald-500 bg-emerald-50 shadow-xl ring-6 ring-emerald-300/60"
                  : isNightTarget
                    ? "shadow-md"
                    : "border-emerald-400/80 bg-white/92 shadow-md"
              }`}
            >
              {target.visualCount ? (
                <VisualClusterBasket
                  count={target.visualCount}
                  picture={target.visualIcon ?? target.picture}
                  itemId={target.id}
                  label={target.label[language]}
                />
              ) : (
                <ItemPicture
                  picture={target.picture || "🧺"}
                  id={target.id}
                  label={target.label[language]}
                  size={88}
                  silhouette={isShadow && !hasPlacedShadow}
                />
              )}
              <span
                className={`font-bold ${isNightTarget ? "text-white" : "text-slate-800"} ${
                  language === "hi" ? "font-hindi text-[28px]" : "text-[28px]"
                }`}
              >
                {target.label[language]}
              </span>
              {countInTarget > 0 && (
                <span className="rounded-full bg-emerald-500 px-4 py-1 text-[22px] font-bold text-white">
                  {countInTarget}
                </span>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Visual colour mixing swirl result */}
      {slug === "colour-mixing" && doneIds.length >= 2 && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={MOTION_TRANSITIONS.popIn}
          className="flex items-center gap-4 rounded-full bg-amber-500 px-8 py-3 text-[28px] font-bold text-white shadow-lg"
        >
          <span>🎨</span>
          <span>
            {targets[0]?.label[language] ?? (language === "hi" ? "नया रंग बन गया!" : "New colour mixed!")}
          </span>
        </motion.div>
      )}
    </div>
  );
}

export function CountTapEngine({
  task,
  language,
  disabled,
  hintLevel,
  onSuccess,
}: EngineProps): ReactElement {
  const reduce = useReducedMotion();
  const [countedIds, setCountedIds] = useState<string[]>([]);
  const targetCount = task.data.targetCount ?? task.data.items.length;

  useEffect(() => {
    setCountedIds([]);
  }, [task.id]);

  function handleTap(item: PlayItem) {
    if (disabled || countedIds.includes(item.id) || countedIds.length >= targetCount) return;
    const next = [...countedIds, item.id];
    setCountedIds(next);
    playSfx("pop");
    triggerHaptic("tap");
    speakPrompt(String(next.length), language);
    if (next.length >= targetCount) {
      setTimeout(() => {
        onSuccess({ counted: next.length, target: targetCount });
      }, 420);
    }
  }

  return (
    <div className="flex w-full max-w-[1200px] flex-col items-center gap-6">
      <motion.div
        key={countedIds.length}
        initial={reduce ? false : { scale: 0.85 }}
        animate={{ scale: 1 }}
        transition={MOTION_TRANSITIONS.popIn}
        aria-live="polite"
        className="flex h-[110px] min-w-[160px] items-center justify-center rounded-full border-4 border-white bg-amber-300 px-10 text-[58px] font-bold text-slate-900 shadow-lg"
      >
        {countedIds.length}
      </motion.div>

      <div className="flex flex-wrap items-center justify-center gap-6">
        {task.data.items.slice(0, targetCount).map((item, idx) => {
          const countedIndex = countedIds.indexOf(item.id);
          const isCounted = countedIndex >= 0;
          const hintGlow = hintLevel >= 2 && !isCounted && countedIds.length === idx;
          return (
            <motion.button
              key={item.id}
              type="button"
              data-count-item={item.id}
              disabled={disabled || isCounted}
              aria-label={`Count ${idx + 1}`}
              initial={reduce ? false : { opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: isCounted ? 1.04 : 1 }}
              whileTap={disabled || isCounted ? {} : { scale: 0.9 }}
              transition={{ ...MOTION_TRANSITIONS.popIn, delay: staggerDelay(idx) }}
              onClick={() => handleTap(item)}
              className={`relative flex h-[160px] w-[160px] flex-col items-center justify-center rounded-[32px] border-4 shadow-lg ${
                isCounted
                  ? "border-emerald-500 bg-emerald-50"
                  : hintGlow
                    ? "border-amber-400 bg-white ring-6 ring-amber-300"
                    : "border-white bg-white/95 hover:border-sky-300"
              }`}
            >
              <ItemPicture picture={item.picture} id={item.id} size={86} />
              {isCounted && (
                <span className="absolute -top-3 -right-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500 text-[26px] font-bold text-white shadow">
                  {countedIndex + 1}
                </span>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

export function SequenceOrderEngine({
  task,
  slug,
  language,
  disabled,
  hintLevel,
  onSuccess,
  onRetry,
}: EngineProps): ReactElement {
  const [placed, setPlaced] = useState<string[]>([]);
  const order = task.data.order ?? task.data.items.map((i) => i.id);

  useEffect(() => {
    setPlaced([]);
  }, [task.id]);

  function handlePick(id: string) {
    if (disabled || placed.includes(id)) return;
    const expectedId = order[placed.length];
    if (id !== expectedId) {
      onRetry();
      return;
    }
    const next = [...placed, id];
    setPlaced(next);
    playSfx("snap");
    triggerHaptic("snap");
    const picked = task.data.items.find((i) => i.id === id);
    if (picked) {
      const seqLang = slug === "hindi-train" ? "hi" : language;
      speakPrompt(picked.label[seqLang], seqLang);
    }
    if (next.length >= order.length) {
      onSuccess({ sequence_length: next.length });
    }
  }

  if (slug === "pyramid-rush") {
    return (
      <PyramidRushScene
        order={order}
        placed={placed}
        items={task.data.items}
        language={language}
        disabled={disabled}
        hintLevel={hintLevel}
        onPick={handlePick}
      />
    );
  }

  if (slug === "number-train" || slug === "hindi-train") {
    return (
      <TrainSequenceScene
        order={order}
        placed={placed}
        items={task.data.items}
        language={language}
        disabled={disabled}
        hintLevel={hintLevel}
        onPick={handlePick}
      />
    );
  }

  if (slug === "one-two-twelve") {
    return (
      <ClockSequenceScene
        order={order}
        placed={placed}
        items={task.data.items}
        language={language}
        disabled={disabled}
        hintLevel={hintLevel}
        onPick={handlePick}
      />
    );
  }

  return (
    <div className="flex w-full max-w-[1300px] flex-col items-center gap-8">
      {/* Slots */}
      <div className="flex flex-wrap items-center justify-center gap-4">
        {order.map((expectedId, idx) => {
          const filledId = placed[idx];
          const filledItem = filledId ? task.data.items.find((x) => x.id === filledId) : undefined;
          return (
            <div
              key={`${expectedId}-${idx}`}
              className={`flex min-h-[120px] min-w-[140px] flex-col items-center justify-center gap-2 rounded-3xl border-4 px-5 py-3 ${
                filledItem
                  ? "border-emerald-400 bg-emerald-50 shadow-md"
                  : idx === placed.length
                    ? "border-dashed border-sky-500 bg-white/90"
                    : "border-dashed border-slate-300 bg-white/70"
              }`}
            >
              {filledItem ? (
                <>
                  <ItemPicture picture={filledItem.picture} id={filledItem.id} size={56} />
                  <span className="text-[24px] font-bold text-slate-800">
                    {filledItem.label[language]}
                  </span>
                </>
              ) : (
                <span className="text-[32px] font-bold text-slate-400">{idx + 1}</span>
              )}
            </div>
          );
        })}
      </div>

      {/* Choices */}
      <div className="flex flex-wrap items-center justify-center gap-5">
        {task.data.items.map((item) => {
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
              onClick={() => handlePick(item.id)}
              className={`flex min-h-[135px] min-w-[160px] flex-col items-center justify-center gap-2 rounded-3xl border-4 px-6 py-4 shadow-md ${
                isDone
                  ? "border-emerald-300 bg-emerald-50 opacity-45"
                  : hintGlow
                    ? "border-amber-400 bg-amber-50 ring-6 ring-amber-300"
                    : "border-white bg-white/95 hover:border-sky-300"
              }`}
            >
              <ItemPicture picture={item.picture} id={item.id} size={72} />
              <span
                className={`font-bold text-slate-800 ${
                  language === "hi" ? "font-hindi text-[26px]" : "text-[26px]"
                }`}
              >
                {item.label[language]}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

export function MemoryFlipEngine({
  language,
  disabled,
  paused,
  hintLevel,
  stage,
  gameState,
  dispatch,
  onSuccess,
  onRetry,
}: EngineProps): ReactElement {
  const cards = gameState.currentRound.memoryCards;
  const flipped = gameState.memoryFlipped;
  const matched = gameState.memoryMatchedPairs;
  const isPortrait = stage.orientation === "portrait";
  const cols = isPortrait ? (cards.length <= 4 ? 2 : 3) : cards.length <= 6 ? 3 : 4;
  const totalPairs = cards.length / 2;

  useEffect(() => {
    if (paused || !gameState.memoryLocked) return;
    const id = setTimeout(() => {
      dispatch({ type: "RESOLVE_MEMORY_MISMATCH" });
      onRetry();
    }, 750);
    return () => clearTimeout(id);
  }, [gameState.memoryLocked, paused, dispatch, onRetry]);

  useEffect(() => {
    if (totalPairs > 0 && matched.length >= totalPairs && !disabled) {
      playSfx("snap");
      onSuccess({ pairs: totalPairs });
    }
  }, [matched.length, totalPairs, disabled, onSuccess]);

  const firstUnmatchedPair = cards.find((c) => !matched.includes(c.pairId))?.pairId;

  return (
    <div
      className="grid w-full max-w-[1060px] gap-5"
      style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
    >
      {cards.map((card) => {
        const isMatched = matched.includes(card.pairId);
        const isRevealed = isMatched || flipped.includes(card.cardId);
        const hintGlow = hintLevel >= 2 && card.pairId === firstUnmatchedPair && !isMatched;
        return (
          <motion.button
            key={card.cardId}
            type="button"
            data-memory-card={card.cardId}
            data-pair-id={card.pairId}
            disabled={disabled || isMatched || gameState.memoryLocked}
            aria-label={isRevealed ? card.item.label[language] : "Turn over card"}
            whileTap={{ scale: 0.92 }}
            onClick={() => {
              playSfx("tap");
              dispatch({ type: "FLIP_MEMORY_CARD", cardId: card.cardId, pairId: card.pairId });
            }}
            className={`flex min-h-[155px] flex-col items-center justify-center gap-2 rounded-3xl border-4 p-4 shadow-md transition-colors ${
              isMatched
                ? "border-emerald-400 bg-emerald-50"
                : isRevealed
                  ? "border-sky-400 bg-white"
                  : hintGlow
                    ? "border-amber-400 bg-amber-100 ring-4 ring-amber-300"
                    : "border-white bg-sky-500 text-white"
            }`}
          >
            {isRevealed ? (
              <>
                <ItemPicture picture={card.item.picture} id={card.item.id} size={74} />
                <span className="text-[24px] font-bold text-slate-800">
                  {card.item.label[language]}
                </span>
              </>
            ) : (
              <span className="text-[48px]">✦</span>
            )}
          </motion.button>
        );
      })}
    </div>
  );
}

export function JigsawEngine({
  task,
  language,
  disabled,
  hintLevel,
  stage,
  scale,
  onSuccess,
  onRetry,
}: EngineProps): ReactElement {
  const cols = task.level === 3 ? 3 : 2;
  const rows = task.level === 1 ? 2 : 3;
  const count = cols * rows;
  const [selected, setSelected] = useState<string | null>(null);
  const [placed, setPlaced] = useState<string[]>([]);
  const isPortrait = stage.orientation === "portrait";

  useEffect(() => {
    setSelected(null);
    setPlaced([]);
  }, [task.id, task.level]);

  function placePiece(pieceId: string, targetCellId: string | null): boolean {
    if (disabled || !targetCellId) return false;
    if (pieceId !== targetCellId) {
      setSelected(null);
      onRetry();
      return false;
    }
    if (placed.includes(pieceId)) return true;
    const next = [...placed, pieceId];
    setPlaced(next);
    setSelected(null);
    playSfx("snap");
    triggerHaptic("snap");
    if (next.length >= count) {
      onSuccess({ pieces: count });
    }
    return true;
  }

  return (
    <div
      className={`flex w-full max-w-[1260px] items-center justify-center gap-8 ${
        isPortrait ? "flex-col" : "flex-row"
      }`}
    >
      <div
        className="grid aspect-[5/3] w-[520px] gap-1.5 rounded-3xl border-4 border-white bg-white/80 p-3 shadow-xl"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: count }, (_, i) => {
          const cellId = String(i);
          const isPlaced = placed.includes(cellId);
          return (
            <button
              key={cellId}
              type="button"
              data-drop-target={cellId}
              disabled={disabled}
              aria-label={`Puzzle slot ${i + 1}`}
              onClick={() => {
                if (selected !== null) placePiece(selected, cellId);
              }}
              className={`min-h-[80px] overflow-hidden rounded-xl border-2 border-dashed ${
                isPlaced ? "border-emerald-400 bg-emerald-50" : "border-sky-300 bg-sky-50/70"
              }`}
            >
              {isPlaced ? (
                <div className="flex h-full w-full items-center justify-center bg-sky-100 text-[28px] font-bold text-sky-900">
                  ★ {i + 1}
                </div>
              ) : (
                <span className="text-[24px] font-bold text-slate-400">{i + 1}</span>
              )}
            </button>
          );
        })}
      </div>

      <div className="flex max-w-[460px] flex-wrap items-center justify-center gap-4">
        {Array.from({ length: count }, (_, idx) => count - 1 - idx).map((i) => {
          const id = String(i);
          const isPlaced = placed.includes(id);
          return (
            <DraggableCard
              key={id}
              id={id}
              disabled={disabled}
              placed={isPlaced}
              selected={selected === id}
              hintGlow={hintLevel >= 2 && !isPlaced && !placed.includes(id)}
              stageScale={scale}
              ariaLabel={`Puzzle piece ${i + 1}`}
              onSelect={setSelected}
              onDropTarget={placePiece}
              className="flex h-[110px] w-[125px] flex-col items-center justify-center gap-1"
            >
              <GameArt category={task.config.category} icon={task.config.icon} slug="jigsaw" className="h-14 w-20 rounded-lg" />
              <span className="text-[22px] font-bold text-slate-800">
                {language === "hi" ? `टुकड़ा ${i + 1}` : `Piece ${i + 1}`}
              </span>
            </DraggableCard>
          );
        })}
      </div>
    </div>
  );
}

export function SoundPadEngine({
  task,
  language,
  disabled,
  paused,
  hintLevel,
  onSuccess,
  onRetry,
}: EngineProps): ReactElement {
  const [lit, setLit] = useState(-1);
  const [playingDemo, setPlayingDemo] = useState(false);
  const [progress, setProgress] = useState<number[]>([]);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const isDrum = task.config.icon === "🥁";
  const sequence = task.data.sequence ?? [0, 1, 2];

  useEffect(() => {
    return () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
    };
  }, []);

  useEffect(() => {
    if (paused) {
      timers.current.forEach(clearTimeout);
      timers.current = [];
      setPlayingDemo(false);
      setLit(-1);
    }
  }, [paused]);

  function replaySequence() {
    if (playingDemo || paused || disabled) return;
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setPlayingDemo(true);
    sequence.forEach((note, idx) => {
      const t1 = setTimeout(() => {
        setLit(note);
        playNote(note, isDrum);
        const t2 = setTimeout(() => setLit(-1), 350);
        timers.current.push(t2);
      }, idx * 600);
      timers.current.push(t1);
    });
    const endT = setTimeout(() => setPlayingDemo(false), sequence.length * 600 + 100);
    timers.current.push(endT);
  }

  const labels = isDrum ? ["Boom", "Tap", "Clap", "Ding"] : ["Do", "Mi", "So", "Do!"];
  const padColors = [
    "bg-rose-400 border-rose-200",
    "bg-sky-400 border-sky-200",
    "bg-amber-300 border-amber-100",
    "bg-emerald-400 border-emerald-200",
  ];

  return (
    <div className="flex w-full max-w-[1100px] flex-col items-center gap-6">
      {!task.data.free && (
        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          disabled={disabled || playingDemo}
          onClick={replaySequence}
          className="flex min-h-[78px] items-center gap-3 rounded-full border-4 border-white bg-sky-500 px-8 text-[28px] font-bold text-white shadow-lg disabled:opacity-50"
        >
          <Volume2 className="h-8 w-8" />
          {language === "hi" ? "ताल सुनो" : "Listen to pattern"}
        </motion.button>
      )}

      <div className="grid w-full grid-cols-2 gap-6 sm:grid-cols-4">
        {task.data.items.slice(0, 4).map((item, idx) => {
          const isLit = lit === idx || (hintLevel >= 2 && !task.data.free && sequence[progress.length] === idx);
          return (
            <motion.button
              key={item.id}
              type="button"
              data-sound-pad={idx}
              disabled={disabled || playingDemo}
              animate={{ scale: isLit ? 1.07 : 1 }}
              whileTap={disabled ? {} : { scale: 0.92 }}
              transition={MOTION_TRANSITIONS.tap}
              onClick={() => {
                if (disabled || playingDemo) return;
                playNote(idx, isDrum);
                triggerHaptic("tap");
                setLit(idx);
                const t = setTimeout(() => setLit(-1), 240);
                timers.current.push(t);

                if (task.data.free) {
                  setProgress((prev) => [...prev, idx]);
                  return;
                }
                const expected = sequence[progress.length];
                if (idx === expected) {
                  const next = [...progress, idx];
                  setProgress(next);
                  if (next.length >= sequence.length) {
                    onSuccess({ sequence_length: sequence.length });
                  }
                } else {
                  setProgress([]);
                  onRetry();
                }
              }}
              className={`flex min-h-[190px] flex-col items-center justify-center gap-2 rounded-[36px] border-4 text-[34px] font-bold text-slate-900 shadow-xl ${
                padColors[idx % padColors.length]
              } ${isLit ? "ring-8 ring-white" : ""}`}
            >
              <span>{labels[idx]}</span>
            </motion.button>
          );
        })}
      </div>

      {task.data.free && (
        <motion.button
          type="button"
          data-engine-action="complete"
          whileTap={{ scale: 0.94 }}
          disabled={disabled || progress.length < 3}
          onClick={() => onSuccess({ notes_played: progress.length })}
          className="flex min-h-[82px] items-center gap-3 rounded-full bg-emerald-500 px-10 text-[28px] font-bold text-white shadow-lg disabled:opacity-45"
        >
          <Check className="h-8 w-8" />
          {language === "hi" ? "मेरी धुन पूरी" : "Finish my melody"}
        </motion.button>
      )}
    </div>
  );
}

export function PaintFillEngine({
  task,
  language,
  disabled,
  onSuccess,
}: EngineProps): ReactElement {
  const [activeColor, setActiveColor] = useState("red");
  const [paint, setPaint] = useState<Record<string, string>>({});
  const [selectedSticker, setSelectedSticker] = useState<string>(task.data.items[0]?.id ?? "");
  const [stickers, setStickers] = useState<Array<{ id: string; picture: string; x: number; y: number }>>([]);
  const isFree = Boolean(task.data.free);

  const hexMap: Record<string, string> = {
    red: "#EF4444",
    blue: "#3B82F6",
    yellow: "#FACC15",
    green: "#22C55E",
    orange: "#F97316",
    purple: "#A855F7",
  };
  const badgeMap: Record<string, string> = {
    red: "♥",
    blue: "●",
    yellow: "★",
    green: "♣",
    orange: "▲",
    purple: "◆",
  };

  function paintZone(zone: string) {
    if (disabled || isFree) return;
    playSfx("pop");
    triggerHaptic("tap");
    setPaint((prev) => ({ ...prev, [zone]: activeColor }));
  }

  return (
    <div className="flex w-full max-w-[1200px] flex-col items-center gap-5">
      <div className="flex flex-wrap items-center justify-center gap-4">
        {(isFree ? task.data.items : task.data.targets ?? []).map((item) => {
          const isSelected = isFree ? selectedSticker === item.id : activeColor === item.id;
          return (
            <motion.button
              key={item.id}
              type="button"
              disabled={disabled}
              whileTap={{ scale: 0.92 }}
              onClick={() => {
                playSfx("tap");
                speakPrompt(item.label[language], language);
                if (isFree) setSelectedSticker(item.id);
                else setActiveColor(item.id);
              }}
              className={`flex min-h-[76px] min-w-[96px] items-center justify-center gap-2 rounded-3xl border-4 px-5 py-3 shadow-md ${
                isSelected ? "border-slate-900 bg-amber-100 ring-4 ring-amber-300" : "border-white bg-white"
              }`}
            >
              <ItemPicture picture={item.picture} id={item.id} size={48} />
              {badgeMap[item.id] && (
                <span aria-hidden="true" className="text-[20px] font-bold text-slate-600">
                  {badgeMap[item.id]}
                </span>
              )}
              <span className="text-[24px] font-bold text-slate-800">{item.label[language]}</span>
            </motion.button>
          );
        })}
      </div>

      <svg
        viewBox="0 0 600 320"
        className="h-[340px] w-full max-w-[700px] rounded-[36px] border-4 border-white bg-white shadow-xl"
        style={{ touchAction: "none" }}
        onPointerDown={(e) => {
          if (!isFree || disabled) return;
          const rect = e.currentTarget.getBoundingClientRect();
          const item = task.data.items.find((x) => x.id === selectedSticker);
          if (!item) return;
          playSfx("pop");
          triggerHaptic("snap");
          setStickers((prev) => [
            ...prev,
            {
              id: `${item.id}-${prev.length}`,
              picture: item.picture,
              x: ((e.clientX - rect.left) * 600) / Math.max(1, rect.width),
              y: ((e.clientY - rect.top) * 320) / Math.max(1, rect.height),
            },
          ]);
        }}
      >
        <rect
          width="600"
          height="320"
          fill={hexMap[paint["sky"] ?? ""] ?? "#BAE6FD"}
          onClick={() => paintZone("sky")}
        />
        <circle
          cx="500"
          cy="65"
          r="42"
          fill={hexMap[paint["sun"] ?? ""] ?? "#FDE047"}
          onClick={() => paintZone("sun")}
        />
        <path
          d="M0 240 Q300 170 600 240 V320 H0Z"
          fill={hexMap[paint["grass"] ?? ""] ?? "#86EFAC"}
          onClick={() => paintZone("grass")}
        />
        <g onClick={() => paintZone("tree")}>
          <rect x="95" y="185" width="24" height="75" rx="8" fill="#92400E" />
          <circle cx="107" cy="145" r="56" fill={hexMap[paint["tree"] ?? ""] ?? "#4ADE80"} />
        </g>
        <g onClick={() => paintZone("flower")}>
          <circle cx="320" cy="215" r="44" fill={hexMap[paint["flower"] ?? ""] ?? "#FB7185"} />
          <circle cx="320" cy="215" r="16" fill="#FDE047" />
        </g>
        {stickers.map((st) => (
          <g key={st.id} transform={`translate(${st.x - 28}, ${st.y - 28})`}>
            <foreignObject width="56" height="56">
              <ItemPicture picture={st.picture} id={st.id} size={52} />
            </foreignObject>
          </g>
        ))}
      </svg>

      <motion.button
        type="button"
        data-engine-action="complete"
        whileTap={{ scale: 0.94 }}
        disabled={disabled || (isFree ? stickers.length < 1 : Object.keys(paint).length < 2)}
        onClick={() => onSuccess({ regions: Object.keys(paint).length, stickers: stickers.length })}
        className="flex min-h-[82px] items-center gap-3 rounded-full bg-emerald-500 px-10 text-[28px] font-bold text-white shadow-lg disabled:opacity-45"
      >
        <Check className="h-8 w-8" />
        {language === "hi" ? "मेरा चित्र पूरा" : "Finish my picture"}
      </motion.button>
    </div>
  );
}

export function StoryBranchEngine({
  task,
  language,
  disabled,
  paused,
  onSuccess,
  onRetry,
}: EngineProps): ReactElement {
  const [branch, setBranch] = useState<PlayItem | null>(null);
  const [wordIdx, setWordIdx] = useState(0);
  const storyWords = (task.data.story?.[language] ?? "").split(/\s+/).filter(Boolean);

  useEffect(() => {
    setBranch(null);
    setWordIdx(0);
  }, [task.id]);

  useEffect(() => {
    if (paused || branch !== null || storyWords.length === 0) return;
    const id = setInterval(() => {
      setWordIdx((prev) => (prev + 1 < storyWords.length ? prev + 1 : prev));
    }, 450);
    return () => clearInterval(id);
  }, [paused, branch, storyWords.length]);

  return (
    <div className="flex w-full max-w-[1160px] flex-col items-center gap-6">
      <div className="rounded-[36px] border-4 border-white bg-white/95 px-9 py-6 text-center shadow-lg">
        <p
          className={`font-medium text-slate-800 ${
            language === "hi" ? "font-hindi text-[30px] leading-[1.5]" : "text-[30px] leading-[1.4]"
          }`}
        >
          {storyWords.map((w, i) => (
            <span
              key={i}
              className={`inline-block rounded-lg px-1 ${
                i === wordIdx ? "bg-amber-200 font-bold text-slate-900" : ""
              }`}
            >
              {w}{" "}
            </span>
          ))}
        </p>
      </div>

      {branch ? (
        <div className="flex flex-col items-center gap-5 rounded-[36px] bg-emerald-50 px-10 py-6 shadow-md">
          <p className="text-[30px] font-bold text-emerald-900">{branch.label[language]}</p>
          <motion.button
            type="button"
            data-engine-action="complete"
            whileTap={{ scale: 0.94 }}
            disabled={disabled}
            onClick={() => onSuccess({ choice: branch.id })}
            className="flex min-h-[82px] items-center gap-3 rounded-full bg-emerald-500 px-10 text-[28px] font-bold text-white shadow-lg"
          >
            <Check className="h-8 w-8" />
            {language === "hi" ? "आगे बढ़ें" : "Continue"}
          </motion.button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-center gap-6">
          {task.data.items.map((item) => (
            <motion.button
              key={item.id}
              type="button"
              data-choice-id={item.id}
              data-correct={String(item.correct !== false)}
              disabled={disabled}
              whileTap={{ scale: 0.92 }}
              onClick={() => {
                if (item.correct === false) {
                  onRetry();
                  return;
                }
                playSfx("snap");
                setBranch(item);
                speakPrompt(item.label[language], language);
              }}
              className="flex min-h-[160px] min-w-[260px] flex-col items-center justify-center gap-3 rounded-[32px] border-4 border-white bg-white/95 px-7 py-5 shadow-lg hover:border-sky-300"
            >
              <ItemPicture picture={item.picture} id={item.id} size={82} />
              <span
                className={`font-bold text-slate-800 ${
                  language === "hi" ? "font-hindi text-[28px]" : "text-[28px]"
                }`}
              >
                {item.label[language]}
              </span>
            </motion.button>
          ))}
        </div>
      )}
    </div>
  );
}

export { TraceEngine };
