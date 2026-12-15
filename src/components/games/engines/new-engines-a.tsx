"use client";

import { useEffect, useState } from "react";
import type { ReactElement } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Check, Plane, Sparkles, Stamp } from "lucide-react";
import type { EngineProps } from "./core-engines";
import { ItemPicture } from "@/components/games/game-art";
import { MOTION_TRANSITIONS, triggerHaptic } from "@/lib/motion-tokens";
import { playSfx, speakPrompt } from "@/lib/sound";

function itemWeight(id: string): number {
  const weights: Record<string, number> = {
    elephant: 10,
    whale: 10,
    rock: 8,
    watermelon: 7,
    brick: 7,
    apple: 3,
    book: 4,
    feather: 1,
    leaf: 1,
    balloon: 1,
    mouse: 2,
    ant: 1,
    car: 9,
  };
  return weights[id] ?? 4;
}

export function ScaleEngine({
  task,
  language,
  disabled,
  hintLevel,
  onSuccess,
  onRetry,
}: EngineProps): ReactElement {
  const reduce = useReducedMotion();
  const [leftId, setLeftId] = useState<string | null>(task.data.items[0]?.id ?? null);
  const [rightId, setRightId] = useState<string | null>(task.data.items[1]?.id ?? null);

  useEffect(() => {
    setLeftId(task.data.items[0]?.id ?? null);
    setRightId(task.data.items[1]?.id ?? null);
  }, [task.id, task.data.items]);

  const leftItem = task.data.items.find((i) => i.id === leftId);
  const rightItem = task.data.items.find((i) => i.id === rightId);
  const leftW = leftItem ? itemWeight(leftItem.id) : 0;
  const rightW = rightItem ? itemWeight(rightItem.id) : 0;
  const angle = Math.max(-20, Math.min(20, (rightW - leftW) * 2.5));

  return (
    <div className="flex w-full max-w-[1160px] flex-col items-center gap-6">
      {/* Tilting Balance Beam */}
      <div className="relative flex h-[280px] w-full max-w-[780px] flex-col items-center justify-end">
        <motion.div
          animate={{ rotate: angle }}
          transition={reduce ? { duration: 0 } : MOTION_TRANSITIONS.popIn}
          className="relative flex w-full items-center justify-between px-10"
          style={{ transformOrigin: "center center" }}
        >
          {/* Left Pan */}
          <div className="flex flex-col items-center gap-2">
            <div className="flex h-[130px] w-[170px] flex-col items-center justify-center rounded-3xl border-4 border-amber-400 bg-white/95 p-3 shadow-lg">
              {leftItem && <ItemPicture picture={leftItem.picture} id={leftItem.id} size={74} />}
              <span className="text-[22px] font-bold text-slate-800">
                {leftItem?.label[language]}
              </span>
            </div>
            <div className="h-3 w-28 rounded-full bg-amber-500" />
          </div>

          {/* Beam Bar */}
          <div className="h-5 flex-1 rounded-full bg-amber-600 shadow" />

          {/* Right Pan */}
          <div className="flex flex-col items-center gap-2">
            <div className="flex h-[130px] w-[170px] flex-col items-center justify-center rounded-3xl border-4 border-amber-400 bg-white/95 p-3 shadow-lg">
              {rightItem && <ItemPicture picture={rightItem.picture} id={rightItem.id} size={74} />}
              <span className="text-[22px] font-bold text-slate-800">
                {rightItem?.label[language]}
              </span>
            </div>
            <div className="h-3 w-28 rounded-full bg-amber-500" />
          </div>
        </motion.div>

        {/* Fulcrum */}
        <div className="h-14 w-16 rounded-t-3xl bg-slate-700 shadow-md" />
      </div>

      {/* Choice buttons */}
      <div className="flex flex-wrap items-center justify-center gap-6">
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
                  onSuccess({ picked: item.id });
                } else {
                  onRetry();
                }
              }}
              className={`flex min-h-[120px] min-w-[230px] items-center justify-center gap-4 rounded-[32px] border-4 border-white bg-white/95 px-7 py-4 shadow-lg ${
                hintGlow ? "ring-6 ring-amber-400" : "hover:border-sky-300"
              }`}
            >
              <ItemPicture picture={item.picture} id={item.id} size={68} />
              <span className="text-[28px] font-bold text-slate-800">{item.label[language]}</span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

export function MagnetEngine({
  task,
  language,
  disabled,
  hintLevel,
  onSuccess,
  onRetry,
}: EngineProps): ReactElement {
  const [stuckIds, setStuckIds] = useState<string[]>([]);
  const [wobbleId, setWobbleId] = useState<string | null>(null);
  const magneticItems = task.data.items.filter((i) => i.correct === true || i.target === "metal");

  useEffect(() => {
    setStuckIds([]);
  }, [task.id]);

  function testMagnet(itemId: string) {
    if (disabled || stuckIds.includes(itemId)) return;
    const item = task.data.items.find((i) => i.id === itemId);
    if (!item) return;
    const isMagnetic = item.correct === true || item.target === "metal";
    if (!isMagnetic) {
      setWobbleId(itemId);
      setTimeout(() => setWobbleId(null), 450);
      onRetry();
      return;
    }
    const next = [...stuckIds, itemId];
    setStuckIds(next);
    playSfx("snap");
    triggerHaptic("snap");
    speakPrompt(item.label[language], language);
    if (next.length >= Math.max(1, magneticItems.length)) {
      onSuccess({ magnetic_found: next.length });
    }
  }

  return (
    <div className="flex w-full max-w-[1160px] flex-col items-center gap-7">
      <div className="flex items-center gap-5 rounded-[36px] border-4 border-rose-300 bg-white/95 px-8 py-4 shadow-xl">
        <ItemPicture picture="🧲" id="magnet" size={82} />
        <div className="text-left">
          <p className="text-[28px] font-bold text-slate-900">
            {language === "hi" ? "चुंबक से चिपकने वाली चीज़ें चुनो" : "Tap what sticks to the magnet!"}
          </p>
          <p className="text-[22px] text-slate-600">
            {stuckIds.length} / {Math.max(1, magneticItems.length)}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-6">
        {task.data.items.map((item) => {
          const isStuck = stuckIds.includes(item.id);
          const isMagnetic = item.correct === true || item.target === "metal";
          const hintGlow = hintLevel >= 2 && isMagnetic && !isStuck;
          return (
            <motion.button
              key={item.id}
              type="button"
              data-choice-id={item.id}
              data-correct={String(isMagnetic)}
              disabled={disabled || isStuck}
              animate={
                wobbleId === item.id
                  ? { x: [0, -10, 10, -5, 5, 0] }
                  : isStuck
                    ? { y: -14, scale: 0.94 }
                    : { y: 0, scale: 1 }
              }
              whileTap={{ scale: 0.92 }}
              onClick={() => testMagnet(item.id)}
              className={`flex min-h-[160px] min-w-[185px] flex-col items-center justify-center gap-3 rounded-[32px] border-4 p-5 shadow-lg ${
                isStuck
                  ? "border-emerald-400 bg-emerald-50"
                  : hintGlow
                    ? "border-amber-400 bg-amber-50 ring-6 ring-amber-300"
                    : "border-white bg-white/95 hover:border-rose-300"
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

export function ShopEngine({
  task,
  language,
  disabled,
  hintLevel,
  onSuccess,
  onRetry,
}: EngineProps): ReactElement {
  const price = task.data.targetCount ?? 5;
  const [coins, setCoins] = useState<number[]>([]);
  const [bagged, setBagged] = useState(false);
  const total = coins.reduce((sum, v) => sum + v, 0);
  const shopItem = task.data.items[0] ?? {
    id: "banana",
    picture: "🍌",
    label: { en: "Banana", hi: "केला" },
  };
  const coinOptions = [1, 2, 5, 10];

  useEffect(() => {
    setCoins([]);
    setBagged(false);
  }, [task.id]);

  function addCoin(val: number) {
    if (disabled || bagged) return;
    const nextTotal = total + val;
    if (nextTotal > price) {
      playSfx("oops");
      speakPrompt(
        language === "hi"
          ? "यह ज़्यादा हो गया। एक सिक्का वापस लेते हैं।"
          : "That's a lot. Let's take one back!",
        language,
      );
      onRetry();
      return;
    }
    playSfx("clink");
    triggerHaptic("snap");
    const next = [...coins, val];
    setCoins(next);
    if (nextTotal === price) {
      setBagged(true);
      speakPrompt(language === "hi" ? "धन्यवाद!" : "Thank you!", language);
      setTimeout(() => onSuccess({ paid: nextTotal, coins_used: next.length }), 550);
    }
  }

  return (
    <div className="flex w-full max-w-[1100px] flex-col items-center gap-6">
      {/* Shop Counter */}
      <div className="flex items-center gap-8 rounded-[40px] border-4 border-amber-300 bg-white/95 px-10 py-6 shadow-xl">
        <motion.div
          animate={bagged ? { y: [0, -18, 0], scale: [1, 1.15, 1] } : {}}
          transition={MOTION_TRANSITIONS.popIn}
          className="flex flex-col items-center gap-2"
        >
          <ItemPicture picture={shopItem.picture} id={shopItem.id} size={96} />
          <span className="text-[28px] font-bold text-slate-900">{shopItem.label[language]}</span>
        </motion.div>

        <div className="flex flex-col items-start gap-2 rounded-3xl bg-amber-50 px-8 py-4">
          <span className="text-[26px] font-semibold text-amber-900">
            {language === "hi" ? "कीमत:" : "Price:"} ₹{price}
          </span>
          <span className="text-[36px] font-bold text-emerald-700" data-testid="shop-total">
            {language === "hi" ? "दिया:" : "Paid:"} ₹{total}
          </span>
        </div>
      </div>

      {/* Indian Coins */}
      <div className="flex flex-wrap items-center justify-center gap-6">
        {coinOptions.map((c) => {
          const needed = price - total;
          const hintGlow = hintLevel >= 2 && c <= needed && (c === needed || c === 1 || c === 2);
          return (
            <motion.button
              key={c}
              type="button"
              data-coin={c}
              data-correct={String(total + c <= price)}
              disabled={disabled || bagged}
              whileTap={{ scale: 0.9 }}
              onClick={() => addCoin(c)}
              className={`flex h-[132px] w-[132px] items-center justify-center rounded-full border-6 border-amber-500 bg-amber-300 text-[36px] font-bold text-amber-950 shadow-xl ${
                hintGlow ? "ring-6 ring-emerald-400" : "hover:bg-amber-200"
              }`}
            >
              ₹{c}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

export function GrowEngine({
  language,
  disabled,
  hintLevel,
  onSuccess,
}: EngineProps): ReactElement {
  const [step, setStep] = useState(0); // 0: choose seed, 1: dig, 2: water, 3: sun, 4: bloomed!
  const [seedName, setSeedName] = useState("sunflower");

  const steps = [
    { id: "seed", en: "Pick a seed", hi: "बीज चुनो", pic: "🌰" },
    { id: "dig", en: "Plant in soil", hi: "मिट्टी में बोओ", pic: "🌱" },
    { id: "water", en: "Water gently", hi: "पानी दो", pic: "💧" },
    { id: "sun", en: "Give sunlight", hi: "धूप दिखाओ", pic: "☀️" },
  ];

  function advance(nextStep: number, chosen?: string) {
    if (disabled) return;
    if (chosen) setSeedName(chosen);
    playSfx(nextStep === 2 ? "splash" : "snap");
    triggerHaptic("snap");
    setStep(nextStep);
    if (nextStep >= 4) {
      speakPrompt(
        language === "hi" ? "वाह! पौधा खिल गया!" : "Look! Your plant bloomed!",
        language,
      );
      setTimeout(() => onSuccess({ seed: seedName }), 750);
    }
  }

  return (
    <div className="flex w-full max-w-[1100px] flex-col items-center gap-6">
      {/* Plant Stage */}
      <div className="relative flex h-[270px] w-full max-w-[700px] flex-col items-center justify-end overflow-hidden rounded-[40px] border-4 border-white bg-gradient-to-b from-sky-100 to-emerald-100 p-6 shadow-xl">
        <motion.div
          animate={{ scale: 0.7 + step * 0.14 }}
          transition={MOTION_TRANSITIONS.popIn}
          className="mb-4"
        >
          <ItemPicture
            picture={step === 0 ? "🌰" : step === 1 ? "🌱" : step < 4 ? "🌿" : "🌻"}
            id={step < 4 ? "sprout" : "sunflower"}
            size={130}
          />
        </motion.div>
        <div className="h-10 w-full rounded-full bg-amber-800/85" />
      </div>

      {step === 0 ? (
        <div className="flex flex-wrap justify-center gap-5">
          {[
            { id: "sunflower", en: "Sunflower", hi: "सूरजमुखी", pic: "🌻" },
            { id: "tomato", en: "Tomato", hi: "टमाटर", pic: "🍅" },
            { id: "tulsi", en: "Tulsi", hi: "तुलसी", pic: "🌿" },
            { id: "marigold", en: "Marigold", hi: "गेंदा", pic: "🌼" },
          ].map((s) => (
            <motion.button
              key={s.id}
              type="button"
              data-engine-step="seed"
              disabled={disabled}
              whileTap={{ scale: 0.92 }}
              onClick={() => advance(1, s.id)}
              className="flex min-h-[140px] min-w-[180px] flex-col items-center justify-center gap-2 rounded-[32px] border-4 border-white bg-white px-6 py-4 shadow-lg"
            >
              <ItemPicture picture={s.pic} id={s.id} size={74} />
              <span className="text-[26px] font-bold text-slate-800">
                {language === "hi" ? s.hi : s.en}
              </span>
            </motion.button>
          ))}
        </div>
      ) : step < 4 ? (
        <motion.button
          type="button"
          data-engine-step={`grow-${step}`}
          disabled={disabled}
          whileTap={{ scale: 0.92 }}
          onClick={() => advance(step + 1)}
          className={`flex min-h-[110px] items-center gap-4 rounded-full border-4 border-white bg-emerald-500 px-12 text-[32px] font-bold text-white shadow-xl ${
            hintLevel >= 2 ? "ring-6 ring-amber-300" : ""
          }`}
        >
          <ItemPicture picture={steps[step]?.pic ?? "🌱"} size={60} />
          <span>{language === "hi" ? steps[step]?.hi : steps[step]?.en}</span>
        </motion.button>
      ) : (
        <div className="flex items-center gap-3 rounded-full bg-amber-200 px-8 py-3 text-[28px] font-bold text-amber-950">
          <Sparkles className="h-7 w-7" />
          {language === "hi" ? "फूल खिल गया!" : "Bloomed!"}
        </div>
      )}
    </div>
  );
}

export function TravelEngine({
  task,
  language,
  disabled,
  onSuccess,
  onRetry,
}: EngineProps): ReactElement {
  const [stageStep, setStageStep] = useState<"pack" | "fly" | "explore" | "stamp">("pack");
  const [packed, setPacked] = useState<string[]>([]);
  const [visited, setVisited] = useState<string[]>([]);
  const destination = task.data.story?.[language] ?? "Japan";

  const packItems = task.data.items.slice(0, 4);
  const validPackItems = packItems.filter((i) => i.correct !== false);

  useEffect(() => {
    setStageStep("pack");
    setPacked([]);
    setVisited([]);
  }, [task.id]);

  return (
    <div className="flex w-full max-w-[1160px] flex-col items-center gap-6">
      <div className="flex items-center gap-4 rounded-full bg-white/92 px-8 py-3 text-[28px] font-bold text-sky-900 shadow">
        <Plane className="h-8 w-8 text-sky-500" />
        <span>{destination}</span>
      </div>

      {stageStep === "pack" && (
        <div className="flex flex-col items-center gap-5">
          <p className="rounded-2xl bg-white/90 px-6 py-2 text-[26px] font-semibold text-slate-800">
            {language === "hi"
              ? `सूटकेस पैक करें (${packed.length}/${Math.max(1, validPackItems.length)})`
              : `Pack your suitcase (${packed.length}/${Math.max(1, validPackItems.length)})`}
          </p>
          <div className="flex flex-wrap justify-center gap-5">
            {packItems.map((item) => {
              const isPacked = packed.includes(item.id);
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  data-choice-id={item.id}
                  data-correct={String(item.correct !== false)}
                  disabled={disabled || isPacked}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => {
                    if (item.correct === false) {
                      onRetry();
                      return;
                    }
                    playSfx("snap");
                    const next = [...packed, item.id];
                    setPacked(next);
                    if (next.length >= Math.max(1, validPackItems.length)) {
                      setStageStep("fly");
                      playSfx("whoosh");
                    }
                  }}
                  className={`flex min-h-[145px] min-w-[190px] flex-col items-center justify-center gap-2 rounded-[32px] border-4 p-5 shadow-lg ${
                    isPacked ? "border-emerald-400 bg-emerald-50" : "border-white bg-white"
                  }`}
                >
                  <ItemPicture picture={item.picture} id={item.id} size={74} />
                  <span className="text-[26px] font-bold text-slate-800">{item.label[language]}</span>
                </motion.button>
              );
            })}
          </div>
        </div>
      )}

      {stageStep === "fly" && (
        <div className="flex flex-col items-center gap-5 rounded-[36px] bg-sky-50 px-12 py-8 shadow-xl">
          <motion.div
            initial={{ x: -180 }}
            animate={{ x: 180 }}
            transition={{ duration: 1.3, ease: "easeInOut" }}
          >
            <ItemPicture picture="✈️" id="plane" size={96} />
          </motion.div>
          <motion.button
            type="button"
            data-engine-step="arrive"
            whileTap={{ scale: 0.94 }}
            disabled={disabled}
            onClick={() => {
              playSfx("ding");
              setStageStep("explore");
            }}
            className="min-h-[82px] rounded-full bg-emerald-500 px-10 text-[28px] font-bold text-white shadow-lg"
          >
            {language === "hi" ? "पहुँच गए! देखें" : "We arrived! Explore"}
          </motion.button>
        </div>
      )}

      {stageStep === "explore" && (
        <div className="flex flex-col items-center gap-5">
          <div className="flex flex-wrap justify-center gap-5">
            {(task.data.targets ?? packItems.slice(0, 3)).map((lm) => {
              const seen = visited.includes(lm.id);
              return (
                <motion.button
                  key={lm.id}
                  type="button"
                  data-engine-step={`landmark-${lm.id}`}
                  disabled={disabled}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => {
                    playSfx("pop");
                    speakPrompt(lm.label[language], language);
                    const next = seen ? visited : [...visited, lm.id];
                    setVisited(next);
                    if (next.length >= (task.data.targets?.length ?? 2)) {
                      setStageStep("stamp");
                    }
                  }}
                  className={`flex min-h-[150px] min-w-[210px] flex-col items-center justify-center gap-2 rounded-[32px] border-4 p-5 shadow-lg ${
                    seen ? "border-emerald-400 bg-emerald-50" : "border-white bg-white"
                  }`}
                >
                  <ItemPicture picture={lm.picture || "🏛️"} size={74} />
                  <span className="text-[26px] font-bold text-slate-800">{lm.label[language]}</span>
                </motion.button>
              );
            })}
          </div>
        </div>
      )}

      {stageStep === "stamp" && (
        <motion.button
          type="button"
          data-engine-action="complete"
          initial={{ scale: 1.25 }}
          animate={{ scale: 1 }}
          transition={MOTION_TRANSITIONS.popIn}
          disabled={disabled}
          onClick={() => {
            playSfx("snap");
            triggerHaptic("success");
            onSuccess({ destination });
          }}
          className="flex min-h-[110px] items-center gap-4 rounded-[36px] border-4 border-amber-400 bg-amber-100 px-12 text-[32px] font-bold text-amber-950 shadow-xl"
        >
          <Stamp className="h-10 w-10 text-rose-600" />
          <Check className="h-9 w-9 text-emerald-600" />
          <span>{language === "hi" ? "पासपोर्ट स्टाम्प लें!" : "Collect Passport Stamp!"}</span>
        </motion.button>
      )}
    </div>
  );
}
