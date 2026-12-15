"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactElement } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Check, Play, RotateCcw, Sparkles, Volume2 } from "lucide-react";
import type { ExpandedTask } from "@/lib/expanded-games";
import type { Language } from "@/lib/i18n";
import { MOTION_TRANSITIONS, triggerHaptic } from "@/lib/motion-tokens";
import { playSfx, speakPrompt } from "@/lib/sound";
import type { StageDimensions } from "@/lib/stage-layout";
import {
  evaluateTrace,
  getTracingGuideMeta,
  isDevanagariText,
  TRACE_STROKES,
  type TraceFailReason,
  type TracePoint,
} from "@/lib/tracing";

const CANVAS_W = 600;
const CANVAS_H = 600;
const HINDI_FONT_STACK =
  '"Noto Sans Devanagari", "Nirmala UI", "Mangal", "Kohinoor Devanagari", sans-serif';

/**
 * Computes Hindi font specification scaled proportionally to single akshar vs 2-3 letter words.
 */
function getHindiFontSpec(text: string): string {
  const chars = Array.from(text.trim());
  const fontSize = chars.length >= 3 ? 210 : chars.length === 2 ? 264 : 368;
  return `700 ${fontSize}px ${HINDI_FONT_STACK}`;
}

/**
 * Orders Devanagari glyph checkpoints in authentic pedagogical stroke order:
 * 1) Core body curves top-to-bottom  2) Right standing stem (Khadi Rekha)  3) Top bar (Shirorekha) last.
 */
function buildDevanagariPedagogicalTrail(checkpoints: readonly TracePoint[]): TracePoint[] {
  if (checkpoints.length <= 2) return [...checkpoints];
  const minY = Math.min(...checkpoints.map((p) => p.y));
  const maxX = Math.max(...checkpoints.map((p) => p.x));
  const shirorekhaCutoffY = minY + 26;
  const stemCutoffX = maxX - 32;

  const shirorekha = checkpoints
    .filter((p) => p.y <= shirorekhaCutoffY)
    .sort((a, b) => a.x - b.x);
  const stem = checkpoints
    .filter((p) => p.y > shirorekhaCutoffY && p.x >= stemCutoffX)
    .sort((a, b) => a.y - b.y);
  const body = checkpoints
    .filter((p) => p.y > shirorekhaCutoffY && p.x < stemCutoffX)
    .sort((a, b) => a.y - b.y || a.x - b.x);

  return [...body, ...stem, ...shirorekha].slice(0, 18);
}

/**
 * Renders the textbook grooved guide track onto `guideCanvas`, builds the padded magnetic
 * stencil silhouette onto `maskCanvas`, and extracts pixel-accurate checkpoints directly
 * from the rendered glyph so visual guide, animation, and touch detection never diverge.
 */
function buildGrooveAndMask(input: {
  guideCanvas: HTMLCanvasElement;
  maskCanvas: HTMLCanvasElement;
  guideSvg: SVGSVGElement | null;
  character: string;
  isHindiGlyph: boolean;
  strokes: readonly string[];
  level: number;
  freeMode: boolean;
  coveredSet?: ReadonlySet<number>;
  existingCheckpoints?: readonly TracePoint[];
}): {
  points: TracePoint[];
  checkpoints: TracePoint[];
  starts: TracePoint[];
  trail: TracePoint[];
} {
  const gCtx = input.guideCanvas.getContext("2d");
  const mCtx = input.maskCanvas.getContext("2d");
  if (!gCtx || !mCtx) {
    return { points: [], checkpoints: [], starts: [], trail: [] };
  }

  let pts: TracePoint[] = [];
  let checkpoints: TracePoint[] = input.existingCheckpoints ? [...input.existingCheckpoints] : [];
  let starts: TracePoint[] = [];
  let trail: TracePoint[] = [];

  if (input.isHindiGlyph && input.character.trim()) {
    const clean = input.character.trim();
    const fontSpec = getHindiFontSpec(clean);

    // 1. Sample interior glyph points from tight fill
    if (!input.existingCheckpoints) {
      gCtx.clearRect(0, 0, CANVAS_W, CANVAS_H);
      gCtx.save();
      gCtx.font = fontSpec;
      gCtx.textAlign = "center";
      gCtx.textBaseline = "middle";
      gCtx.fillStyle = "#000000";
      gCtx.fillText(clean, 300, 324);
      gCtx.restore();

      const img = gCtx.getImageData(0, 0, CANVAS_W, CANVAS_H).data;
      for (let py = 20; py < 580; py += 14) {
        for (let px = 20; px < 580; px += 14) {
          const alpha = img[(py * CANVAS_W + px) * 4 + 3] ?? 0;
          if (alpha > 60) pts.push({ x: px / 2, y: py / 2 });
        }
      }

      checkpoints = [];
      for (const p of pts) {
        if (checkpoints.every((c) => Math.hypot(c.x - p.x, c.y - p.y) >= 24)) {
          checkpoints.push(p);
        }
      }
    } else {
      pts = [...checkpoints];
    }

    // 2. Build generous magnetic stencil groove mask on offscreen maskCanvas
    mCtx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    mCtx.save();
    mCtx.font = fontSpec;
    mCtx.textAlign = "center";
    mCtx.textBaseline = "middle";
    mCtx.lineJoin = "round";
    mCtx.lineCap = "round";
    mCtx.lineWidth = input.level === 1 ? 26 : 18;
    mCtx.strokeStyle = "#000000";
    mCtx.strokeText(clean, 300, 324);
    mCtx.fillStyle = "#000000";
    mCtx.fillText(clean, 300, 324);
    mCtx.restore();

    // 3. Draw crisp Devanagari workbook lines + grooved track on guideCanvas
    gCtx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    gCtx.save();
    gCtx.strokeStyle = "#E0F2FE";
    gCtx.lineWidth = 4;
    gCtx.setLineDash([12, 12]);
    gCtx.beginPath();
    gCtx.moveTo(40, 200);
    gCtx.lineTo(560, 200);
    gCtx.moveTo(40, 440);
    gCtx.lineTo(560, 440);
    gCtx.stroke();
    gCtx.restore();

    // Soft sky recessed track + dotted center border
    gCtx.save();
    gCtx.font = fontSpec;
    gCtx.textAlign = "center";
    gCtx.textBaseline = "middle";
    gCtx.fillStyle = input.level === 3 ? "rgba(186, 230, 253, 0.28)" : "rgba(186, 230, 253, 0.52)";
    gCtx.fillText(clean, 300, 324);

    gCtx.lineWidth = input.level === 3 ? 3 : 5;
    gCtx.strokeStyle = input.level === 3 ? "rgba(2, 132, 199, 0.35)" : "rgba(2, 132, 199, 0.72)";
    gCtx.setLineDash(input.level === 3 ? [] : [10, 8]);
    gCtx.strokeText(clean, 300, 324);
    gCtx.restore();

    if (checkpoints.length > 0 && input.level <= 2) {
      gCtx.save();
      checkpoints.forEach((cp, idx) => {
        const hit = input.coveredSet?.has(idx) ?? false;
        gCtx.beginPath();
        gCtx.arc(cp.x * 2, cp.y * 2, hit ? 8 : 5, 0, Math.PI * 2);
        gCtx.fillStyle = hit ? "rgba(16, 185, 129, 0.85)" : "rgba(2, 132, 199, 0.38)";
        gCtx.fill();
      });
      gCtx.restore();
    }

    trail = buildDevanagariPedagogicalTrail(checkpoints);
    const bodyStart = trail[0] ?? checkpoints[0] ?? { x: 95, y: 120 };
    starts = [bodyStart];
    return { points: pts, checkpoints, starts, trail };
  }

  // Non-Hindi (English, Numbers, Shapes, Pre-writing): clear guideCanvas & build SVG stencil mask
  gCtx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  mCtx.clearRect(0, 0, CANVAS_W, CANVAS_H);

  if (input.freeMode) {
    mCtx.fillStyle = "#000000";
    mCtx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  } else {
    mCtx.save();
    mCtx.scale(2, 2);
    mCtx.lineCap = "round";
    mCtx.lineJoin = "round";
    mCtx.lineWidth = input.level === 1 ? 52 : input.level === 2 ? 40 : 30;
    mCtx.strokeStyle = "#000000";
    for (const d of input.strokes) {
      if (typeof Path2D !== "undefined") {
        mCtx.stroke(new Path2D(d));
      }
    }
    mCtx.restore();
  }

  const paths = Array.from(
    input.guideSvg?.querySelectorAll<SVGPathElement>("path[data-guide]") ?? [],
  );
  pts = paths.flatMap((path) => {
    try {
      const len = path.getTotalLength();
      return Array.from({ length: Math.max(2, Math.ceil(len / 6)) }, (_, i) =>
        path.getPointAtLength(Math.min(len, i * 6)),
      );
    } catch {
      return [];
    }
  });
  checkpoints = [];
  for (const p of pts) {
    if (checkpoints.every((c) => Math.hypot(c.x - p.x, c.y - p.y) >= 24)) {
      checkpoints.push(p);
    }
  }
  starts = paths.map((p) => {
    try {
      return p.getPointAtLength(0);
    } catch {
      return { x: 150, y: 150 };
    }
  });

  return { points: pts, checkpoints, starts, trail: [] };
}

export function TraceEngine({
  task,
  language,
  disabled,
  hintLevel = 0,
  stage,
  onSuccess,
  onRetry,
}: {
  task: ExpandedTask;
  language: Language;
  disabled: boolean;
  hintLevel?: number;
  stage?: StageDimensions;
  onSuccess: (metrics: Record<string, number | string>) => void;
  onRetry: () => void;
}): ReactElement {
  const reduce = useReducedMotion();
  const guideCanvas = useRef<HTMLCanvasElement>(null);
  const fillCanvas = useRef<HTMLCanvasElement>(null);
  const pointerCanvas = useRef<HTMLCanvasElement>(null);
  const maskCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const scratchCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const guideSvg = useRef<SVGSVGElement>(null);

  const guidePointsRef = useRef<TracePoint[]>([]);
  const checkpointsRef = useRef<TracePoint[]>([]);
  const coveredSetRef = useRef<Set<number>>(new Set());
  const ink = useRef<TracePoint[]>([]);
  const drawing = useRef(false);
  const activePointer = useRef<number | null>(null);

  const [replay, setReplay] = useState(0);
  const [starts, setStarts] = useState<TracePoint[]>([]);
  const [hindiTrail, setHindiTrail] = useState<TracePoint[]>([]);
  const [coveragePct, setCoveragePct] = useState(0);
  const [hasInk, setHasInk] = useState(false);
  const [wobble, setWobble] = useState(false);
  const [liveOffPath, setLiveOffPath] = useState(false);
  const [traceFeedback, setTraceFeedback] = useState<{
    reason: TraceFailReason;
    en: string;
    hi: string;
  } | null>(null);

  const character = task.data.character ?? "";
  const isHindiGlyph = isDevanagariText(character);
  const speechLang: Language = isHindiGlyph ? "hi" : language;
  const guideMeta = useMemo(() => getTracingGuideMeta(character), [character]);
  const isPortrait = stage?.orientation === "portrait";
  const boardSize = isPortrait ? 560 : 460;
  const strokes = useMemo(
    () => (task.data.strokes?.length ? task.data.strokes : (TRACE_STROKES[character] ?? [])),
    [task.data.strokes, character],
  );

  // Lazy-create offscreen stencil canvases once on client
  function getScratchAndMask(): { mask: HTMLCanvasElement; scratch: HTMLCanvasElement } | null {
    if (typeof document === "undefined") return null;
    if (!maskCanvasRef.current) {
      const m = document.createElement("canvas");
      m.width = CANVAS_W;
      m.height = CANVAS_H;
      maskCanvasRef.current = m;
    }
    if (!scratchCanvasRef.current) {
      const s = document.createElement("canvas");
      s.width = CANVAS_W;
      s.height = CANVAS_H;
      scratchCanvasRef.current = s;
    }
    return { mask: maskCanvasRef.current, scratch: scratchCanvasRef.current };
  }

  // Initialize guides cleanly on new task without wiping child ink if font resolves slightly later
  useEffect(() => {
    let active = true;
    const isInitialTask = true;
    if (isInitialTask) {
      setTraceFeedback(null);
      setLiveOffPath(false);
      setCoveragePct(0);
      coveredSetRef.current = new Set();
      fillCanvas.current?.getContext("2d")?.clearRect(0, 0, CANVAS_W, CANVAS_H);
      pointerCanvas.current?.getContext("2d")?.clearRect(0, 0, CANVAS_W, CANVAS_H);
      scratchCanvasRef.current?.getContext("2d")?.clearRect(0, 0, CANVAS_W, CANVAS_H);
      ink.current = [];
      setHasInk(false);
    }

    const syncGuides = (preserveProgress: boolean) => {
      if (!active || !guideCanvas.current) return;
      const offscreens = getScratchAndMask();
      if (!offscreens) return;
      const built = buildGrooveAndMask({
        guideCanvas: guideCanvas.current,
        maskCanvas: offscreens.mask,
        guideSvg: guideSvg.current,
        character,
        isHindiGlyph,
        strokes,
        level: task.level,
        freeMode: Boolean(task.data.free),
        ...(preserveProgress ? { coveredSet: coveredSetRef.current } : {}),
      });
      guidePointsRef.current = built.points;
      checkpointsRef.current = built.checkpoints;
      setStarts(built.starts);
      setHindiTrail(built.trail);
    };

    syncGuides(false);
    if (typeof document !== "undefined" && document.fonts?.ready) {
      void document.fonts.ready.then(() => syncGuides(true)).catch(() => {});
    }
    return () => {
      active = false;
    };
  }, [task.id, task.level, task.data.free, character, isHindiGlyph, strokes]);

  // Hint level 3: auto-replay animated stroke guide
  useEffect(() => {
    if (hintLevel >= 3 && !disabled) {
      setReplay((v) => v + 1);
    }
  }, [hintLevel, disabled]);

  function clear() {
    if (disabled) return;
    fillCanvas.current?.getContext("2d")?.clearRect(0, 0, CANVAS_W, CANVAS_H);
    pointerCanvas.current?.getContext("2d")?.clearRect(0, 0, CANVAS_W, CANVAS_H);
    scratchCanvasRef.current?.getContext("2d")?.clearRect(0, 0, CANVAS_W, CANVAS_H);
    ink.current = [];
    coveredSetRef.current = new Set();
    setCoveragePct(0);
    setHasInk(false);
    setLiveOffPath(false);
    setTraceFeedback(null);
    const offscreens = getScratchAndMask();
    if (isHindiGlyph && character && guideCanvas.current && offscreens) {
      buildGrooveAndMask({
        guideCanvas: guideCanvas.current,
        maskCanvas: offscreens.mask,
        guideSvg: guideSvg.current,
        character,
        isHindiGlyph,
        strokes,
        level: task.level,
        freeMode: Boolean(task.data.free),
        coveredSet: coveredSetRef.current,
        existingCheckpoints: checkpointsRef.current,
      });
    }
    playSfx("tap");
  }

  function point(e: React.PointerEvent<HTMLCanvasElement>): TracePoint {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(300, ((e.clientX - rect.left) * 300) / Math.max(1, rect.width))),
      y: Math.max(0, Math.min(300, ((e.clientY - rect.top) * 300) / Math.max(1, rect.height))),
    };
  }

  function isPointNearGuide(p: TracePoint): boolean {
    if (task.data.free || guidePointsRef.current.length === 0) return true;
    const tolerance = task.level === 1 ? 58 : task.level === 2 ? 46 : 36;
    return guidePointsRef.current.some((g) => Math.hypot(g.x - p.x, g.y - p.y) <= tolerance);
  }

  function recordPointsAndCheckpoints(from: TracePoint, to: TracePoint) {
    const dist = Math.hypot(to.x - from.x, to.y - from.y);
    const steps = Math.max(1, Math.min(20, Math.ceil(dist / 6)));
    const cpTol = task.level === 1 ? 48 : task.level === 2 ? 38 : 30;
    let newlyHit = false;

    for (let s = 1; s <= steps; s += 1) {
      const pt: TracePoint = {
        x: from.x + ((to.x - from.x) * s) / steps,
        y: from.y + ((to.y - from.y) * s) / steps,
      };
      ink.current.push(pt);
      checkpointsRef.current.forEach((cp, idx) => {
        if (!coveredSetRef.current.has(idx) && Math.hypot(cp.x - pt.x, cp.y - pt.y) <= cpTol) {
          coveredSetRef.current.add(idx);
          newlyHit = true;
        }
      });
    }

    if (checkpointsRef.current.length > 0 && newlyHit) {
      const pct = Math.min(
        100,
        Math.round((coveredSetRef.current.size / checkpointsRef.current.length) * 100),
      );
      setCoveragePct(pct);
      const offscreens = getScratchAndMask();
      if (isHindiGlyph && character && guideCanvas.current && offscreens) {
        buildGrooveAndMask({
          guideCanvas: guideCanvas.current,
          maskCanvas: offscreens.mask,
          guideSvg: guideSvg.current,
          character,
          isHindiGlyph,
          strokes,
          level: task.level,
          freeMode: Boolean(task.data.free),
          coveredSet: coveredSetRef.current,
          existingCheckpoints: checkpointsRef.current,
        });
      }
    }
  }

  function paintGrooveFillSegment(from: TracePoint, to: TracePoint, onPath: boolean) {
    const fCtx = fillCanvas.current?.getContext("2d");
    const pCtx = pointerCanvas.current?.getContext("2d");
    const offscreens = getScratchAndMask();
    if (!fCtx || !offscreens) return;

    const sCtx = offscreens.scratch.getContext("2d");
    if (!sCtx) return;

    // 1. Paint thick glossy gradient stroke onto unclipped scratch canvas whenever inside forgiving groove
    if (onPath || task.data.free) {
      sCtx.save();
      sCtx.strokeStyle = task.data.free ? "#0284C7" : "#0EA5E9";
      sCtx.lineWidth = task.data.free ? 24 : 56;
      sCtx.lineCap = "round";
      sCtx.lineJoin = "round";
      sCtx.beginPath();
      sCtx.moveTo(from.x * 2, from.y * 2);
      sCtx.lineTo(to.x * 2, to.y * 2);
      sCtx.stroke();
      sCtx.restore();

      // Composite stencil-clipped letter fill cleanly onto visible fillCanvas
      fCtx.save();
      fCtx.clearRect(0, 0, CANVAS_W, CANVAS_H);
      fCtx.drawImage(offscreens.scratch, 0, 0);
      if (!task.data.free) {
        fCtx.globalCompositeOperation = "destination-in";
        fCtx.drawImage(offscreens.mask, 0, 0);
      }
      fCtx.restore();
    }

    // 2. Render gentle responsive finger-tip cursor & light trace feedback
    if (pCtx) {
      pCtx.clearRect(0, 0, CANVAS_W, CANVAS_H);
      pCtx.save();
      pCtx.beginPath();
      pCtx.arc(to.x * 2, to.y * 2, 16, 0, Math.PI * 2);
      pCtx.fillStyle = onPath ? "rgba(16, 185, 129, 0.55)" : "rgba(245, 158, 11, 0.6)";
      pCtx.fill();
      pCtx.lineWidth = 4;
      pCtx.strokeStyle = "#FFFFFF";
      pCtx.stroke();
      pCtx.restore();
    }
  }

  function draw(e: React.PointerEvent<HTMLCanvasElement>) {
    if (disabled || !drawing.current || activePointer.current !== e.pointerId) return;
    const p = point(e);
    const onPath = isPointNearGuide(p);
    setLiveOffPath(!onPath);
    const prev = ink.current[ink.current.length - 1] ?? p;
    paintGrooveFillSegment(prev, p, onPath);
    recordPointsAndCheckpoints(prev, p);
    setHasInk(true);
  }

  function finish() {
    if (disabled) return;
    const samples =
      guidePointsRef.current.length > 0
        ? guidePointsRef.current
        : Array.from(
            guideSvg.current?.querySelectorAll<SVGPathElement>("path[data-guide]") ?? [],
          ).flatMap((path) => {
            const len = path.getTotalLength();
            return Array.from({ length: Math.max(2, Math.ceil(len / 6)) }, (_, i) =>
              path.getPointAtLength(Math.min(len, i * 6)),
            );
          });

    const result = evaluateTrace(samples, ink.current, task.level);
    const cpCoverage =
      checkpointsRef.current.length > 0
        ? coveredSetRef.current.size / checkpointsRef.current.length
        : 0;
    const checkpointOk =
      cpCoverage >= (task.level === 1 ? 0.35 : 0.45) && result.reason !== "off-path";
    const accepted = task.data.free ? ink.current.length >= 10 : result.accepted || checkpointOk;

    if (accepted) {
      setTraceFeedback(null);
      setLiveOffPath(false);
      playSfx("snap");
      triggerHaptic("success");
      onSuccess({
        coverage: Math.max(result.coverage, coveragePct),
        accuracy: result.accuracy,
        character: character || "pattern",
        level: task.level,
      });
    } else {
      const feedback =
        result.reason === "off-path"
          ? {
              reason: result.reason,
              en: "Oops, trace gently inside the blue letter groove!",
              hi: "धीरे से नीले अक्षर के अंदर ही उँगली चलाओ!",
            }
          : result.reason === "missed-parts"
            ? {
                reason: result.reason,
                en: "Good start! Trace the rest of the letter before pressing Done.",
                hi: "बहुत अच्छे! अक्षर के बाकी बचे हिस्सों को भी रंग दो।",
              }
            : {
                reason: result.reason,
                en: "Trace along the glowing path before pressing Done!",
                hi: "‘हो गया’ दबाने से पहले अक्षर के ऊपर चलाओ!",
              };

      setTraceFeedback(feedback);
      setWobble(true);
      setTimeout(() => setWobble(false), 450);
      setReplay((v) => v + 1);
      playSfx("oops");
      speakPrompt(speechLang === "hi" ? feedback.hi : feedback.en, speechLang);
      onRetry();
    }
  }

  const readyToFinish = hasInk && (task.data.free || coveragePct >= (task.level === 1 ? 35 : 45));

  return (
    <div className="flex w-full flex-col items-center gap-3">
      {/* Top Info Pill: Word Card + Live Completion Bar + Guidance */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        {character && (
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() =>
              speakPrompt(
                speechLang === "hi" ? guideMeta.spokenHi : guideMeta.spokenEn,
                speechLang,
              )
            }
            className="flex items-center gap-3 rounded-full border-3 border-sky-200 bg-white/95 px-6 py-2 shadow-sm hover:border-sky-400"
          >
            <span className="text-[32px]" aria-hidden="true">{guideMeta.icon}</span>
            <span
              className={`font-bold text-slate-900 ${
                isHindiGlyph || language === "hi" ? "font-hindi text-[28px]" : "text-[26px]"
              }`}
            >
              {isHindiGlyph ? guideMeta.wordHi : language === "hi" ? guideMeta.wordHi : guideMeta.wordEn}
            </span>
            <Volume2 className="h-6 w-6 text-sky-600" />
          </motion.button>
        )}

        {!task.data.free && (
          <div className="flex items-center gap-2 rounded-full border-2 border-emerald-200 bg-white/95 px-4 py-1.5 shadow-xs">
            <Sparkles className={`h-5 w-5 ${readyToFinish ? "text-emerald-500" : "text-sky-500"}`} />
            <div className="h-3 w-28 overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all duration-150 ${
                  readyToFinish ? "bg-emerald-500" : "bg-sky-500"
                }`}
                style={{ width: `${coveragePct}%` }}
              />
            </div>
            <span className="text-[18px] font-bold text-slate-700">
              {readyToFinish
                ? speechLang === "hi"
                  ? "तैयार!"
                  : "Ready!"
                : `${coveragePct}%`}
            </span>
          </div>
        )}

        {(traceFeedback || liveOffPath) && (
          <div
            role="status"
            className="rounded-full border-2 border-amber-300 bg-amber-50 px-6 py-2 text-[22px] font-bold text-amber-950 shadow-sm"
          >
            {liveOffPath
              ? speechLang === "hi"
                ? "नीले अक्षर के अंदर चलाओ!"
                : "Stay inside the letter groove!"
              : speechLang === "hi"
                ? traceFeedback?.hi
                : traceFeedback?.en}
          </div>
        )}
      </div>

      <div
        className={`flex w-full items-center justify-center gap-7 ${
          isPortrait ? "flex-col" : "flex-row"
        }`}
      >
        <motion.div
          animate={wobble && !reduce ? { x: [0, -10, 10, -6, 6, 0] } : { x: 0 }}
          transition={MOTION_TRANSITIONS.tap}
          style={{ width: boardSize, height: boardSize }}
          className={`relative overflow-hidden rounded-[36px] border-4 shadow-xl ${
            liveOffPath ? "border-amber-400" : readyToFinish ? "border-emerald-400" : "border-sky-200"
          } ${task.data.free ? "bg-amber-100" : "bg-white"}`}
        >
          {/* Layer A: Textbook Groove Track Canvas */}
          <canvas
            ref={guideCanvas}
            width={CANVAS_W}
            height={CANVAS_H}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
          />

          {/* Layer B: Clipped Magnetic Fill-In Canvas */}
          <canvas
            ref={fillCanvas}
            width={CANVAS_W}
            height={CANVAS_H}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
          />

          {/* Layer C: Vector Guide / Animated Devanagari Pedagogical Trail / Start Badges */}
          <svg
            ref={guideSvg}
            viewBox="0 0 300 300"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            {!isHindiGlyph && !task.data.free && (
              <g>
                <line x1="24" y1="50" x2="276" y2="50" stroke="#BAE6FD" strokeWidth="2" />
                <line x1="24" y1="150" x2="276" y2="150" stroke="#7DD3FC" strokeWidth="2" strokeDasharray="6 6" />
                <line x1="24" y1="250" x2="276" y2="250" stroke="#FDBA74" strokeWidth="2.5" />
                {character && character.length <= 2 && (
                  <text
                    x="150"
                    y="156"
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize="218"
                    fontWeight="700"
                    fill="#38BDF8"
                    fillOpacity={task.level === 3 ? 0.08 : 0.14}
                    style={{ fontFamily: "'Fredoka', 'Nunito', sans-serif" }}
                  >
                    {character}
                  </text>
                )}
              </g>
            )}

            {!isHindiGlyph &&
              strokes.map((path, i) => (
                <g key={`en-${replay}-${i}`}>
                  <path
                    data-guide
                    d={path}
                    fill="none"
                    stroke="#0284C7"
                    strokeWidth={task.level === 1 ? 14 : task.level === 2 ? 10 : 6}
                    strokeLinecap="round"
                    strokeDasharray={task.level === 3 ? undefined : "4 12"}
                    opacity={task.level === 3 ? 0.18 : 0.45}
                  />
                  <path
                    d={path}
                    pathLength="1"
                    className="trace-demonstration"
                    style={{ animationDelay: `${i * 1.1}s` }}
                  />
                </g>
              ))}

            {/* Pedagogical animated pointer sweep along actual rendered Hindi bitmap (Body -> Stem -> Shirorekha) */}
            {isHindiGlyph && hindiTrail.length >= 2 && !reduce && (
              <motion.circle
                key={`hi-pointer-${replay}-${character}`}
                r="11"
                fill="#10B981"
                stroke="#FFFFFF"
                strokeWidth="3.5"
                initial={{ cx: hindiTrail[0]!.x, cy: hindiTrail[0]!.y, opacity: 0.95 }}
                animate={{
                  cx: hindiTrail.map((p) => p.x),
                  cy: hindiTrail.map((p) => p.y),
                  opacity: [0.95, 0.95, 0],
                }}
                transition={{ duration: 2.8, ease: "easeInOut" }}
              />
            )}

            {starts.map((p, i) => (
              <g key={i}>
                <circle cx={p.x} cy={p.y} r="13" fill="#22C55E" stroke="#FFFFFF" strokeWidth="3" />
                <text
                  x={p.x}
                  y={p.y + 4.5}
                  textAnchor="middle"
                  fontSize="13"
                  fontWeight="700"
                  fill="#052E16"
                >
                  {i + 1}
                </text>
              </g>
            ))}
          </svg>

          {/* Layer D: Interactive Finger/Mouse Capture Layer */}
          <canvas
            ref={pointerCanvas}
            width={CANVAS_W}
            height={CANVAS_H}
            aria-label={`Trace ${character || "the path"}`}
            style={{ touchAction: "none" }}
            className="absolute inset-0 h-full w-full cursor-crosshair"
            onPointerDown={(e) => {
              if (
                disabled ||
                (e.pointerType === "touch" && (e.width > 95 || e.height > 95)) ||
                activePointer.current !== null
              ) {
                return;
              }
              e.currentTarget.setPointerCapture?.(e.pointerId);
              activePointer.current = e.pointerId;
              drawing.current = true;
              setTraceFeedback(null);
              const p = point(e);
              const onPath = isPointNearGuide(p);
              setLiveOffPath(!onPath);
              paintGrooveFillSegment(p, p, onPath);
              recordPointsAndCheckpoints(p, p);
              setHasInk(true);
            }}
            onPointerMove={draw}
            onPointerUp={(e) => {
              if (activePointer.current === e.pointerId) {
                drawing.current = false;
                activePointer.current = null;
                setLiveOffPath(false);
                pointerCanvas.current?.getContext("2d")?.clearRect(0, 0, CANVAS_W, CANVAS_H);
              }
            }}
            onPointerCancel={() => {
              drawing.current = false;
              activePointer.current = null;
              setLiveOffPath(false);
              pointerCanvas.current?.getContext("2d")?.clearRect(0, 0, CANVAS_W, CANVAS_H);
            }}
          />
        </motion.div>

        <div className={`flex gap-4 ${isPortrait ? "flex-row" : "flex-col"}`}>
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            disabled={disabled}
            aria-label={speechLang === "hi" ? "साफ़ करें" : "Clear"}
            onClick={clear}
            className="flex min-h-[78px] min-w-[160px] items-center justify-center gap-3 rounded-3xl border-3 border-slate-200 bg-white px-6 text-[26px] font-bold text-slate-700 shadow-md disabled:opacity-50"
          >
            <RotateCcw className="h-7 w-7" />
            {speechLang === "hi" ? "मिटाएँ" : "Clear"}
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            disabled={disabled}
            aria-label={speechLang === "hi" ? "फिर दिखाएँ" : "Show guide"}
            onClick={() => {
              setReplay((v) => v + 1);
              playSfx("tap");
              speakPrompt(
                speechLang === "hi" ? guideMeta.spokenHi : guideMeta.spokenEn,
                speechLang,
              );
            }}
            className="flex min-h-[78px] min-w-[160px] items-center justify-center gap-3 rounded-3xl border-3 border-sky-200 bg-sky-50 px-6 text-[26px] font-bold text-sky-900 shadow-md disabled:opacity-50"
          >
            <Play className="h-7 w-7" />
            {speechLang === "hi" ? "गाइड" : "Guide"}
          </motion.button>

          <motion.button
            type="button"
            data-engine-action="complete"
            whileTap={{ scale: 0.92 }}
            disabled={disabled || (!hasInk && hintLevel < 3)}
            onClick={() => {
              if (hintLevel >= 3) {
                onSuccess({
                  coverage: 100,
                  character: character || "pattern",
                  level: task.level,
                  completed_with_help: 1,
                });
                return;
              }
              finish();
            }}
            className={`flex min-h-[84px] min-w-[180px] items-center justify-center gap-3 rounded-3xl px-8 text-[28px] font-bold text-white shadow-lg disabled:opacity-45 ${
              readyToFinish
                ? "bg-emerald-500 ring-4 ring-emerald-200 hover:bg-emerald-600"
                : "bg-emerald-600 hover:bg-emerald-700"
            }`}
          >
            <Check className="h-8 w-8" />
            {speechLang === "hi" ? "हो गया" : "Done"}
          </motion.button>
        </div>
      </div>
    </div>
  );
}
