export type Orientation = "landscape" | "portrait";

export type StageDimensions = {
  width: number;
  height: number;
  orientation: Orientation;
};

export type Point = { x: number; y: number };

export const LANDSCAPE_STAGE: StageDimensions = {
  width: 1600,
  height: 1000,
  orientation: "landscape",
};

export const PORTRAIT_STAGE: StageDimensions = {
  width: 1000,
  height: 1600,
  orientation: "portrait",
};

export function getStageDimensions(containerWidth: number, containerHeight: number): StageDimensions {
  return containerWidth >= containerHeight ? LANDSCAPE_STAGE : PORTRAIT_STAGE;
}

/**
 * Computes deterministic, non-overlapping grid/row item positions inside the safe play zone
 * in virtual stage units, adapting cleanly between 16:10 landscape and 10:16 portrait.
 */
export function layoutChoiceGrid(
  count: number,
  stage: StageDimensions,
): Array<{ x: number; y: number; w: number; h: number }> {
  const isPortrait = stage.orientation === "portrait";
  const cols = isPortrait ? (count <= 2 ? 1 : 2) : count <= 3 ? count : count === 4 ? 2 : 3;
  const rows = Math.ceil(count / cols);
  const zoneW = isPortrait ? 840 : 1280;
  const zoneH = isPortrait ? 840 : 480;
  const originX = (stage.width - zoneW) / 2;
  const originY = isPortrait ? 450 : 340;
  const gap = 28;
  const cardW = Math.min(340, Math.max(180, (zoneW - gap * (cols - 1)) / cols));
  const cardH = Math.min(260, Math.max(140, (zoneH - gap * (rows - 1)) / rows));

  return Array.from({ length: count }, (_, idx) => {
    const r = Math.floor(idx / cols);
    const c = idx % cols;
    const rowItems = r === rows - 1 ? count - r * cols : cols;
    const rowTotalW = rowItems * cardW + (rowItems - 1) * gap;
    const startX = originX + (zoneW - rowTotalW) / 2;
    return {
      x: startX + c * (cardW + gap),
      y: originY + r * (cardH + gap),
      w: cardW,
      h: cardH,
    };
  });
}

/**
 * Checks whether a dragged card's center is within a target's bounding box
 * expanded by at least 20% of the target size (A4 generous snap radius).
 */
export function findSnapTarget(
  clientX: number,
  clientY: number,
  targetSelector = "[data-drop-target]",
  draggedEl?: HTMLElement | null,
): string | null {
  if (typeof document === "undefined") return null;
  const targets = Array.from(document.querySelectorAll<HTMLElement>(targetSelector));
  const dragRect = draggedEl?.getBoundingClientRect() ?? null;
  const probePoints: Array<{ x: number; y: number }> = [];
  if (clientX > 0 || clientY > 0) {
    probePoints.push({ x: clientX, y: clientY });
  }
  if (dragRect && dragRect.width > 0 && dragRect.height > 0) {
    probePoints.push({
      x: dragRect.left + dragRect.width / 2,
      y: dragRect.top + dragRect.height / 2,
    });
  }
  if (probePoints.length === 0) return null;

  let bestId: string | null = null;
  let bestDist = Infinity;

  for (const el of targets) {
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) continue;
    const marginX = rect.width * 0.25;
    const marginY = rect.height * 0.25;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    for (const pt of probePoints) {
      if (
        pt.x >= rect.left - marginX &&
        pt.x <= rect.right + marginX &&
        pt.y >= rect.top - marginY &&
        pt.y <= rect.bottom + marginY
      ) {
        const dist = Math.hypot(pt.x - cx, pt.y - cy);
        if (dist < bestDist) {
          bestDist = dist;
          bestId = el.dataset["dropTarget"] ?? null;
        }
      }
    }

    // Fallback box intersection check when dragged card visually overlaps target box
    if (dragRect && dragRect.width > 0) {
      const overlaps =
        dragRect.right >= rect.left - marginX * 0.5 &&
        dragRect.left <= rect.right + marginX * 0.5 &&
        dragRect.bottom >= rect.top - marginY * 0.5 &&
        dragRect.top <= rect.bottom + marginY * 0.5;
      if (overlaps) {
        const dragCx = dragRect.left + dragRect.width / 2;
        const dragCy = dragRect.top + dragRect.height / 2;
        const dist = Math.hypot(dragCx - cx, dragCy - cy);
        if (dist < bestDist) {
          bestDist = dist;
          bestId = el.dataset["dropTarget"] ?? null;
        }
      }
    }
  }
  return bestId;
}
