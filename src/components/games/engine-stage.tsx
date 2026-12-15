"use client";

import type { ReactElement } from "react";
import type { ExpandedTask } from "@/lib/expanded-games";
import type { GameAction, GameState } from "@/lib/game-state-machine";
import type { Language } from "@/lib/i18n";
import type { StageDimensions } from "@/lib/stage-layout";
import {
  CountTapEngine,
  DragMatchSortEngine,
  JigsawEngine,
  MemoryFlipEngine,
  PaintFillEngine,
  SequenceOrderEngine,
  SoundPadEngine,
  StoryBranchEngine,
  TapSelectEngine,
  TraceEngine,
  type EngineProps,
} from "./engines/core-engines";
import {
  GrowEngine,
  MagnetEngine,
  ScaleEngine,
  ShopEngine,
  TravelEngine,
} from "./engines/new-engines-a";
import {
  DressupEngine,
  MirrorEngine,
  OpenEndedEngine,
  PathGuideEngine,
} from "./engines/new-engines-b";

export function EngineStage({
  task,
  slug,
  language,
  disabled,
  paused = false,
  hintLevel,
  stage = { width: 1600, height: 1000, orientation: "landscape" },
  scale = 1,
  gameState,
  dispatch,
  onSuccess,
  onRetry,
}: {
  task: ExpandedTask;
  slug?: string;
  language: Language;
  disabled: boolean;
  paused?: boolean;
  hintLevel: number;
  stage?: StageDimensions;
  scale?: number;
  gameState: GameState;
  dispatch: (action: GameAction) => void;
  onSuccess: (metrics?: Record<string, string | number>) => void;
  onRetry: () => void;
}): ReactElement {
  const props: EngineProps = {
    task,
    slug: slug ?? "",
    language,
    disabled,
    paused,
    hintLevel,
    stage,
    scale,
    gameState,
    dispatch,
    onSuccess,
    onRetry,
  };

  switch (task.template) {
    case "trace":
      return (
        <TraceEngine
          task={task}
          language={language}
          disabled={disabled}
          hintLevel={hintLevel}
          stage={stage}
          onSuccess={onSuccess}
          onRetry={onRetry}
        />
      );
    case "drag-match":
    case "drag-sort":
      return <DragMatchSortEngine {...props} />;
    case "count-tap":
      return <CountTapEngine {...props} />;
    case "sequence-order":
      return <SequenceOrderEngine {...props} />;
    case "memory-flip":
      return <MemoryFlipEngine {...props} />;
    case "jigsaw":
      return <JigsawEngine {...props} />;
    case "sound-pad":
      return <SoundPadEngine {...props} />;
    case "paint-fill":
      return <PaintFillEngine {...props} />;
    case "story-branch":
      return <StoryBranchEngine {...props} />;
    case "scale":
      return <ScaleEngine {...props} />;
    case "magnet":
      return <MagnetEngine {...props} />;
    case "shop":
      return <ShopEngine {...props} />;
    case "grow":
      return <GrowEngine {...props} />;
    case "travel":
      return <TravelEngine {...props} />;
    case "dressup":
      return <DressupEngine {...props} />;
    case "mirror":
      return <MirrorEngine {...props} />;
    case "path-guide":
      return <PathGuideEngine {...props} />;
    case "open-ended":
      return <OpenEndedEngine {...props} />;
    case "tap-select":
    case "pop-bubbles":
    case "odd-one-out":
    default:
      return <TapSelectEngine {...props} />;
  }
}
