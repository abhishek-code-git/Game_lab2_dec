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

type GuideStrokeBadge = {
  x: number;
  y: number;
  dx: number;
  dy: number;
  num: number;
  kind: "body" | "stem" | "shiro";
};

/**
 * Walks an unordered set of center-spine pixels in smooth nearest-neighbor chain
 * so animated stroke guides never zig-zag randomly across curves.
 */
function walkSpineChain(points: readonly TracePoint[], start: TracePoint): TracePoint[] {
  if (points.length <= 1) return [...points];
  const remaining = [...points];
  const ordered: TracePoint[] = [];
  let curr = start;
  while (remaining.length > 0 && ordered.length < 64) {
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < remaining.length; i += 1) {
      const p = remaining[i]!;
      const d = Math.hypot(p.x - curr.x, p.y - curr.y);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    const picked = remaining.splice(bestIdx, 1)[0]!;
    if (ordered.length === 0 || bestDist <= 34) {
      ordered.push(picked);
      curr = picked;
    } else if (remaining.length > 0) {
      // Jump cleanly to next component head if gap is large (e.g. second Devanagari akshar)
      ordered.push(picked);
      curr = picked;
    }
  }
  return ordered;
}

/**
 * Analyzes rendered Noto Sans Devanagari bitmap on a 300x300 occupancy grid using a fast
 * 2-pass Chamfer distance transform to locate:
 * 1) Pixel-locked medial-axis centerline beads inside the glyph
 * 2) Exact Shirorekha bar Y coordinate & vertical standing stems (Khadi Rekha)
 * 3) Sequential 1->2->3 Devanagari stroke badges & continuous guide trail
 */
function analyzeDevanagariBitmap(imgData: Uint8ClampedArray): {
  pts: TracePoint[];
  spineBeads: TracePoint[];
  checkpoints: TracePoint[];
  badges: GuideStrokeBadge[];
  trail: TracePoint[];
  strokePaths: TracePoint[][];
} {
  const G = 300;
  const occ = new Uint8Array(G * G);
  const dist = new Uint16Array(G * G);
  const pts: TracePoint[] = [];

  let minX = G;
  let maxX = 0;
  let minY = G;
  let maxY = 0;

  for (let y = 0; y < G; y += 1) {
    const py = y * 2;
    for (let x = 0; x < G; x += 1) {
      const px = x * 2;
      const alpha = imgData[(py * CANVAS_W + px) * 4 + 3] ?? 0;
      if (alpha > 85) {
        const idx = y * G + x;
        occ[idx] = 1;
        dist[idx] = 999;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (x % 6 === 0 && y % 6 === 0) {
          pts.push({ x, y });
        }
      }
    }
  }

  if (maxX <= minX || maxY <= minY) {
    return { pts: [], spineBeads: [], checkpoints: [], badges: [], trail: [], strokePaths: [] };
  }

  // Fast 2-pass distance-from-edge transform
  for (let y = 1; y < G - 1; y += 1) {
    for (let x = 1; x < G - 1; x += 1) {
      const idx = y * G + x;
      if (!occ[idx]) continue;
      const up = dist[(y - 1) * G + x] ?? 0;
      const left = dist[y * G + (x - 1)] ?? 0;
      dist[idx] = Math.min(dist[idx]!, Math.min(up, left) + 1);
    }
  }
  for (let y = G - 2; y >= 1; y -= 1) {
    for (let x = G - 2; x >= 1; x -= 1) {
      const idx = y * G + x;
      if (!occ[idx]) continue;
      const down = dist[(y + 1) * G + x] ?? 0;
      const right = dist[y * G + (x + 1)] ?? 0;
      dist[idx] = Math.min(dist[idx]!, Math.min(down, right) + 1);
    }
  }

  // Medial-axis center spine candidates (local maxima along X or Y inside stroke body)
  const rawSpine: TracePoint[] = [];
  for (let y = minY + 1; y <= maxY - 1; y += 1) {
    for (let x = minX + 1; x <= maxX - 1; x += 1) {
      const idx = y * G + x;
      const d = dist[idx] ?? 0;
      if (d < 1) continue;
      const hPeak = d >= (dist[y * G + (x - 1)] ?? 0) && d >= (dist[y * G + (x + 1)] ?? 0);
      const vPeak = d >= (dist[(y - 1) * G + x] ?? 0) && d >= (dist[(y + 1) * G + x] ?? 0);
      if (hPeak || vPeak) {
        rawSpine.push({ x, y });
      }
    }
  }

  // De-cluster spine into clean evenly-spaced dotted guide beads
  const spineBeads: TracePoint[] = [];
  for (const p of rawSpine) {
    if (spineBeads.every((b) => Math.hypot(b.x - p.x, b.y - p.y) >= 6.5)) {
      spineBeads.push(p);
    }
  }

  // Locate exact Shirorekha row (widest horizontal fill in top 42% of glyph)
  const topSearchEnd = Math.round(minY + (maxY - minY) * 0.42);
  let shiroY = minY + 8;
  let shiroMaxRun = 0;
  for (let y = minY; y <= topSearchEnd; y += 1) {
    let run = 0;
    for (let x = minX; x <= maxX; x += 1) {
      if (occ[y * G + x]) run += 1;
    }
    if (run > shiroMaxRun) {
      shiroMaxRun = run;
      shiroY = y;
    }
  }

  // Detect standing vertical stems (Khadi Rekha) below shiroY on right half
  const stemHeight = Math.max(20, maxY - shiroY);
  const stemStartX = Math.round(minX + (maxX - minX) * 0.45);
  const stemCols: number[] = [];
  for (let x = stemStartX; x <= maxX; x += 1) {
    let colHits = 0;
    for (let y = shiroY + 4; y <= maxY; y += 1) {
      if (occ[y * G + x]) colHits += 1;
    }
    if (colHits >= stemHeight * 0.62) {
      stemCols.push(x);
    }
  }
  const stemsX: number[] = [];
  for (const x of stemCols) {
    const prev = stemsX[stemsX.length - 1];
    if (prev === undefined || x - prev > 12) {
      stemsX.push(x);
    } else {
      stemsX[stemsX.length - 1] = Math.round((prev + x) / 2);
    }
  }

  // Partition spine into pedagogical strokes: 1) Body  2) Khadi Rekha stems  3) Shirorekha top bar
  const shiroSpine = spineBeads
    .filter((p) => Math.abs(p.y - shiroY) <= 5)
    .sort((a, b) => a.x - b.x);
  const stemZones = stemsX.map((sx) =>
    spineBeads
      .filter((p) => p.y > shiroY + 7 && Math.abs(p.x - sx) <= 9)
      .sort((a, b) => a.y - b.y),
  );
  const bodyPool = spineBeads.filter(
    (p) =>
      p.y > shiroY + 7 &&
      stemsX.every((sx) => Math.abs(p.x - sx) > 9),
  );

  // Start of Body: top-leftmost cluster below Shirorekha
  const bodyHead =
    bodyPool
      .slice()
      .sort((a, b) => a.y + a.x * 0.45 - (b.y + b.x * 0.45))[0] ??
    spineBeads[0] ?? { x: minX + 18, y: shiroY + 18 };
  const bodyWalk = walkSpineChain(bodyPool, bodyHead);

  const badges: GuideStrokeBadge[] = [];
  let nextNum = 1;

  if (bodyWalk.length > 0) {
    const p0 = bodyWalk[0]!;
    const pNext = bodyWalk[Math.min(2, bodyWalk.length - 1)]!;
    const len = Math.max(1, Math.hypot(pNext.x - p0.x, pNext.y - p0.y));
    badges.push({
      x: p0.x,
      y: p0.y,
      dx: (pNext.x - p0.x) / len,
      dy: (pNext.y - p0.y) / len,
      num: nextNum++,
      kind: "body",
    });
  }

  const stemWalks: TracePoint[][] = [];
  for (const st of stemZones) {
    if (st.length >= 2) {
      stemWalks.push(st);
      badges.push({
        x: st[0]!.x,
        y: Math.max(shiroY + 14, st[0]!.y),
        dx: 0,
        dy: 1,
        num: nextNum++,
        kind: "stem",
      });
    }
  }

  if (shiroSpine.length >= 2) {
    badges.push({
      x: shiroSpine[0]!.x,
      y: shiroY,
      dx: 1,
      dy: 0,
      num: nextNum++,
      kind: "shiro",
    });
  }

  const strokePaths: TracePoint[][] = [];
  const sampleSeg = (ptsList: readonly TracePoint[], cap = 12): TracePoint[] => {
    if (ptsList.length <= 2) return [...ptsList];
    const s = Math.max(1, Math.ceil(ptsList.length / cap));
    return ptsList.filter((_, idx) => idx % s === 0 || idx === ptsList.length - 1);
  };
  if (bodyWalk.length >= 2) strokePaths.push(sampleSeg(bodyWalk, 14));
  for (const st of stemWalks) strokePaths.push(sampleSeg(st, 8));
  if (shiroSpine.length >= 2) strokePaths.push(sampleSeg(shiroSpine, 8));

  const trail = strokePaths.flat();

  const checkpoints: TracePoint[] = [];
  const cpSource = spineBeads.length >= 6 ? spineBeads : pts;
  for (const p of cpSource) {
    if (checkpoints.every((c) => Math.hypot(c.x - p.x, c.y - p.y) >= 22)) {
      checkpoints.push(p);
    }
  }

  return { pts, spineBeads, checkpoints, badges, trail, strokePaths };
}

/**
 * Renders the clean Hindi workbook tracing track onto `guideCanvas`, builds a snug clipped
 * stencil silhouette onto `maskCanvas`, and computes pixel-accurate stroke order & spine dots.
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
  existingSpine?: readonly TracePoint[];
}): {
  points: TracePoint[];
  spineBeads: TracePoint[];
  checkpoints: TracePoint[];
  starts: TracePoint[];
  badges: GuideStrokeBadge[];
  trail: TracePoint[];
  strokePaths: TracePoint[][];
} {
  const gCtx = input.guideCanvas.getContext("2d");
  const mCtx = input.maskCanvas.getContext("2d");
  if (!gCtx || !mCtx) {
    return { points: [], spineBeads: [], checkpoints: [], starts: [], badges: [], trail: [], strokePaths: [] };
  }

  let pts: TracePoint[] = [];
  let spineBeads: TracePoint[] = input.existingSpine ? [...input.existingSpine] : [];
  let checkpoints: TracePoint[] = input.existingCheckpoints ? [...input.existingCheckpoints] : [];
  let starts: TracePoint[] = [];
  let badges: GuideStrokeBadge[] = [];
  let trail: TracePoint[] = [];
  let strokePaths: TracePoint[][] = [];

  if (input.isHindiGlyph && input.character.trim()) {
    const clean = input.character.trim();
    const fontSpec = getHindiFontSpec(clean);

    // 1. Sample Noto Sans Devanagari bitmap unless re-painting progress on existing letter
    if (!input.existingCheckpoints || !input.existingSpine) {
      gCtx.clearRect(0, 0, CANVAS_W, CANVAS_H);
      gCtx.save();
      gCtx.font = fontSpec;
      gCtx.textAlign = "center";
      gCtx.textBaseline = "middle";
      gCtx.fillStyle = "#000000";
      gCtx.fillText(clean, 300, 324);
      gCtx.restore();

      const img = gCtx.getImageData(0, 0, CANVAS_W, CANVAS_H).data;
      const analyzed = analyzeDevanagariBitmap(img);
      pts = analyzed.pts;
      spineBeads = analyzed.spineBeads;
      checkpoints = analyzed.checkpoints;
      badges = analyzed.badges;
      trail = analyzed.trail;
      strokePaths = analyzed.strokePaths;
    } else {
      pts = [...checkpoints];
    }

    // 2. Build snug stencil clipping mask (zero outer bloat)
    mCtx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    mCtx.save();
    mCtx.font = fontSpec;
    mCtx.textAlign = "center";
    mCtx.textBaseline = "middle";
    mCtx.lineJoin = "round";
    mCtx.lineCap = "round";
    mCtx.lineWidth = input.level === 1 ? 10 : input.level === 2 ? 6 : 2;
    mCtx.strokeStyle = "#000000";
    mCtx.strokeText(clean, 300, 324);
    mCtx.fillStyle = "#000000";
    mCtx.fillText(clean, 300, 324);
    mCtx.restore();

    // 3. Draw pure borderless pastel Devanagari glyph + centered dotted workbook spine (no copybook borders)
    gCtx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    gCtx.save();
    gCtx.font = fontSpec;
    gCtx.textAlign = "center";
    gCtx.textBaseline = "middle";
    gCtx.fillStyle = input.level === 3 ? "rgba(186, 230, 253, 0.24)" : "rgba(186, 230, 253, 0.38)";
    gCtx.fillText(clean, 300, 324);
    gCtx.restore();

    // Centered dotted tracing spine directly inside every Devanagari curve & stroke
    if (spineBeads.length > 0 && input.level <= 2) {
      gCtx.save();
      for (const bead of spineBeads) {
        gCtx.beginPath();
        gCtx.arc(bead.x * 2, bead.y * 2, 2.0, 0, Math.PI * 2);
        gCtx.fillStyle = "rgba(2, 132, 199, 0.62)";
        gCtx.fill();
      }
      gCtx.restore();
    }

    starts = badges.length > 0 ? [{ x: badges[0]!.x, y: badges[0]!.y }] : [];
    return { points: pts, spineBeads, checkpoints, starts, badges, trail, strokePaths };
  }

  // Non-Hindi (English, Numbers, Shapes, Pre-writing): clear guideCanvas & build snug SVG stencil mask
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
    mCtx.lineWidth = input.level === 1 ? 38 : input.level === 2 ? 30 : 22;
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
  badges = paths.map((p, idx) => {
    try {
      const len = p.getTotalLength();
      const p0 = p.getPointAtLength(0);
      const p1 = p.getPointAtLength(Math.min(len, 22));
      const d = Math.max(1, Math.hypot(p1.x - p0.x, p1.y - p0.y));
      return {
        x: p0.x,
        y: p0.y,
        dx: (p1.x - p0.x) / d,
        dy: (p1.y - p0.y) / d,
        num: idx + 1,
        kind: idx === 0 ? "body" : "stem",
      };
    } catch {
      return { x: 150, y: 150, dx: 0, dy: 1, num: idx + 1, kind: "body" };
    }
  });
  strokePaths = paths.map((p) => {
    try {
      const len = p.getTotalLength();
      const segCount = Math.max(2, Math.min(18, Math.ceil(len / 14)));
      return Array.from({ length: segCount + 1 }, (_, i) =>
        p.getPointAtLength(Math.min(len, (i * len) / segCount)),
      );
    } catch {
      return [];
    }
  });

  return { points: pts, spineBeads: [], checkpoints, starts, badges, trail: strokePaths.flat(), strokePaths };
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
  const spineBeadsRef = useRef<TracePoint[]>([]);
  const coveredSetRef = useRef<Set<number>>(new Set());
  const ink = useRef<TracePoint[]>([]);
  const drawing = useRef(false);
  const activePointer = useRef<number | null>(null);
  const lastMidRef = useRef<TracePoint | null>(null);
  const readyPoppedRef = useRef(false);

  const [replay, setReplay] = useState(0);
  const [strokeBadges, setStrokeBadges] = useState<GuideStrokeBadge[]>([]);
  const [strokePaths, setStrokePaths] = useState<TracePoint[][]>([]);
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
      lastMidRef.current = null;
      readyPoppedRef.current = false;
      fillCanvas.current?.getContext("2d")?.clearRect(0, 0, CANVAS_W, CANVAS_H);
      pointerCanvas.current?.getContext("2d")?.clearRect(0, 0, CANVAS_W, CANVAS_H);
      scratchCanvasRef.current?.getContext("2d")?.clearRect(0, 0, CANVAS_W, CANVAS_H);
      ink.current = [];
      setHasInk(false);
      setReplay(0);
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
      spineBeadsRef.current = built.spineBeads;
      setStrokeBadges(built.badges);
      setStrokePaths(built.strokePaths);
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
    setReplay(0);
    setLiveOffPath(false);
    setTraceFeedback(null);
    lastMidRef.current = null;
    readyPoppedRef.current = false;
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
        existingSpine: spineBeadsRef.current,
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
      const targetPct = task.level === 1 ? 35 : 45;
      if (pct >= targetPct && !readyPoppedRef.current) {
        readyPoppedRef.current = true;
        playSfx("pop");
      }
    }
  }

  function drawThinCursor(p: TracePoint, onPath: boolean) {
    const pCtx = pointerCanvas.current?.getContext("2d");
    if (!pCtx) return;
    pCtx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    pCtx.save();
    // Ultra-thin precision nib (~1.8px visual radius) synchronized right under active touch/mouse
    pCtx.beginPath();
    pCtx.arc(p.x * 2, p.y * 2, 3.6, 0, Math.PI * 2);
    pCtx.fillStyle = onPath ? "#059669" : "#D97706";
    pCtx.fill();
    pCtx.lineWidth = 1.2;
    pCtx.strokeStyle = "#FFFFFF";
    pCtx.stroke();
    pCtx.restore();
  }

  function paintGrooveFillSegment(from: TracePoint, to: TracePoint, onPath: boolean) {
    const fCtx = fillCanvas.current?.getContext("2d");
    const offscreens = getScratchAndMask();
    if (!fCtx || !offscreens) return;

    const sCtx = offscreens.scratch.getContext("2d");
    if (!sCtx) return;

    // 1. Paint smooth quadratic-bezier fine pen stroke clipped strictly inside glyph mask
    if (onPath || task.data.free) {
      const mid: TracePoint = {
        x: (from.x + to.x) / 2,
        y: (from.y + to.y) / 2,
      };
      const prevMid = lastMidRef.current ?? from;
      lastMidRef.current = mid;

      sCtx.save();
      const strokeW = task.data.free
        ? 10
        : isHindiGlyph
          ? task.level === 1
            ? 16
            : 13
          : task.level === 1
            ? 20
            : 16;
      if (Math.hypot(to.x - from.x, to.y - from.y) < 0.5) {
        sCtx.fillStyle = task.data.free ? "#0284C7" : "#0EA5E9";
        sCtx.beginPath();
        sCtx.arc(to.x * 2, to.y * 2, strokeW / 2, 0, Math.PI * 2);
        sCtx.fill();
      } else {
        sCtx.strokeStyle = task.data.free ? "#0284C7" : "#0EA5E9";
        sCtx.lineWidth = strokeW;
        sCtx.lineCap = "round";
        sCtx.lineJoin = "round";
        sCtx.beginPath();
        sCtx.moveTo(prevMid.x * 2, prevMid.y * 2);
        sCtx.quadraticCurveTo(from.x * 2, from.y * 2, mid.x * 2, mid.y * 2);
        sCtx.lineTo(to.x * 2, to.y * 2);
        sCtx.stroke();
      }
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

    // 2. Render thin precision nib under active stroke
    drawThinCursor(to, onPath);
  }

  function draw(e: React.PointerEvent<HTMLCanvasElement>) {
    if (disabled || !drawing.current || activePointer.current !== e.pointerId) return;
    const p = point(e);
    const onPath = isPointNearGuide(p);
    // Avoid React re-render layout jumps while dragging; update live flag only on change
    setLiveOffPath((prevOff) => (prevOff === !onPath ? prevOff : !onPath));
    const prev = ink.current[ink.current.length - 1] ?? p;
    paintGrooveFillSegment(prev, p, onPath);
    recordPointsAndCheckpoints(prev, p);
    if (!hasInk) setHasInk(true);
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
      {/* Top Info Pill: Word Card + Live Completion Bar + Fixed-Space Feedback Pill */}
      <div className="flex min-h-[54px] flex-wrap items-center justify-center gap-3">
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
            className="flex items-center gap-3 rounded-full bg-white/95 px-6 py-2 shadow-sm hover:bg-sky-50"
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
          <div className="flex items-center gap-2 rounded-full bg-white/95 px-4 py-1.5 shadow-xs">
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
          className={`relative overflow-hidden rounded-[32px] shadow-xl ${
            task.data.free ? "bg-amber-50/95" : "bg-white/95"
          }`}
        >
          {(traceFeedback || liveOffPath) && (
            <div
              role="status"
              className="pointer-events-none absolute top-3 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-full bg-amber-100/95 px-5 py-1 text-[18px] font-bold text-amber-950 shadow-sm"
            >
              {liveOffPath
                ? speechLang === "hi"
                  ? "अक्षर के अंदर चलाओ!"
                  : "Stay inside the letter!"
                : speechLang === "hi"
                  ? traceFeedback?.hi
                  : traceFeedback?.en}
            </div>
          )}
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
                  {(!hasInk || replay > 0) && (
                    <path
                      d={path}
                      pathLength="1"
                      className="trace-demonstration"
                      style={{ animationDelay: `${i * 1.3}s` }}
                    />
                  )}
                </g>
              ))}

            {/* Per-stroke pre-tracing animation (body -> downward stem -> top bar / pre-writing direction) without diagonal jumps */}
            {!reduce &&
              (!hasInk || replay > 0) &&
              strokePaths.map((seg, idx) => {
                if (seg.length < 2) return null;
                const dAttr = seg
                  .map((p, k) => `${k === 0 ? "M" : "L"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
                  .join(" ");
                return (
                  <g key={`seg-demo-${replay}-${character}-${idx}`}>
                    {isHindiGlyph && (
                      <motion.path
                        d={dAttr}
                        fill="none"
                        stroke="#10B981"
                        strokeWidth="4.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{
                          pathLength: [0, 1, 1],
                          opacity: [0, 0.8, 0],
                        }}
                        transition={{
                          duration: 1.5,
                          delay: idx * 1.35,
                          times: [0, 0.72, 1],
                          ease: "easeInOut",
                          repeat: hasInk ? 0 : Infinity,
                          repeatDelay: Math.max(0.6, (strokePaths.length - 1) * 1.35),
                        }}
                      />
                    )}
                    <motion.circle
                      r="4.5"
                      fill="#10B981"
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                      initial={{ cx: seg[0]!.x, cy: seg[0]!.y, opacity: 0 }}
                      animate={{
                        cx: seg.map((p) => p.x),
                        cy: seg.map((p) => p.y),
                        opacity: [0, 1, 1, 0],
                      }}
                      transition={{
                        duration: 1.5,
                        delay: idx * 1.35,
                        times: [0, 0.1, 0.82, 1],
                        ease: "easeInOut",
                        repeat: hasInk ? 0 : Infinity,
                        repeatDelay: Math.max(0.6, (strokePaths.length - 1) * 1.35),
                      }}
                    />
                  </g>
                );
              })}

            {/* Unified numbered 1 -> 2 -> 3 stroke order start markers + directional arrows (downward / across) */}
            {strokeBadges.map((b) => {
              const badgeFill =
                b.num === 1 ? "#22C55E" : b.kind === "shiro" ? "#F59E0B" : "#0EA5E9";
              const ax = b.x + b.dx * 14;
              const ay = b.y + b.dy * 14;
              const perpX = -b.dy;
              const perpY = b.dx;
              return (
                <g key={`badge-${b.num}-${b.kind}`}>
                  <line
                    x1={b.x}
                    y1={b.y}
                    x2={ax}
                    y2={ay}
                    stroke={badgeFill}
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                  <polygon
                    points={`${ax + b.dx * 4},${ay + b.dy * 4} ${ax - b.dx * 1.5 + perpX * 3},${ay - b.dy * 1.5 + perpY * 3} ${ax - b.dx * 1.5 - perpX * 3},${ay - b.dy * 1.5 - perpY * 3}`}
                    fill={badgeFill}
                  />
                  <circle
                    cx={b.x}
                    cy={b.y}
                    r="8.5"
                    fill={badgeFill}
                    stroke="#FFFFFF"
                    strokeWidth="1.8"
                  />
                  <text
                    x={b.x}
                    y={b.y + 3.2}
                    textAnchor="middle"
                    fontSize="9.5"
                    fontWeight="800"
                    fill="#FFFFFF"
                  >
                    {b.num}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Layer D: Interactive Finger/Mouse Capture Layer */}
          <canvas
            ref={pointerCanvas}
            width={CANVAS_W}
            height={CANVAS_H}
            aria-label={`Trace ${character || "the path"}`}
            style={{ touchAction: "none" }}
            className="absolute inset-0 h-full w-full cursor-crosshair"
            onPointerLeave={() => {
              if (!drawing.current) {
                pointerCanvas.current?.getContext("2d")?.clearRect(0, 0, CANVAS_W, CANVAS_H);
              }
            }}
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
              lastMidRef.current = null;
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
