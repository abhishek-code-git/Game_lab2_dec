"use client";

import { useEffect, useState } from "react";
import type { ReactElement } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Check, Cog, Sparkles } from "lucide-react";
import type { EngineProps } from "./core-engines";
import { ItemPicture } from "@/components/games/game-art";
import { WonderCharacter } from "@/components/games/visual-kit/characters";
import { MOTION_TRANSITIONS, triggerHaptic } from "@/lib/motion-tokens";
import { playSfx, speakPrompt } from "@/lib/sound";

export function DressupEngine({
  task,
  language,
  disabled,
  paused,
  hintLevel,
  onSuccess,
  onRetry,
}: EngineProps): ReactElement {
  const reduce = useReducedMotion();
  const [dressed, setDressed] = useState<string[]>([]);
  const [twirling, setTwirling] = useState(false);
  const validItems = task.data.items.filter((i) => i.correct !== false);
  const targetCount = Math.max(1, task.data.targetCount ?? validItems.length);

  useEffect(() => {
    setDressed([]);
    setTwirling(false);
  }, [task.id]);

  function pickOutfitItem(itemId: string, correct?: boolean) {
    if (disabled || dressed.includes(itemId) || twirling) return;
    if (correct === false) {
      onRetry();
      return;
    }
    const next = [...dressed, itemId];
    setDressed(next);
    playSfx("snap");
    triggerHaptic("snap");
    if (next.length >= targetCount) {
      setTwirling(true);
      playSfx("ding");
      speakPrompt(
        language === "hi" ? "वाह! तैयार हो गए!" : "Ding! Ready for the fashion show!",
        language,
      );
      setTimeout(() => onSuccess({ outfit_items: next.length }), 700);
    }
  }

  return (
    <div className="flex w-full max-w-[1200px] flex-col items-center gap-6">
      <div className="flex items-center gap-8 rounded-[40px] border-4 border-white bg-white/94 px-10 py-5 shadow-xl">
        <motion.div
          animate={
            reduce
              ? {}
              : twirling
                ? { rotate: [0, 360], scale: [1, 1.12, 1] }
                : paused
                  ? {}
                  : { y: [0, -4, 0] }
          }
          transition={twirling ? { duration: 0.7 } : { duration: 2.5, repeat: Infinity }}
        >
          <WonderCharacter character="pip" state={twirling ? "cheer" : "idle"} size={115} />
        </motion.div>
        <div className="flex flex-col items-start gap-2">
          <div className="flex items-center gap-2 text-violet-700">
            <motion.div
              animate={reduce || paused ? {} : { rotate: 360 }}
              transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            >
              <Cog className="h-7 w-7" />
            </motion.div>
            <span className="text-[28px] font-bold">
              {task.data.story?.[language] ?? (language === "hi" ? "फ़ैशन फ़ैक्टरी" : "Fashion Factory")}
            </span>
          </div>
          <div className="flex gap-3">
            {Array.from({ length: targetCount }, (_, i) => {
              const id = dressed[i];
              const item = task.data.items.find((x) => x.id === id);
              return (
                <div
                  key={i}
                  className="flex h-18 w-18 items-center justify-center rounded-2xl border-3 border-dashed border-violet-300 bg-violet-50"
                >
                  {item ? (
                    <ItemPicture picture={item.picture} id={item.id} size={48} />
                  ) : (
                    <span className="text-[22px] text-violet-300">✦</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Conveyor Belt */}
      <div className="w-full rounded-[36px] border-4 border-slate-700 bg-slate-800/90 p-5 shadow-2xl">
        <div className="flex flex-wrap items-center justify-center gap-5">
          {task.data.items.map((item) => {
            const isPicked = dressed.includes(item.id);
            const hintGlow = hintLevel >= 2 && item.correct !== false && !isPicked;
            return (
              <motion.button
                key={item.id}
                type="button"
                data-choice-id={item.id}
                data-correct={String(item.correct !== false)}
                disabled={disabled || isPicked}
                whileTap={{ scale: 0.92 }}
                onClick={() => pickOutfitItem(item.id, item.correct)}
                className={`flex min-h-[140px] min-w-[180px] flex-col items-center justify-center gap-2 rounded-3xl border-4 p-4 shadow-md ${
                  isPicked
                    ? "border-emerald-400 bg-emerald-50 opacity-60"
                    : hintGlow
                      ? "border-amber-400 bg-amber-50 ring-6 ring-amber-300"
                      : "border-white bg-white hover:border-violet-300"
                }`}
              >
                <ItemPicture picture={item.picture} id={item.id} size={72} />
                <span className="text-[26px] font-bold text-slate-800">{item.label[language]}</span>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function MirrorEngine({
  task,
  language,
  disabled,
  hintLevel,
  onSuccess,
  onRetry,
}: EngineProps): ReactElement {
  // L3 grid symmetry mode when targetCount === 25 or free grid; otherwise choice/drag symmetry
  const [mirroredCells, setMirroredCells] = useState<number[]>([]);
  const targetCells = [1, 6, 10, 11]; // right-side mirror cells matching left-side pattern

  useEffect(() => {
    setMirroredCells([]);
  }, [task.id]);

  if (task.level >= 3 && task.data.items.length === 0) {
    // 5x5 interactive mirror grid (left 2 columns are pre-lit; tap right 2 columns to mirror)
    return (
      <div className="flex flex-col items-center gap-5">
        <div className="grid grid-cols-5 gap-2 rounded-3xl border-4 border-white bg-white p-5 shadow-xl">
          {Array.from({ length: 25 }, (_, idx) => {
            const row = Math.floor(idx / 5);
            const col = idx % 5;
            const isMirrorLine = col === 2;
            const isGiven = (col === 1 && row === 1) || (col === 0 && row === 2);
            const expectedMirror = (col === 3 && row === 1) || (col === 4 && row === 2);
            const active = isGiven || mirroredCells.includes(idx);
            return (
              <button
                key={idx}
                type="button"
                disabled={disabled || col <= 2}
                aria-label={`Grid cell ${row + 1}-${col + 1}`}
                onClick={() => {
                  if (!expectedMirror) {
                    onRetry();
                    return;
                  }
                  if (mirroredCells.includes(idx)) return;
                  const next = [...mirroredCells, idx];
                  setMirroredCells(next);
                  playSfx("pop");
                  if (next.length >= 2) {
                    onSuccess({ mirrored_cells: next.length });
                  }
                }}
                className={`h-[72px] w-[72px] rounded-xl border-2 ${
                  isMirrorLine
                    ? "border-amber-400 bg-amber-100"
                    : active
                      ? "border-sky-500 bg-sky-400"
                      : hintLevel >= 2 && expectedMirror
                        ? "border-amber-400 bg-amber-50"
                        : "border-slate-200 bg-slate-50"
                }`}
              />
            );
          })}
        </div>
        <span className="hidden">{targetCells.length}</span>
      </div>
    );
  }

  return (
    <div className="flex w-full max-w-[1160px] flex-col items-center gap-6">
      <div className="flex items-center gap-6 rounded-[36px] border-4 border-white bg-white/95 px-10 py-6 shadow-xl">
        <div className="flex h-[130px] w-[130px] items-center justify-center rounded-2xl bg-sky-50">
          <ItemPicture picture={task.data.character ?? "🦋"} size={92} />
        </div>
        <div className="h-[130px] w-2 rounded-full bg-amber-400 shadow" />
        <div className="flex h-[130px] w-[130px] items-center justify-center rounded-2xl border-4 border-dashed border-amber-400 bg-amber-50/70 text-[40px] font-bold text-amber-500">
          ?
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-6">
        {task.data.items.map((item) => {
          const hintGlow = hintLevel >= 2 && item.correct;
          return (
            <motion.button
              key={item.id}
              type="button"
              data-choice-id={item.id}
              data-correct={String(Boolean(item.correct))}
              disabled={disabled}
              whileTap={{ scale: 0.92 }}
              onClick={() => {
                if (item.correct) {
                  playSfx("snap");
                  triggerHaptic("success");
                  onSuccess({ symmetry: item.id });
                } else {
                  onRetry();
                }
              }}
              className={`flex min-h-[150px] min-w-[200px] flex-col items-center justify-center gap-2 rounded-[32px] border-4 border-white bg-white/95 p-5 shadow-lg ${
                hintGlow ? "ring-6 ring-amber-400" : "hover:border-sky-300"
              }`}
            >
              <ItemPicture picture={item.picture} id={item.id} size={78} />
              <span className="text-[26px] font-bold text-slate-800">{item.label[language]}</span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

export function PathGuideEngine({
  task,
  language,
  disabled,
  hintLevel,
  onSuccess,
  onRetry,
}: EngineProps): ReactElement {
  const [step, setStep] = useState(0);
  const checkpoints = Math.max(2, task.data.targetCount ?? 3);

  useEffect(() => {
    setStep(0);
  }, [task.id]);

  // If task has safe/unsafe choices (e.g. Walk to School), render safe choice cards + road scene
  if (task.data.items.length >= 2 && task.data.items.some((i) => i.correct === false)) {
    return (
      <div className="flex w-full max-w-[1160px] flex-col items-center gap-6">
        <div className="flex w-full max-w-[780px] items-center justify-between rounded-[36px] border-4 border-white bg-slate-800 px-10 py-6 text-white shadow-xl">
          <ItemPicture picture={task.data.character ?? "🚦"} size={84} />
          <div className="mx-6 h-3 flex-1 rounded-full border-2 border-dashed border-amber-300" />
          <ItemPicture picture="🏫" id="school" size={84} />
        </div>

        <div className="flex flex-wrap justify-center gap-6">
          {task.data.items.map((item) => {
            const hintGlow = hintLevel >= 2 && item.correct;
            return (
              <motion.button
                key={item.id}
                type="button"
                data-choice-id={item.id}
                data-correct={String(Boolean(item.correct))}
                disabled={disabled}
                whileTap={{ scale: 0.92 }}
                onClick={() => {
                  if (item.correct) {
                    playSfx("snap");
                    triggerHaptic("success");
                    onSuccess({ safe_choice: item.id });
                  } else {
                    onRetry();
                  }
                }}
                className={`flex min-h-[155px] min-w-[240px] flex-col items-center justify-center gap-3 rounded-[32px] border-4 border-white bg-white/95 px-7 py-5 shadow-lg ${
                  hintGlow ? "ring-6 ring-amber-400" : "hover:border-emerald-300"
                }`}
              >
                <ItemPicture picture={item.picture} id={item.id} size={78} />
                <span className="text-[26px] font-bold text-slate-800">{item.label[language]}</span>
              </motion.button>
            );
          })}
        </div>
      </div>
    );
  }

  // Take Me Home checkpoint lane
  return (
    <div className="flex w-full max-w-[1160px] flex-col items-center gap-6">
      <div className="flex w-full max-w-[900px] items-center justify-between rounded-[40px] border-4 border-white bg-emerald-50/95 px-10 py-8 shadow-xl">
        {Array.from({ length: checkpoints + 1 }, (_, i) => {
          const isReached = i <= step;
          const isNext = i === step + 1;
          const isHome = i === checkpoints;
          return (
            <motion.button
              key={i}
              type="button"
              data-engine-step={isNext ? "advance-path" : `node-${i}`}
              disabled={disabled || !isNext}
              whileTap={isNext ? { scale: 0.92 } : {}}
              onClick={() => {
                if (!isNext || disabled) return;
                playSfx("snap");
                triggerHaptic("snap");
                setStep(i);
                if (i >= checkpoints) {
                  onSuccess({ path_steps: checkpoints });
                }
              }}
              className={`flex h-[132px] w-[132px] flex-col items-center justify-center rounded-full border-4 shadow-md ${
                isReached
                  ? "border-emerald-500 bg-emerald-200"
                  : isNext
                    ? `border-amber-400 bg-amber-100 ${hintLevel >= 2 ? "ring-6 ring-amber-300" : ""}`
                    : "border-slate-200 bg-white opacity-75"
              }`}
            >
              {i === step ? (
                <ItemPicture picture={task.data.character ?? "🐥"} id="duckling" size={76} />
              ) : isHome ? (
                <ItemPicture picture="🏡" id="house" size={76} />
              ) : (
                <span className="text-[32px] font-bold text-slate-500">{isReached ? "🐾" : i}</span>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

export function OpenEndedEngine({
  task,
  language,
  disabled,
  onSuccess,
}: EngineProps): ReactElement {
  const [chosen, setChosen] = useState<string | null>(null);
  const [sparkles, setSparkles] = useState(0);

  useEffect(() => {
    setChosen(null);
    setSparkles(0);
  }, [task.id]);

  const selectedItem = task.data.items.find((i) => i.id === chosen);

  return (
    <div className="flex w-full max-w-[1160px] flex-col items-center gap-6">
      <div className="flex h-[220px] w-full max-w-[640px] flex-col items-center justify-center gap-3 rounded-[40px] border-4 border-white bg-white/95 p-6 shadow-xl">
        <motion.div
          key={chosen ?? "box"}
          initial={{ scale: 0.7, rotate: -6 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={MOTION_TRANSITIONS.popIn}
        >
          <ItemPicture
            picture={selectedItem?.picture ?? "📦"}
            id={selectedItem?.id ?? "box"}
            size={120}
          />
        </motion.div>
        {selectedItem && (
          <p className="text-[28px] font-bold text-violet-800">{selectedItem.label[language]}</p>
        )}
      </div>

      <div className="flex flex-wrap justify-center gap-5">
        {task.data.items.map((item) => (
          <motion.button
            key={item.id}
            type="button"
            data-choice-id={item.id}
            data-correct="true"
            disabled={disabled}
            whileTap={{ scale: 0.92 }}
            onClick={() => {
              playSfx("pop");
              triggerHaptic("snap");
              setChosen(item.id);
              setSparkles((s) => s + 1);
              speakPrompt(item.label[language], language);
            }}
            className={`flex min-h-[140px] min-w-[180px] flex-col items-center justify-center gap-2 rounded-[32px] border-4 p-5 shadow-lg ${
              chosen === item.id
                ? "border-violet-500 bg-violet-50 ring-4 ring-violet-300"
                : "border-white bg-white hover:border-violet-300"
            }`}
          >
            <ItemPicture picture={item.picture} id={item.id} size={74} />
            <span className="text-[26px] font-bold text-slate-800">{item.label[language]}</span>
          </motion.button>
        ))}
      </div>

      <motion.button
        type="button"
        data-engine-action="complete"
        whileTap={{ scale: 0.94 }}
        disabled={disabled || chosen === null}
        onClick={() => onSuccess({ creative_choice: chosen ?? "box", decorations: sparkles })}
        className="flex min-h-[82px] items-center gap-3 rounded-full bg-emerald-500 px-10 text-[28px] font-bold text-white shadow-lg disabled:opacity-45"
      >
        <Sparkles className="h-7 w-7" />
        <Check className="h-8 w-8" />
        {language === "hi" ? "मेरी रचना पूरी!" : "All done creating!"}
      </motion.button>
    </div>
  );
}
