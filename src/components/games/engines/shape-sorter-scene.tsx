"use client";

import { useState } from "react";
import type { ReactElement } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, Sparkles, Volume2 } from "lucide-react";
import type { ExpandedTask, PlayItem } from "@/lib/expanded-games";
import type { Language } from "@/lib/i18n";
import { MOTION_TRANSITIONS, staggerDelay, triggerHaptic } from "@/lib/motion-tokens";
import { playSfx, speakPrompt } from "@/lib/sound";
import { DraggableCard } from "@/components/games/drag-item";
import { ItemPicture } from "@/components/games/game-art";

type ShapeMeta = {
  id: string;
  color: string;
  softBg: string;
  border: string;
  pillBg: string;
  sidesEn: string;
  sidesHi: string;
  voiceEn: string;
  voiceHi: string;
  svgPath: string;
  vertices: ReadonlyArray<{ x: number; y: number }>;
  is3D?: boolean;
};

const SHAPE_META: Record<string, ShapeMeta> = {
  circle: {
    id: "circle",
    color: "#0284C7",
    softBg: "from-sky-50 via-cyan-50 to-sky-100/80",
    border: "border-sky-400",
    pillBg: "bg-sky-600 text-white",
    sidesEn: "0 corners · Curved",
    sidesHi: "0 कोने · गोल",
    voiceEn: "Circle! Round and curved with no corners.",
    voiceHi: "गोला! बिल्कुल गोल, कोई कोना नहीं।",
    svgPath: "M50 14 A36 36 0 1 1 49.99 14 Z",
    vertices: [],
  },
  square: {
    id: "square",
    color: "#E11D48",
    softBg: "from-rose-50 via-pink-50 to-rose-100/80",
    border: "border-rose-400",
    pillBg: "bg-rose-600 text-white",
    sidesEn: "4 corners · 4 equal sides",
    sidesHi: "4 कोने · 4 बराबर भुजाएँ",
    voiceEn: "Square! Four equal sides and four corners.",
    voiceHi: "वर्ग! चार बराबर भुजाएँ और चार कोने।",
    svgPath: "M18 18 H82 V82 H18 Z",
    vertices: [
      { x: 18, y: 18 },
      { x: 82, y: 18 },
      { x: 82, y: 82 },
      { x: 18, y: 82 },
    ],
  },
  triangle: {
    id: "triangle",
    color: "#D97706",
    softBg: "from-amber-50 via-yellow-50 to-amber-100/80",
    border: "border-amber-400",
    pillBg: "bg-amber-600 text-white",
    sidesEn: "3 corners · 3 sides",
    sidesHi: "3 कोने · 3 भुजाएँ",
    voiceEn: "Triangle! Three straight sides and three corners.",
    voiceHi: "त्रिभुज! तीन सीधी भुजाएँ और तीन कोने।",
    svgPath: "M50 14 L86 80 H14 Z",
    vertices: [
      { x: 50, y: 14 },
      { x: 86, y: 80 },
      { x: 14, y: 80 },
    ],
  },
  rectangle: {
    id: "rectangle",
    color: "#059669",
    softBg: "from-emerald-50 via-teal-50 to-emerald-100/80",
    border: "border-emerald-400",
    pillBg: "bg-emerald-600 text-white",
    sidesEn: "4 corners · 2 long, 2 short",
    sidesHi: "4 कोने · 2 लंबी, 2 छोटी",
    voiceEn: "Rectangle! Two long sides and two short sides.",
    voiceHi: "आयत! दो लंबी भुजाएँ और दो छोटी भुजाएँ।",
    svgPath: "M10 26 H90 V74 H10 Z",
    vertices: [
      { x: 10, y: 26 },
      { x: 90, y: 26 },
      { x: 90, y: 74 },
      { x: 10, y: 74 },
    ],
  },
  cube: {
    id: "cube",
    color: "#7C3AED",
    softBg: "from-violet-50 via-purple-50 to-violet-100/80",
    border: "border-violet-400",
    pillBg: "bg-violet-600 text-white",
    sidesEn: "3D · 6 flat square faces",
    sidesHi: "3D · 6 समतल चेहरे",
    voiceEn: "Cube! A solid box with six square faces.",
    voiceHi: "घन! छह चौकोर चेहरों वाला ठोस डिब्बा।",
    svgPath: "M50 14 L82 30 V68 L50 86 L18 68 V30 Z",
    vertices: [
      { x: 50, y: 14 },
      { x: 82, y: 30 },
      { x: 82, y: 68 },
      { x: 50, y: 86 },
      { x: 18, y: 68 },
      { x: 18, y: 30 },
    ],
    is3D: true,
  },
  sphere: {
    id: "sphere",
    color: "#EA580C",
    softBg: "from-orange-50 via-amber-50 to-orange-100/80",
    border: "border-orange-400",
    pillBg: "bg-orange-600 text-white",
    sidesEn: "3D · Rolls all around",
    sidesHi: "3D · चारों ओर लुढ़कता है",
    voiceEn: "Sphere! A solid round ball that rolls smoothly.",
    voiceHi: "ठोस गोला! गेंद जैसा गोल आकार।",
    svgPath: "M50 14 A36 36 0 1 1 49.99 14 Z",
    vertices: [],
    is3D: true,
  },
  cylinder: {
    id: "cylinder",
    color: "#0891B2",
    softBg: "from-cyan-50 via-sky-50 to-cyan-100/80",
    border: "border-cyan-400",
    pillBg: "bg-cyan-600 text-white",
    sidesEn: "3D · 2 flat round caps",
    sidesHi: "3D · 2 गोल समतल सिरे",
    voiceEn: "Cylinder! A tube shape with two round flat ends.",
    voiceHi: "बेलन! दो गोल सिरों वाली आकृति।",
    svgPath: "M24 26 A26 10 0 0 1 76 26 V74 A26 10 0 0 1 24 74 Z",
    vertices: [],
    is3D: true,
  },
  cone: {
    id: "cone",
    color: "#DB2777",
    softBg: "from-pink-50 via-rose-50 to-pink-100/80",
    border: "border-pink-400",
    pillBg: "bg-pink-600 text-white",
    sidesEn: "3D · 1 pointy tip",
    sidesHi: "3D · 1 नुकीली चोटी",
    voiceEn: "Cone! Round at the bottom and pointy at the top.",
    voiceHi: "शंकु! नीचे से गोल और ऊपर से नुकीला।",
    svgPath: "M50 12 L82 76 A32 10 0 0 1 18 76 Z",
    vertices: [{ x: 50, y: 12 }],
    is3D: true,
  },
};

function ShapeGeometryGlyph({
  meta,
  active,
  filled,
  size = 104,
}: {
  meta: ShapeMeta;
  active: boolean;
  filled: boolean;
  size?: number;
}): ReactElement {
  const reduce = useReducedMotion();

  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className="overflow-visible select-none">
      {/* Subtle Montessori wood-inset recess shadow */}
      <path
        d={meta.svgPath}
        fill={filled ? meta.color : `${meta.color}1C`}
        stroke={meta.color}
        strokeWidth={filled ? 4 : 5}
        strokeDasharray={filled ? undefined : active ? "10 6" : "6 6"}
        strokeLinejoin="round"
        strokeLinecap="round"
      />

      {/* Animated tracing perimeter highlight when hovered / selected */}
      {active && !filled && !reduce && (
        <motion.path
          d={meta.svgPath}
          fill="none"
          stroke={meta.color}
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0, opacity: 0.9 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 1.0, repeat: Infinity, ease: "easeInOut" }}
        />
      )}

      {/* 3D shading details */}
      {meta.id === "cube" && (
        <path
          d="M18 30 L50 46 L82 30 M50 46 V86"
          fill="none"
          stroke={filled ? "#FFFFFF" : meta.color}
          strokeWidth="3"
          opacity={filled ? 0.65 : 0.45}
        />
      )}
      {meta.id === "sphere" && (
        <>
          <ellipse
            cx="50"
            cy="50"
            rx="34"
            ry="11"
            fill="none"
            stroke={filled ? "#FFFFFF" : meta.color}
            strokeWidth="2.5"
            strokeDasharray="4 4"
            opacity={filled ? 0.6 : 0.45}
          />
          <ellipse cx="38" cy="34" rx="10" ry="6" transform="rotate(-28 38 34)" fill="#FFFFFF" opacity="0.5" />
        </>
      )}
      {meta.id === "cylinder" && (
        <ellipse
          cx="50"
          cy="26"
          rx="26"
          ry="10"
          fill={filled ? "#FFFFFF" : `${meta.color}30`}
          opacity={filled ? 0.28 : 1}
          stroke={filled ? "#FFFFFF" : meta.color}
          strokeWidth="2.5"
        />
      )}

      {/* Sequential glowing vertex / corner dots (Montessori Geometry!) */}
      {meta.vertices.map((pt, idx) => (
        <motion.circle
          key={`${meta.id}-v-${idx}`}
          cx={pt.x}
          cy={pt.y}
          r={active || filled ? 6.5 : 4.5}
          fill={filled ? "#FDE047" : "#FFFFFF"}
          stroke={meta.color}
          strokeWidth="2.8"
          animate={
            active && !reduce
              ? { scale: [1, 1.45, 1], opacity: [0.85, 1, 0.85] }
              : { scale: 1, opacity: 1 }
          }
          transition={{ duration: 0.9, repeat: active ? Infinity : 0, delay: idx * 0.16 }}
        />
      ))}

      {/* Soft specular sheen when matched */}
      {filled && (
        <circle cx="38" cy="36" r="6" fill="#FFFFFF" opacity="0.35" />
      )}
    </svg>
  );
}

const ITEM_CARD_TINTS = [
  "border-sky-400 bg-gradient-to-b from-sky-50 to-white shadow-[0_7px_0_rgba(14,165,233,0.24)]",
  "border-amber-400 bg-gradient-to-b from-amber-50 to-white shadow-[0_7px_0_rgba(245,158,11,0.24)]",
  "border-rose-400 bg-gradient-to-b from-rose-50 to-white shadow-[0_7px_0_rgba(244,63,94,0.24)]",
  "border-emerald-400 bg-gradient-to-b from-emerald-50 to-white shadow-[0_7px_0_rgba(16,185,129,0.24)]",
] as const;

export function ShapeSorterScene({
  task,
  language,
  disabled,
  hintLevel,
  scale,
  doneIds,
  selected,
  hoverTarget,
  onSelect,
  onHoverTargetChange,
  onAttemptPlace,
}: {
  task: ExpandedTask;
  language: Language;
  disabled: boolean;
  hintLevel: number;
  scale: number;
  doneIds: readonly string[];
  selected: string | null;
  hoverTarget: string | null;
  onSelect: (id: string | null) => void;
  onHoverTargetChange: (targetId: string | null) => void;
  onAttemptPlace: (itemId: string, targetId: string | null) => boolean;
}): ReactElement {
  const reduce = useReducedMotion();
  const [burstTarget, setBurstTarget] = useState<string | null>(null);
  const [wobbleTarget, setWobbleTarget] = useState<string | null>(null);
  const [hintToast, setHintToast] = useState<string>("");

  const targets = task.data.targets ?? [];
  const wanted = task.data.targetCount ?? task.data.items.filter((i) => i.target !== "unused").length;

  function tryPlace(itemId: string, targetId: string | null): boolean {
    if (!targetId) return false;
    const item = task.data.items.find((x) => x.id === itemId);
    const meta = SHAPE_META[targetId];
    const ok = onAttemptPlace(itemId, targetId);
    if (ok) {
      setBurstTarget(targetId);
      setHintToast(
        language === "hi"
          ? `शाबाश! ${meta?.sidesHi ?? ""}`
          : `Awesome! ${meta?.sidesEn ?? ""}`,
      );
      setTimeout(() => setBurstTarget(null), 900);
      playSfx("snap");
      triggerHaptic("snap");
    } else if (item && meta) {
      setWobbleTarget(targetId);
      setHintToast(
        language === "hi"
          ? `कोने गिनो और दोबारा कोशिश करो!`
          : `Count the corners — try another tray!`,
      );
      setTimeout(() => setWobbleTarget(null), 480);
    }
    return ok;
  }

  return (
    <div className="flex w-full max-w-[1320px] flex-col items-center gap-6 rounded-[40px] border-4 border-amber-200/90 bg-gradient-to-b from-amber-50/95 via-orange-50/75 to-amber-100/90 p-5 shadow-[0_14px_30px_rgba(180,83,9,0.14)] sm:p-7">
      {/* Friendly Montessori Progress & Live Geometry Hint Bar */}
      <div className="flex w-full flex-wrap items-center justify-between gap-3 rounded-full border-2 border-white bg-white/85 px-5 py-2 shadow-xs">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-amber-500" />
          <span className="ww-display text-lg font-bold text-slate-800">
            {hintToast ||
              (language === "hi"
                ? "आकृति के कोने गिनो और सही खाने में रखो!"
                : "Count the corners & sides — drop into the matching tray!")}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {Array.from({ length: wanted }, (_, i) => (
            <motion.span
              key={`slot-dot-${i}`}
              animate={{ scale: i < doneIds.length ? [1, 1.3, 1] : 1 }}
              transition={{ duration: 0.3 }}
              className={`h-4 w-4 rounded-full border-2 ${
                i < doneIds.length
                  ? "border-emerald-600 bg-emerald-400"
                  : "border-slate-300 bg-slate-100"
              }`}
            />
          ))}
          <span className="ml-1 text-base font-extrabold text-slate-700">
            {doneIds.length}/{wanted}
          </span>
        </div>
      </div>

      {/* Draggable / Tappable Real-World Object Pieces */}
      <div className="flex flex-wrap items-center justify-center gap-5">
        {task.data.items.map((item: PlayItem, idx: number) => {
          const isPlaced = doneIds.includes(item.id);
          const hintGlow =
            hintLevel >= 2 && !isPlaced && item.target === targets[0]?.id;
          const tint = ITEM_CARD_TINTS[idx % ITEM_CARD_TINTS.length] ?? ITEM_CARD_TINTS[0];
          const targetMeta = item.target ? SHAPE_META[item.target] : undefined;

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
                onSelect(selected === id ? null : id);
                speakPrompt(
                  `${item.label[language]}. ${
                    targetMeta
                      ? language === "hi"
                        ? targetMeta.voiceHi
                        : targetMeta.voiceEn
                      : ""
                  }`,
                  language,
                );
              }}
              onDropTarget={tryPlace}
              onHoverTargetChange={onHoverTargetChange}
              className={`relative flex min-w-[185px] flex-col items-center gap-2 rounded-[30px] border-[4px] px-5 py-4 transition-all ${tint}`}
            >
              <span className="flex h-[98px] w-[98px] items-center justify-center rounded-full bg-white/80 shadow-inner">
                <ItemPicture
                  picture={item.picture}
                  id={item.id}
                  label={item.label[language]}
                  size={84}
                />
              </span>
              <span
                className={`font-extrabold text-slate-900 ${
                  language === "hi" ? "font-hindi text-[26px]" : "ww-display text-[25px]"
                }`}
              >
                {isPlaced ? `✓ ${item.label[language]}` : item.label[language]}
              </span>
              {selected === item.id && (
                <span className="rounded-full bg-sky-600 px-3 py-0.5 text-xs font-bold text-white">
                  {language === "hi" ? "अब खाना चुनें!" : "Now tap the matching tray!"}
                </span>
              )}
            </DraggableCard>
          );
        })}
      </div>

      {/* Montessori Recessed Wooden Shape-Sorter Trays */}
      <div className="grid w-full gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {targets.map((target, idx) => {
          const meta = SHAPE_META[target.id] ?? SHAPE_META["circle"]!;
          const placedHere = task.data.items.filter(
            (i) => i.target === target.id && doneIds.includes(i.id),
          );
          const isFilled = placedHere.length > 0;
          const isHovered = hoverTarget === target.id;
          const validSelected =
            selected !== null &&
            task.data.items.find((x) => x.id === selected)?.target === target.id;
          const isBursting = burstTarget === target.id;
          const isWobbling = wobbleTarget === target.id;

          return (
            <motion.button
              key={target.id}
              type="button"
              data-drop-target={target.id}
              disabled={disabled}
              aria-label={`Drop in ${target.label[language]}`}
              initial={reduce ? false : { opacity: 0, y: 14 }}
              animate={
                isWobbling && !reduce
                  ? { opacity: 1, y: 0, x: [0, -10, 10, -6, 6, 0] }
                  : isBursting && !reduce
                    ? { opacity: 1, y: 0, scale: [1, 1.09, 0.96, 1.02, 1] }
                    : { opacity: 1, y: 0, scale: isHovered || validSelected ? 1.04 : 1 }
              }
              transition={{ ...MOTION_TRANSITIONS.popIn, delay: staggerDelay(idx) }}
              whileTap={disabled ? {} : { scale: 0.95 }}
              onClick={() => {
                if (selected) {
                  tryPlace(selected, target.id);
                } else {
                  playSfx("tap");
                  speakPrompt(language === "hi" ? meta.voiceHi : meta.voiceEn, language);
                }
              }}
              className={`relative flex min-h-[250px] flex-col items-center justify-between gap-2 overflow-hidden rounded-[34px] border-[5px] bg-gradient-to-b p-5 shadow-lg transition-all ${
                meta.softBg
              } ${
                isHovered || validSelected
                  ? "border-emerald-500 ring-6 ring-emerald-300/70"
                  : isWobbling
                    ? "border-orange-400 ring-6 ring-orange-200/80"
                    : meta.border
              }`}
            >
              {/* Starburst confetti pop on correct placement */}
              <AnimatePresence>
                {isBursting && !reduce && (
                  <motion.div
                    initial={{ opacity: 1, scale: 0.4 }}
                    animate={{ opacity: 0, scale: 1.8 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.7 }}
                    className="pointer-events-none absolute inset-0 flex items-center justify-center"
                  >
                    <span className="h-28 w-28 rounded-full border-8 border-amber-300/80" />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Speak shape property hint */}
              <span
                role="button"
                tabIndex={-1}
                aria-label={`Hear properties of ${target.label.en}`}
                onClick={(e) => {
                  e.stopPropagation();
                  speakPrompt(language === "hi" ? meta.voiceHi : meta.voiceEn, language);
                }}
                className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-slate-700 shadow-xs hover:scale-105"
              >
                <Volume2 className="h-4 w-4" />
              </span>

              {/* Placed checkmark stamp */}
              {isFilled && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute left-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500 text-white shadow"
                >
                  <Check className="h-5 w-5 stroke-[3]" />
                </motion.span>
              )}

              {/* Montessori Inset Shape with Animated Vertices & Perimeter */}
              <div className="relative flex h-[120px] w-[120px] items-center justify-center">
                <ShapeGeometryGlyph
                  meta={meta}
                  active={Boolean(isHovered || validSelected || hintLevel >= 2)}
                  filled={isFilled}
                  size={114}
                />
                {isFilled && placedHere[0] && (
                  <motion.div
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/90 shadow-md">
                      <ItemPicture
                        picture={placedHere[0].picture}
                        id={placedHere[0].id}
                        size={48}
                      />
                    </span>
                  </motion.div>
                )}
              </div>

              <div className="space-y-1 text-center">
                <p
                  className={`font-extrabold text-slate-900 ${
                    language === "hi" ? "font-hindi text-[27px]" : "ww-display text-[26px]"
                  }`}
                >
                  {target.label[language]}
                </p>
                <span
                  className={`inline-block rounded-full px-3.5 py-1 text-xs font-extrabold tracking-wide shadow-xs ${meta.pillBg}`}
                >
                  {language === "hi" ? meta.sidesHi : meta.sidesEn}
                </span>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
