"use client";

import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import type { ReactElement } from "react";
import { useNavigate } from "@/hooks/use-navigate";
import { Bot, CheckCircle2, Play, RotateCcw, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { CATALOG_DATA, type CatalogEntry } from "@/lib/game-catalog-data";
import { resolveExpandedConfig, type ExpandedTask } from "@/lib/expanded-games";
import {
  createInitialGameState,
  gameReducer,
  generateRound,
  type GameState,
} from "@/lib/game-state-machine";
import { GameShell } from "@/components/games/game-shell";
import { EngineStage } from "@/components/games/engine-stage";
import { stopAllAudio } from "@/lib/sound";

type ViewportPreset = {
  id: string;
  label: string;
  width: number;
  height: number;
};

const VIEWPORTS: ViewportPreset[] = [
  { id: "phone-portrait", label: "Phone Portrait (375×667)", width: 375, height: 667 },
  { id: "phone-landscape", label: "Phone Landscape (667×375)", width: 667, height: 375 },
  { id: "tablet-portrait", label: "Tablet Portrait (768×1024)", width: 768, height: 1024 },
  { id: "tablet-landscape", label: "Tablet Landscape (1024×768)", width: 1024, height: 768 },
  { id: "desktop", label: "Desktop (1440×900)", width: 1440, height: 900 },
];

type BotMode = "manual" | "perfect" | "wrong-first";

type QaReport = {
  slug: string;
  perfect: "pending" | "pass" | "fail";
  wrongFirst: "pending" | "pass" | "fail";
  saves: number;
  note?: string | undefined;
};

function QaGameRunner({
  entry,
  botMode,
  viewport,
  onFinished,
  onClose,
}: {
  entry: CatalogEntry;
  botMode: BotMode;
  viewport: ViewportPreset;
  onFinished: (res: { ok: boolean; saves: number; note?: string | undefined }) => void;
  onClose: () => void;
}): ReactElement {
  const config = useMemo(
    () =>
      resolveExpandedConfig({
        catalogKey: entry.slug,
        __play: { level: 1, rounds: 3 },
      })!,
    [entry.slug],
  );
  const ageBand = entry.min <= 3 ? "2-3" : "4-6";
  const seed = 4242;
  const saveCountRef = useRef(0);
  const wrongTriedRoundRef = useRef<Set<number>>(new Set());
  const reportedRef = useRef(false);

  const [state, dispatch] = useReducer(
    gameReducer,
    undefined,
    () =>
      createInitialGameState({
        sessionClientId: `qa-${entry.slug}-${Date.now()}`,
        language: "en",
        totalRounds: 3,
        initialLevel: 1,
        autoDifficulty: true,
        seed,
        firstRound: generateRound(config, 1, seed, { ageBand, roundIndex: 0 }),
      }),
  );

  // Advance next-task cleanly
  useEffect(() => {
    if (state.phase === "next-task") {
      const nextRound = generateRound(
        config,
        state.gentleLevel,
        seed + (state.roundIndex + 1) * 97,
        {
          ageBand,
          usedTaskKeys: state.usedTaskKeys,
          roundIndex: state.roundIndex + 1,
        },
      );
      dispatch({ type: "ADVANCE_NEXT_TASK", nextRound });
    }
  }, [state.phase, state.gentleLevel, state.roundIndex, state.usedTaskKeys, config, ageBand]);

  // Bot automation loop
  useEffect(() => {
    if (botMode === "manual" || state.paused) return;

    if (state.phase === "intro") {
      const id = setTimeout(() => dispatch({ type: "START_PLAY" }), 10);
      return () => clearTimeout(id);
    }

    if (state.phase === "awaiting-input") {
      const id = setTimeout(() => {
        if (
          botMode === "wrong-first" &&
          !wrongTriedRoundRef.current.has(state.roundIndex)
        ) {
          wrongTriedRoundRef.current.add(state.roundIndex);
          dispatch({ type: "SUBMIT_RETRY" });
          return;
        }
        dispatch({ type: "SUBMIT_CORRECT", metrics: { qa_bot: botMode }, timeMs: 120 });
      }, 15);
      return () => clearTimeout(id);
    }

    if (state.phase === "done" && !reportedRef.current) {
      reportedRef.current = true;
      const id = setTimeout(() => {
        onFinished({
          ok: saveCountRef.current === 1 && state.completedSession,
          saves: saveCountRef.current,
          note:
            saveCountRef.current !== 1
              ? `Expected 1 save, got ${saveCountRef.current}`
              : undefined,
        });
      }, 15);
      return () => clearTimeout(id);
    }
    return;
  }, [botMode, state.phase, state.paused, state.roundIndex, state.completedSession, onFinished]);

  const handleSaveSession = useCallback(async (_s: GameState) => {
    saveCountRef.current += 1;
  }, []);

  const task: ExpandedTask = {
    kind: "expanded",
    id: `${entry.slug}-${state.roundIndex}`,
    prompt: state.currentRound.data.prompt[state.language],
    hint: state.currentRound.data.hint[state.language],
    success: "Lovely job!",
    picture: config.icon,
    skillTag: config.template,
    skillDomain: config.domains[0] ?? "cognitive",
    audioText: state.currentRound.data.prompt[state.language],
    template: config.template,
    level: state.currentRound.level,
    data: state.currentRound.data,
    config,
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <div className="mb-3 flex w-full max-w-6xl items-center justify-between text-white">
        <div className="flex items-center gap-3">
          <span className="font-bold">{entry.en}</span>
          <span className="rounded-full bg-white/15 px-3 py-0.5 text-xs">
            {entry.template} · {botMode} · {viewport.label}
          </span>
        </div>
        <Button size="sm" variant="secondary" onClick={onClose}>
          Close Runner
        </Button>
      </div>
      <div
        style={{ width: viewport.width, height: viewport.height }}
        className="relative max-h-[84dvh] max-w-full overflow-hidden rounded-3xl border-4 border-white/30 shadow-2xl"
      >
        <div className="h-full w-full [&>div]:h-full [&>div]:w-full">
          <GameShell
            titleEn={entry.en}
            titleHi={entry.hi}
            slug={entry.slug}
            config={config}
            state={state}
            dispatch={dispatch}
            isPreview
            showDebug
            fastQa={botMode !== "manual"}
            onSaveSession={handleSaveSession}
            onExit={() => {
              stopAllAudio();
              onClose();
            }}
            onRestart={(targetLevel) => {
              saveCountRef.current = 0;
              const nextLvl = targetLevel ?? (state.completedSession && state.gentleLevel < 3 ? state.gentleLevel + 1 : 1);
              dispatch({
                type: "RESTART",
                sessionClientId: `qa-${entry.slug}-${Date.now()}`,
                seed,
                initialLevel: nextLvl,
                firstRound: generateRound(config, nextLvl, seed, { ageBand, roundIndex: 0 }),
              });
            }}
          >
            {({ stage, scale, locked }) => (
              <EngineStage
                task={task}
                slug={entry.slug}
                language={state.language}
                disabled={locked}
                paused={state.paused}
                hintLevel={state.hintLevel}
                stage={stage}
                scale={scale}
                gameState={state}
                dispatch={dispatch}
                onSuccess={(m) => dispatch({ type: "SUBMIT_CORRECT", metrics: m })}
                onRetry={() => dispatch({ type: "SUBMIT_RETRY" })}
              />
            )}
          </GameShell>
        </div>
      </div>
    </div>
  );
}

export function QaLab(): ReactElement {
  const navigate = useNavigate();
  const [authorized, setAuthorized] = useState<boolean | null>(null);
  const [search, setSearch] = useState("");
  const [viewport, setViewport] = useState<ViewportPreset>(VIEWPORTS[3]!);
  const [activeRun, setActiveRun] = useState<{
    entry: CatalogEntry;
    mode: BotMode;
  } | null>(null);
  const [runningAll, setRunningAll] = useState(false);
  const [reports, setReports] = useState<Record<string, QaReport>>(() =>
    Object.fromEntries(
      CATALOG_DATA.map((g) => [
        g.slug,
        { slug: g.slug, perfect: "pending", wrongFirst: "pending", saves: 0 },
      ]),
    ),
  );
  const queueRef = useRef<Array<{ entry: CatalogEntry; mode: "perfect" | "wrong-first" }>>([]);

  useEffect(() => {
    void (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        await navigate({ to: "/" });
        return;
      }
      const { data: roleRows } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id);
      if (roleRows?.some((r) => r.role === "owner") !== true) {
        await navigate({ to: "/" });
        return;
      }
      setAuthorized(true);
    })();
  }, [navigate]);

  const activeRunRef = useRef(activeRun);
  useEffect(() => {
    activeRunRef.current = activeRun;
  }, [activeRun]);

  const handleBotDone = useCallback(
    (res: { ok: boolean; saves: number; note?: string | undefined }) => {
      const finished = activeRunRef.current;
      if (finished) {
        setReports((prev) => {
          const existing = prev[finished.entry.slug] ?? {
            slug: finished.entry.slug,
            perfect: "pending",
            wrongFirst: "pending",
            saves: 0,
          };
          return {
            ...prev,
            [finished.entry.slug]: {
              ...existing,
              [finished.mode === "perfect" ? "perfect" : "wrongFirst"]: res.ok
                ? "pass"
                : "fail",
              saves: res.saves,
              note: res.note,
            },
          };
        });
      }
      setActiveRun(null);

      const next = queueRef.current.shift();
      if (next) {
        setTimeout(() => setActiveRun(next), 10);
      } else {
        setRunningAll(false);
      }
    },
    [],
  );

  function startRunAll() {
    const queue: Array<{ entry: CatalogEntry; mode: "perfect" | "wrong-first" }> = [];
    for (const entry of CATALOG_DATA) {
      queue.push({ entry, mode: "perfect" });
      queue.push({ entry, mode: "wrong-first" });
    }
    queueRef.current = queue;
    setRunningAll(true);
    const first = queueRef.current.shift();
    if (first) setActiveRun(first);
  }

  if (authorized === null) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        Verifying owner access…
      </main>
    );
  }

  const visible = CATALOG_DATA.filter((g) =>
    `${g.en} ${g.hi} ${g.slug} ${g.template}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );
  const passedCount = Object.values(reports).filter(
    (r) => r.perfect === "pass" && r.wrongFirst === "pass",
  ).length;
  const failedCount = Object.values(reports).filter(
    (r) => r.perfect === "fail" || r.wrongFirst === "fail",
  ).length;

  return (
    <main className="ww-page min-h-screen p-6 text-foreground">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-primary">
              Owner Only · Game QA Lab
            </p>
            <h1 className="ww-display text-3xl">
              All {CATALOG_DATA.length} Games Verification Suite
            </h1>
            <p className="text-sm text-muted-foreground">
              Passed: {passedCount} · Failed: {failedCount} · Total: {CATALOG_DATA.length}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <select
              aria-label="Viewport preset"
              className="game-field w-auto"
              value={viewport.id}
              onChange={(e) =>
                setViewport(
                  VIEWPORTS.find((v) => v.id === e.target.value) ?? VIEWPORTS[3]!,
                )
              }
            >
              {VIEWPORTS.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.label}
                </option>
              ))}
            </select>
            <Button
              disabled={runningAll}
              onClick={startRunAll}
              data-testid="qa-run-all"
            >
              <Bot className="h-4 w-4" />
              {runningAll ? "Running all games…" : "Run all"}
            </Button>
            <Button variant="outline" onClick={() => void navigate({ to: "/owner" })}>
              Back to Owner
            </Button>
          </div>
        </header>

        <div className="flex items-center gap-3">
          <input
            aria-label="Filter QA games"
            placeholder="Filter by title, slug, or template…"
            className="game-field max-w-md"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              queueRef.current = [];
              setRunningAll(false);
              setActiveRun(null);
            }}
          >
            <RotateCcw className="h-4 w-4" /> Stop queue
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((entry) => {
            const rep = reports[entry.slug];
            return (
              <div
                key={entry.slug}
                data-qa-game={entry.slug}
                className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-card p-4 shadow-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold">
                      {entry.icon} {entry.en}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {entry.slug} · {entry.template} · ages {entry.min}–{entry.max}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 text-xs">
                    {rep?.perfect === "pass" && rep?.wrongFirst === "pass" ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 font-semibold text-emerald-800">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Pass
                      </span>
                    ) : rep?.perfect === "fail" || rep?.wrongFirst === "fail" ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 font-semibold text-rose-800">
                        <XCircle className="h-3.5 w-3.5" /> Fail
                      </span>
                    ) : (
                      <span className="rounded-full bg-muted px-2 py-0.5 text-muted-foreground">
                        Ready
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setActiveRun({ entry, mode: "manual" })}
                  >
                    <Play className="h-3.5 w-3.5" /> Play
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setActiveRun({ entry, mode: "perfect" })}
                  >
                    Perfect bot
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setActiveRun({ entry, mode: "wrong-first" })}
                  >
                    Wrong-first bot
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {activeRun && (
        <QaGameRunner
          key={`${activeRun.entry.slug}-${activeRun.mode}`}
          entry={activeRun.entry}
          botMode={activeRun.mode}
          viewport={viewport}
          onFinished={handleBotDone}
          onClose={() => {
            stopAllAudio();
            queueRef.current = [];
            setRunningAll(false);
            setActiveRun(null);
          }}
        />
      )}
    </main>
  );
}
