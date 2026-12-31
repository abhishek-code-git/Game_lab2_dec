"use client";

import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import type { ReactElement } from "react";
import { useNavigate } from "@/hooks/use-navigate";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import type { AgeBand } from "@/lib/game-engine";
import {
  resolveExpandedConfig,
  type ExpandedConfig,
  type ExpandedTask,
} from "@/lib/expanded-games";
import {
  createInitialGameState,
  gameReducer,
  generateRound,
  type GameState,
} from "@/lib/game-state-machine";
import type { Language } from "@/lib/i18n";
import { hashAdultPin, isValidAdultPin, verifyAdultPin } from "@/lib/pin";
import {
  clearActivePlaySession,
  createPlaySessionSnapshot,
  queuePlayResponse,
  queuePlaySessionEnd,
  queuePlaySessionWrite,
  readActivePlaySession,
  responseIdForTask,
  saveActivePlaySession,
  syncPendingPlayWrites,
  upsertSessionRecord,
  type PlaySessionSnapshot,
} from "@/lib/play-session";
import {
  getVoiceSettings,
  isAudioMuted,
  setAudioMuted,
  setVoiceSettings,
  speakPrompt,
  stopAllAudio,
} from "@/lib/sound";
import { verifyExitPin } from "@/lib/teachers.functions";
import { EngineStage } from "@/components/games/engine-stage";
import { GameShell } from "@/components/games/game-shell";
import { ChildHomeHub } from "@/components/games/child-home-hub";
import {
  ClassroomHomeView,
  ClassroomLessonSequenceCard,
  ClassroomPersistentBar,
  QuickObservationDrawer,
  type ClassroomRosterStudent,
  type QuickObservationPayload,
} from "@/components/games/classroom-mode";
import {
  DEFAULT_CURRICULUM_LESSONS,
  type CurriculumLevel,
  type InteractionMode,
  type LessonPlanRecord,
  type LessonStepId,
} from "@/lib/curriculum-data";
import {
  AWAY_FROM_SCREEN_IDEAS,
  STICKER_CATALOG,
} from "@/components/wonder/shared";
import { CATALOG_DATA, type CatalogEntry } from "@/lib/game-catalog-data";

function buildSessionConfig(slug: string, rawConfig: unknown): ExpandedConfig {
  const resolved = resolveExpandedConfig(rawConfig);
  if (resolved) return resolved;
  const fallback = resolveExpandedConfig({ catalogKey: slug || "find-colour" });
  if (fallback) return fallback;
  return resolveExpandedConfig({ catalogKey: "find-colour" })!;
}

export function PlayPage(): ReactElement {
  const navigate = useNavigate();
  const verifyPinFn = verifyExitPin;

  const [adultId, setAdultId] = useState("");
  const [playSession, setPlaySession] = useState<PlaySessionSnapshot | null>(null);
  const [isPreview, setIsPreview] = useState(false);
  const [offlineCapable, setOfflineCapable] = useState(true);
  const [isOnline, setIsOnline] = useState(true);
  const [ready, setReady] = useState(false);
  const [showChildHub, setShowChildHub] = useState(false);
  const [recentSlugs, setRecentSlugs] = useState<string[]>([]);
  const [showClassroomHome, setShowClassroomHome] = useState(false);
  const [activeLesson, setActiveLesson] = useState<LessonPlanRecord | null>(null);
  const [activeLessonStepIdx, setActiveLessonStepIdx] = useState<number>(-1);
  const [interactionMode, setInteractionMode] = useState<InteractionMode>("both");
  const [classroomTeacherName, setClassroomTeacherName] = useState("Teacher");
  const [classroomClassName, setClassroomClassName] = useState("Preschool-I");
  const [classroomLevel, setClassroomLevel] = useState<CurriculumLevel>("Preschool-I");
  const [classroomRoster, setClassroomRoster] = useState<ClassroomRosterStudent[]>([]);
  const [showQuickObsDrawer, setShowQuickObsDrawer] = useState(false);
  const [savingQuickObs, setSavingQuickObs] = useState(false);
  const [quickObsToast, setQuickObsToast] = useState("");
  const [audioMuted, setAudioMutedState] = useState(() => isAudioMuted());
  const [audioVolume, setAudioVolume] = useState(() => getVoiceSettings().volume);
  const [confirmLeaveTarget, setConfirmLeaveTarget] = useState<"home" | "exit" | null>(null);

  const [slug, setSlug] = useState("find-colour");
  const [titleEn, setTitleEn] = useState("Find the Colour");
  const [titleHi, setTitleHi] = useState("रंग खोजो");
  const [ageBand, setAgeBand] = useState<AgeBand>("4-6");
  const [config, setConfig] = useState<ExpandedConfig>(() =>
    buildSessionConfig("find-colour", null),
  );
  const [seed, setSeed] = useState(() => Math.floor(Date.now() % 1_000_000) + 1);

  const [state, dispatch] = useReducer(
    gameReducer,
    { seed, config, ageBand },
    ({ seed: s, config: cfg, ageBand: age }) =>
      createInitialGameState({
        sessionClientId:
          typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
            ? crypto.randomUUID()
            : `session-${Date.now()}`,
        language: "en",
        totalRounds: cfg.__play?.rounds ?? (age === "2-3" ? 3 : 5),
        initialLevel: typeof cfg.__play?.level === "number" ? cfg.__play.level : 1,
        autoDifficulty: cfg.__play?.level === "auto" || cfg.__play?.level === undefined,
        seed: s,
        firstRound: generateRound(cfg, 1, s, { ageBand: age, roundIndex: 0 }),
      }),
  );

  const [elapsedMs, setElapsedMs] = useState(0);
  const [taskStartedAt, setTaskStartedAt] = useState(() => Date.now());
  const [sessionStartedAt, setSessionStartedAt] = useState(() => Date.now());
  const [stickerKey] = useState(
    () =>
      STICKER_CATALOG[Math.floor(Math.random() * STICKER_CATALOG.length)]?.key ??
      "star",
  );
  const [observationNote, setObservationNote] = useState("");
  const [noteSaved, setNoteSaved] = useState(false);

  // Adult PIN dialog state
  const [pinHash, setPinHash] = useState<string | null>(null);
  const [showPin, setShowPin] = useState(false);
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState("");
  const [wrongPinCount, setWrongPinCount] = useState(0);
  const [pinLockedUntil, setPinLockedUntil] = useState<number | null>(null);

  const offlineBlocked = !isOnline && !offlineCapable;
  const savedTaskIndices = useRef<Set<number>>(new Set());
  const lastPausedRef = useRef<boolean | null>(null);
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    const wasDark = document.documentElement.classList.contains("dark");
    document.documentElement.classList.remove("dark");
    return () => {
      stopAllAudio();
      if (wasDark) document.documentElement.classList.add("dark");
    };
  }, []);

  // Load session + school voice settings + adult PIN
  useEffect(() => {
    let active = true;
    const updateOnline = () => {
      setIsOnline(navigator.onLine);
      if (navigator.onLine) void syncPendingPlayWrites();
    };
    updateOnline();
    window.addEventListener("online", updateOnline);
    window.addEventListener("offline", updateOnline);

    void (async () => {
      let user = navigator.onLine ? (await supabase.auth.getUser()).data.user : null;
      user ??= (await supabase.auth.getSession()).data.session?.user ?? null;
      if (user === null) {
        await navigate({ to: "/" });
        return;
      }
      setAdultId(user.id);
      setIsPreview(sessionStorage.getItem("wonder-world-preview") === "1");
      setOfflineCapable(sessionStorage.getItem("wonder-world-offline-capable") !== "0");

      let savedPin: string | null = null;
      if (navigator.onLine) {
        const { data } = await supabase
          .from("adult_pin_credentials")
          .select("pin_hash")
          .eq("profile_id", user.id)
          .maybeSingle();
        savedPin = data?.pin_hash ?? null;
      }

      const { data: schoolVoice } = await supabase
        .from("school_settings")
        .select("voice_settings")
        .limit(1)
        .maybeSingle();
      const voice = schoolVoice?.voice_settings;
      if (voice && typeof voice === "object" && !Array.isArray(voice)) {
        setVoiceSettings({
          en: typeof voice["en"] === "string" ? voice["en"] : "",
          hi: typeof voice["hi"] === "string" ? voice["hi"] : "",
          rate: typeof voice["rate"] === "number" ? voice["rate"] : 0.85,
          volume: typeof voice["volume"] === "number" ? voice["volume"] : 0.5,
        });
      }

      const activeSession = readActivePlaySession();
      const selected = activeSession?.teacher_id === user.id ? activeSession : null;
      if (activeSession && !selected) clearActivePlaySession();

      const lang: Language = selected?.language ?? "en";
      const sessionSlug = selected?.game_slug ?? "find-colour";
      const sessionAge: AgeBand = selected?.age_group ?? "4-6";
      const builtConfig = buildSessionConfig(sessionSlug, selected?.game_config ?? null);
      const catalogEntry = CATALOG_DATA.find((c) => c.slug === sessionSlug);
      const nextSeed = Math.floor(Date.now() % 1_000_000) + 7;
      const rounds = builtConfig.__play?.rounds ?? (sessionAge === "2-3" ? 3 : 5);
      const initLevel =
        typeof builtConfig.__play?.level === "number" ? builtConfig.__play.level : 1;

      if (active) {
        setPinHash(savedPin ?? selected?.pin_hash ?? null);
        setPlaySession(selected);
        setSlug(sessionSlug);
        setTitleEn(catalogEntry?.en ?? sessionSlug.replaceAll("-", " "));
        setTitleHi(catalogEntry?.hi ?? sessionSlug.replaceAll("-", " "));
        setAgeBand(sessionAge);
        setConfig(builtConfig);
        setSeed(nextSeed);

        const firstRound = generateRound(builtConfig, initLevel, nextSeed, {
          ageBand: sessionAge,
          roundIndex: 0,
        });
        dispatch({
          type: "RESTART",
          sessionClientId: selected?.id ?? crypto.randomUUID(),
          seed: nextSeed,
          firstRound,
        });
        dispatch({ type: "SWITCH_LANGUAGE", language: lang });
        setSessionStartedAt(Date.now());
        setTaskStartedAt(Date.now());
        try {
          const rawRecent = localStorage.getItem("wonder-recent-games");
          const parsedRecent = rawRecent ? (JSON.parse(rawRecent) as unknown) : [];
          const list = Array.isArray(parsedRecent)
            ? parsedRecent.filter((x): x is string => typeof x === "string")
            : [];
          const nextRecent = [sessionSlug, ...list.filter((x) => x !== sessionSlug)].slice(0, 6);
          setRecentSlugs(nextRecent);
          localStorage.setItem("wonder-recent-games", JSON.stringify(nextRecent));
        } catch {
          // Ignore storage unavailability.
        }
        if (typeof window !== "undefined") {
          const sp = new URLSearchParams(window.location.search);
          if (sp.get("explore") === "1") {
            setShowChildHub(true);
          }
          if (sp.get("classroom") === "1") {
            setShowClassroomHome(true);
          }
          const lessonId = sp.get("lesson");
          if (lessonId) {
            const foundLesson = DEFAULT_CURRICULUM_LESSONS.find((l) => l.id === lessonId);
            if (foundLesson) {
              setActiveLesson(foundLesson);
              setInteractionMode(foundLesson.interactionMode);
              setActiveLessonStepIdx(0);
            }
          }
        }
        if (navigator.onLine && selected?.class_id) {
          const [{ data: cls }, { data: rosterRows }, { data: prof }] = await Promise.all([
            supabase.from("classes").select("*").eq("id", selected.class_id).maybeSingle(),
            supabase
              .from("students")
              .select("id,display_name")
              .eq("class_id", selected.class_id)
              .eq("active", true)
              .order("display_name"),
            supabase.from("profiles").select("display_name").eq("id", user.id).maybeSingle(),
          ]);
          if (prof?.display_name) setClassroomTeacherName(prof.display_name);
          if (cls) {
            setClassroomClassName(`${cls.name}${cls.section ? ` ${cls.section}` : ""}`);
            const lvl = (cls as { curriculum_level?: string }).curriculum_level;
            setClassroomLevel(
              lvl === "Preschool-II" || cls.age_group === "4-6" ? "Preschool-II" : "Preschool-I",
            );
          }
          if (rosterRows) {
            setClassroomRoster(rosterRows);
          }
        } else if (selected?.age_group === "4-6") {
          setClassroomLevel("Preschool-II");
          setClassroomClassName("Preschool-II");
        }
        setReady(true);
      }
    })();

    return () => {
      active = false;
      window.removeEventListener("online", updateOnline);
      window.removeEventListener("offline", updateOnline);
    };
  }, [navigate]);

  // Queue partial result if user closes tab mid-game (A4)
  useEffect(() => {
    const handleUnload = () => {
      if (!playSession || isPreview) return;
      const s = stateRef.current;
      if (!s.hasSavedSessionResult) {
        queuePlaySessionEnd({
          id: playSession.id,
          completed: s.completedSession,
          ended_at: new Date().toISOString(),
        });
      }
    };
    window.addEventListener("pagehide", handleUnload);
    window.addEventListener("beforeunload", handleUnload);
    return () => {
      window.removeEventListener("pagehide", handleUnload);
      window.removeEventListener("beforeunload", handleUnload);
    };
  }, [playSession, isPreview]);

  // Freeze timer when paused / intro / done
  useEffect(() => {
    if (
      state.paused ||
      state.phase === "intro" ||
      state.phase === "done" ||
      offlineBlocked
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setElapsedMs((prev) => prev + 1000);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [state.paused, state.phase, offlineBlocked]);

  // Generate next round cleanly when state enters next-task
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
      setTaskStartedAt(Date.now());
      dispatch({ type: "ADVANCE_NEXT_TASK", nextRound });
    }
  }, [state.phase, state.gentleLevel, state.roundIndex, state.usedTaskKeys, config, seed, ageBand]);

  // Save per-task response once per task_index
  useEffect(() => {
    if (!playSession || isPreview) return;
    for (const r of state.roundResults) {
      if (savedTaskIndices.current.has(r.taskIndex)) continue;
      savedTaskIndices.current.add(r.taskIndex);
      const row: Database["public"]["Tables"]["responses"]["Insert"] = {
        id: responseIdForTask(playSession.id, r.taskIndex, playSession.focus_student_id),
        session_id: playSession.id,
        student_id: playSession.focus_student_id,
        task_index: r.taskIndex,
        attempts: r.attempts,
        correct: true,
        time_ms: r.timeMs,
        skill_tag: r.skillTag,
        skill_domain: config.domains[0] ?? null,
        metrics: r.metrics,
      };
      if (navigator.onLine) {
        void supabase
          .from("responses")
          .upsert(row, { onConflict: "id" })
          .then(({ error }) => {
            if (error) queuePlayResponse(row);
          });
      } else {
        queuePlayResponse(row);
      }
    }
  }, [state.roundResults, playSession, isPreview, config.domains]);

  // Sync session pause status to DB/offline queue (only on actual toggle)
  useEffect(() => {
    if (!playSession || isPreview) return;
    if (lastPausedRef.current === null) {
      lastPausedRef.current = state.paused;
      return;
    }
    if (lastPausedRef.current === state.paused) return;
    lastPausedRef.current = state.paused;
    const updated: PlaySessionSnapshot = {
      ...playSession,
      status: state.paused ? "paused" : "live",
    };
    saveActivePlaySession(updated);
    if (navigator.onLine) {
      void supabase
        .from("sessions")
        .update({ status: updated.status })
        .eq("id", updated.id)
        .then(() => {});
    } else {
      queuePlaySessionWrite(updated);
    }
  }, [state.paused, playSession, isPreview]);

  const handleSaveSession = useCallback(
    async (finalState: GameState) => {
      if (!playSession || isPreview) return;
      const endedAt = new Date().toISOString();
      if (navigator.onLine) {
        const saved = await upsertSessionRecord({
          id: playSession.id,
          class_id: playSession.class_id,
          teacher_id: playSession.teacher_id,
          game_id: playSession.game_id,
          game_slug: slug || playSession.game_slug,
          language: finalState.language,
          mode: playSession.mode,
          started_at: playSession.started_at,
          ended_at: endedAt,
          completed: finalState.completedSession,
          status: "ended",
          paused_total_ms: playSession.paused_total_ms,
          student_ids: playSession.student_ids,
        });
        if (!saved.ok) {
          queuePlaySessionWrite({
            ...playSession,
            completed: finalState.completedSession,
            ended_at: endedAt,
            status: "ended",
          });
          queuePlaySessionEnd({
            id: playSession.id,
            completed: finalState.completedSession,
            ended_at: endedAt,
          });
        } else if (finalState.completedSession && playSession.student_ids.length > 0) {
          await supabase.from("stickers").insert(
            playSession.student_ids.map((sid) => ({
              student_id: sid,
              session_id: playSession.id,
              sticker_key: stickerKey,
            })),
          );
        }
      } else {
        queuePlaySessionWrite({
          ...playSession,
          completed: finalState.completedSession,
          ended_at: endedAt,
          status: "ended",
        });
        queuePlaySessionEnd({
          id: playSession.id,
          completed: finalState.completedSession,
          ended_at: endedAt,
        });
      }
      clearActivePlaySession();
    },
    [playSession, isPreview, stickerKey, slug],
  );

  function handleRestart(targetLevel?: number) {
    savedTaskIndices.current.clear();
    const nextSeed = Math.floor(Date.now() % 1_000_000) + 19;
    const autoNextLevel =
      state.completedSession && state.gentleLevel < 3
        ? state.gentleLevel + 1
        : state.gentleLevel;
    const nextLevel = Math.max(1, Math.min(3, targetLevel ?? autoNextLevel));
    const newSessionId =
      state.completedSession || !playSession ? crypto.randomUUID() : playSession.id;
    setSeed(nextSeed);
    setElapsedMs(0);
    setTaskStartedAt(Date.now());
    setObservationNote("");
    setNoteSaved(false);
    if (!isPreview && playSession && state.completedSession) {
      const startedAt = new Date().toISOString();
      const nextSnapshot = createPlaySessionSnapshot({
        id: newSessionId,
        classId: playSession.class_id,
        gameId: playSession.game_id,
        gameSlug: slug || playSession.game_slug,
        gameConfig: playSession.game_config,
        ageGroup: ageBand,
        language: state.language,
        mode: playSession.mode,
        focusStudentId: playSession.focus_student_id,
        studentIds: playSession.student_ids,
        teacherId: playSession.teacher_id,
        startedAt,
      });
      setPlaySession(nextSnapshot);
      saveActivePlaySession(nextSnapshot);
      if (navigator.onLine) {
        void upsertSessionRecord({
          id: newSessionId,
          class_id: nextSnapshot.class_id,
          teacher_id: nextSnapshot.teacher_id,
          game_id: nextSnapshot.game_id,
          game_slug: slug || playSession.game_slug,
          language: state.language,
          mode: nextSnapshot.mode,
          started_at: startedAt,
          status: "live",
          completed: false,
          student_ids: nextSnapshot.student_ids,
        });
      } else {
        queuePlaySessionWrite(nextSnapshot);
      }
    }
    const firstRound = generateRound(config, nextLevel, nextSeed, { ageBand, roundIndex: 0 });
    dispatch({
      type: "RESTART",
      sessionClientId: newSessionId,
      seed: nextSeed,
      initialLevel: nextLevel,
      firstRound,
    });
  }

  async function verifyAndEndSession() {
    if (pinLockedUntil !== null && Date.now() < pinLockedUntil) {
      const secs = Math.ceil((pinLockedUntil - Date.now()) / 1000);
      setPinError(`Too many wrong PIN attempts. Try again in ${secs}s.`);
      return;
    }
    if (!isValidAdultPin(pin)) {
      setPinError("Enter a 4-digit adult PIN.");
      return;
    }
    if (pinHash === null) {
      const hashed = await hashAdultPin(pin);
      if (navigator.onLine && adultId) {
        await supabase
          .from("adult_pin_credentials")
          .upsert({ profile_id: adultId, pin_hash: hashed, updated_at: new Date().toISOString() });
      }
      setPinHash(hashed);
    } else if (navigator.onLine) {
      const result = await verifyPinFn({ data: { pin } });
      if (!result.valid) {
        const nextWrong = wrongPinCount + 1;
        setWrongPinCount(nextWrong);
        if (nextWrong >= 3) {
          setPinLockedUntil(Date.now() + 60_000);
          setWrongPinCount(0);
          setPinError("3 wrong PINs. Exit is locked for 1 minute.");
        } else {
          setPinError(`PIN did not match (${nextWrong}/3).`);
        }
        return;
      }
    } else {
      const ok = await verifyAdultPin(pin, pinHash);
      if (!ok) {
        const nextWrong = wrongPinCount + 1;
        setWrongPinCount(nextWrong);
        if (nextWrong >= 3) {
          setPinLockedUntil(Date.now() + 60_000);
          setWrongPinCount(0);
          setPinError("3 wrong PINs. Exit is locked for 1 minute.");
        } else {
          setPinError(`PIN did not match (${nextWrong}/3).`);
        }
        return;
      }
    }

    setWrongPinCount(0);
    setPinLockedUntil(null);
    await handleSaveSession(state);
    setShowPin(false);
    stopAllAudio();
    const destination =
      isPreview && sessionStorage.getItem("wonder-world-preview-return") !== "teacher"
        ? "/owner"
        : "/teacher";
    await navigate({ to: destination });
  }

  async function saveObservationNote() {
    if (!playSession || !observationNote.trim() || !adultId) return;
    const { error } = await supabase.from("observations").insert({
      session_id: playSession.id,
      student_id: playSession.focus_student_id,
      teacher_id: adultId,
      note: observationNote.trim(),
    });
    if (!error) setNoteSaved(true);
  }

  async function handleSaveQuickObservation(payload: QuickObservationPayload) {
    if (!adultId) return;
    setSavingQuickObs(true);
    try {
      let savedOnline = false;
      if (navigator.onLine) {
        const insertPayload: Database["public"]["Tables"]["observations"]["Insert"] = {
          session_id: playSession?.id ?? null,
          class_id: playSession?.class_id ?? null,
          student_id: payload.studentId,
          teacher_id: adultId,
          note: payload.note,
          theme_id: payload.themeId,
          outcome_code: payload.outcomeCode,
          competency_code: activeLesson?.competencyCode ?? null,
          status: payload.status,
          observation_scope: payload.scope,
        };
        const { error } = await supabase.from("observations").insert(insertPayload);
        if (!error) {
          savedOnline = true;
        } else if (playSession?.id) {
          // Graceful fallback for databases where migration 0008 hasn't been applied yet
          const legacyRes = await supabase.from("observations").insert({
            session_id: playSession.id,
            student_id: payload.studentId,
            teacher_id: adultId,
            note: `[${payload.outcomeCode} · ${payload.status}] ${payload.note}`,
          });
          savedOnline = !legacyRes.error;
        }
      }
      if (!savedOnline) {
        try {
          const prev = JSON.parse(localStorage.getItem("wonder-local-observations") ?? "[]") as unknown[];
          localStorage.setItem(
            "wonder-local-observations",
            JSON.stringify([
              { id: crypto.randomUUID(), created_at: new Date().toISOString(), ...payload },
              ...(Array.isArray(prev) ? prev : []),
            ].slice(0, 50)),
          );
        } catch {
          // Ignore storage unavailability
        }
      }
      setQuickObsToast(savedOnline ? "Observation saved!" : "Saved locally for sync!");
      setShowQuickObsDrawer(false);
      window.setTimeout(() => setQuickObsToast(""), 3200);
    } finally {
      setSavingQuickObs(false);
    }
  }

  function startClassroomLesson(lesson: LessonPlanRecord, mode: InteractionMode) {
    stopAllAudio();
    const targetSlug = lesson.gameSlug || "color-match-sort";
    const entry = CATALOG_DATA.find((c) => c.slug === targetSlug) ?? CATALOG_DATA[0]!;
    setActiveLesson(lesson);
    setInteractionMode(mode);
    setActiveLessonStepIdx(0);
    launchHubGame(entry);
    setShowClassroomHome(false);
  }

  if (!ready) {
    return (
      <main className="flex h-dvh w-screen items-center justify-center bg-sky-100 text-[28px] font-bold text-slate-800">
        Loading The Centennial School…
      </main>
    );
  }

  const currentExpandedTask: ExpandedTask = {
    kind: "expanded",
    id: `${slug}-${state.roundIndex}-${state.currentRound.taskKey}`,
    prompt: state.currentRound.data.prompt[state.language],
    hint: state.currentRound.data.hint[state.language],
    success: state.language === "hi" ? "बहुत अच्छा!" : "Lovely job!",
    picture: config.icon,
    skillTag: config.template,
    skillDomain: config.domains[0] ?? "cognitive",
    audioText: state.currentRound.data.prompt[state.language],
    template: config.template,
    level: state.currentRound.level,
    data: state.currentRound.data,
    config,
  };

  const idea =
    config.followUp ??
    AWAY_FROM_SCREEN_IDEAS[slug] ??
    AWAY_FROM_SCREEN_IDEAS["count-objects"];

  function launchHubGame(entry: CatalogEntry) {
    stopAllAudio();
    savedTaskIndices.current.clear();
    const nextCfg = buildSessionConfig(entry.slug, { catalogKey: entry.slug });
    const nextSeed = Math.floor(Date.now() % 1_000_000) + 31;
    const nextSessionId = crypto.randomUUID();
    setSlug(entry.slug);
    setTitleEn(entry.en);
    setTitleHi(entry.hi);
    setConfig(nextCfg);
    setSeed(nextSeed);
    setElapsedMs(0);
    setSessionStartedAt(Date.now());
    setTaskStartedAt(Date.now());
    setObservationNote("");
    setNoteSaved(false);
    const nextRecent = [entry.slug, ...recentSlugs.filter((x) => x !== entry.slug)].slice(0, 6);
    setRecentSlugs(nextRecent);
    try {
      localStorage.setItem("wonder-recent-games", JSON.stringify(nextRecent));
    } catch {
      // Ignore storage error.
    }

    // Track this newly picked game as a real branch session so the Owner dashboard updates.
    if (!isPreview && playSession) {
      const startedAt = new Date().toISOString();
      const nextSnapshot = createPlaySessionSnapshot({
        id: nextSessionId,
        classId: playSession.class_id,
        gameId: playSession.game_id,
        gameSlug: entry.slug,
        gameConfig: JSON.parse(JSON.stringify(nextCfg)),
        ageGroup: ageBand,
        language: state.language,
        mode: playSession.mode,
        focusStudentId: playSession.focus_student_id,
        studentIds: playSession.student_ids,
        teacherId: playSession.teacher_id,
        startedAt,
      });
      setPlaySession(nextSnapshot);
      saveActivePlaySession(nextSnapshot);
      if (navigator.onLine) {
        void upsertSessionRecord({
          id: nextSessionId,
          class_id: nextSnapshot.class_id,
          teacher_id: nextSnapshot.teacher_id,
          game_id: nextSnapshot.game_id,
          game_slug: entry.slug,
          language: nextSnapshot.language,
          mode: nextSnapshot.mode,
          started_at: startedAt,
          status: "live",
          completed: false,
          student_ids: nextSnapshot.student_ids,
        }).then((saved) => {
          if (!saved.ok) {
            queuePlaySessionWrite(nextSnapshot);
          } else if (saved.resolvedGameId && saved.resolvedGameId !== nextSnapshot.game_id) {
            const updated = { ...nextSnapshot, game_id: saved.resolvedGameId };
            setPlaySession(updated);
            saveActivePlaySession(updated);
          }
        });
      } else {
        queuePlaySessionWrite(nextSnapshot);
      }
    }

    const firstRound = generateRound(nextCfg, 1, nextSeed, { ageBand, roundIndex: 0 });
    dispatch({
      type: "RESTART",
      sessionClientId: nextSessionId,
      seed: nextSeed,
      firstRound,
    });
    setShowChildHub(false);
  }

  const activeLessonStep: LessonStepId | null =
    activeLesson && activeLessonStepIdx >= 0 && activeLessonStepIdx < activeLesson.enabledSteps.length
      ? (activeLesson.enabledSteps[activeLessonStepIdx] ?? null)
      : null;

  return (
    <div className="relative h-dvh w-screen overflow-hidden select-none">
      {showClassroomHome ? (
        <ClassroomHomeView
          teacherName={classroomTeacherName}
          classNameLabel={classroomClassName}
          curriculumLevel={classroomLevel}
          language={state.language}
          roster={classroomRoster}
          activeLessonId={activeLesson?.id ?? null}
          onSelectLesson={(lesson) => setActiveLesson(lesson)}
          onStartLesson={startClassroomLesson}
          onBrowseThemesOrGames={() => {
            setShowClassroomHome(false);
            setShowChildHub(true);
          }}
          onToggleLanguage={(language) => dispatch({ type: "SWITCH_LANGUAGE", language })}
          onOpenPinExit={() => {
            if (isPreview) {
              const dest =
                sessionStorage.getItem("wonder-world-preview-return") === "teacher"
                  ? "/teacher"
                  : "/owner";
              void navigate({ to: dest });
              return;
            }
            setPin("");
            setPinError("");
            setShowPin(true);
          }}
        />
      ) : activeLesson && activeLessonStep && activeLessonStep !== "interactive-game" ? (
        <ClassroomLessonSequenceCard
          lesson={activeLesson}
          stepId={activeLessonStep}
          language={state.language}
          interactionMode={interactionMode}
          onChangeInteractionMode={setInteractionMode}
          onAdvanceStep={() => {
            if (activeLessonStepIdx + 1 >= activeLesson.enabledSteps.length) {
              setActiveLessonStepIdx(-1);
              setShowClassroomHome(true);
            } else {
              setActiveLessonStepIdx((i) => i + 1);
            }
          }}
          onJumpToGame={() => {
            const gameStepIdx = activeLesson.enabledSteps.indexOf("interactive-game");
            setActiveLessonStepIdx(gameStepIdx >= 0 ? gameStepIdx : -1);
          }}
          onOpenObservation={() => setShowQuickObsDrawer(true)}
          onBackHome={() => {
            setActiveLessonStepIdx(-1);
            setShowClassroomHome(true);
          }}
        />
      ) : showChildHub ? (
        <ChildHomeHub
          language={state.language}
          recentSlugs={recentSlugs}
          onToggleLanguage={(language) => dispatch({ type: "SWITCH_LANGUAGE", language })}
          onSelectGame={launchHubGame}
          onOpenAdultExit={() => {
            if (isPreview) {
              void navigate({ to: "/owner" });
              return;
            }
            setPin("");
            setPinError("");
            setShowPin(true);
          }}
        />
      ) : (
      <GameShell
        titleEn={titleEn}
        titleHi={titleHi}
        slug={slug}
        config={config}
        state={state}
        dispatch={dispatch}
        isPreview={isPreview}
        stickerKey={stickerKey}
        elapsedMs={elapsedMs || Date.now() - sessionStartedAt}
        onSaveSession={handleSaveSession}
        onRestart={handleRestart}
        onConfigChange={(opts) => {
          if (typeof opts.level === "number") {
            const nextLvl = Math.max(1, Math.min(3, opts.level));
            const nextRound = generateRound(config, nextLvl, seed + nextLvl * 13, {
              ageBand,
              roundIndex: state.roundIndex,
            });
            dispatch({ type: "SET_LEVEL", level: nextLvl, nextRound });
          }
        }}
        onOpenPinExit={() => {
          if (isPreview) {
            const dest =
              sessionStorage.getItem("wonder-world-preview-return") === "teacher"
                ? "/teacher"
                : "/owner";
            void navigate({ to: dest });
            return;
          }
          setPin("");
          setPinError("");
          setShowPin(true);
        }}
        onChooseAnother={() => {
          stopAllAudio();
          if (isPreview) {
            void navigate({ to: "/owner" });
          } else {
            setShowChildHub(true);
          }
        }}
        teacherSummarySlot={
          !isPreview && playSession ? (
            <div className="w-full max-w-[740px] space-y-3 rounded-3xl bg-amber-50/90 p-5 text-left">
              <p className="text-[20px] font-bold text-amber-950">
                Away-from-screen idea:{" "}
                <span className="font-normal">
                  {state.language === "hi" ? idea?.hi : idea?.en}
                </span>
              </p>
              <div className="flex flex-wrap gap-2">
                <input
                  className="min-h-[52px] flex-1 rounded-xl border border-amber-200 bg-white px-4 text-[18px]"
                  placeholder="Optional teacher observation note…"
                  value={observationNote}
                  onChange={(e) => setObservationNote(e.target.value)}
                />
                <Button
                  type="button"
                  disabled={noteSaved || !observationNote.trim()}
                  onClick={() => void saveObservationNote()}
                >
                  {noteSaved ? "Saved" : "Save note"}
                </Button>
              </div>
            </div>
          ) : null
        }
      >
        {({ stage, scale, locked }) =>
          offlineBlocked ? (
            <div className="rounded-3xl bg-white/95 p-8 text-center shadow-xl">
              <h2 className="text-[34px] font-bold text-slate-900">Connection paused</h2>
              <p className="mt-2 text-[24px] text-slate-600">
                This activity needs an internet connection.
              </p>
            </div>
          ) : (
            <EngineStage
              key={`${slug}-${state.roundIndex}-${state.currentRound.taskKey}`}
              task={currentExpandedTask}
              slug={slug}
              language={state.language}
              disabled={locked}
              paused={state.paused}
              hintLevel={state.hintLevel}
              stage={stage}
              scale={scale}
              gameState={state}
              dispatch={dispatch}
              onSuccess={(metrics) =>
                dispatch({
                  type: "SUBMIT_CORRECT",
                  metrics,
                  timeMs: Date.now() - taskStartedAt,
                })
              }
              onRetry={() => dispatch({ type: "SUBMIT_RETRY" })}
            />
          )
        }
      </GameShell>
      )}

      {!showClassroomHome && !showChildHub && (!activeLesson || activeLessonStep === "interactive-game" || activeLessonStep === null) && (
        <ClassroomPersistentBar
          language={state.language}
          interactionMode={interactionMode}
          paused={state.paused}
          muted={audioMuted}
          volume={audioVolume}
          onToggleInteractionMode={() =>
            setInteractionMode((m) =>
              m === "teacher-led" ? "touchscreen" : m === "touchscreen" ? "both" : "teacher-led",
            )
          }
          onGoHome={() => {
            const inProgress =
              state.phase === "awaiting-input" ||
              state.phase === "feedback" ||
              state.phase === "next-task";
            if (inProgress && state.roundIndex > 0) {
              setConfirmLeaveTarget("home");
              return;
            }
            stopAllAudio();
            setActiveLessonStepIdx(-1);
            setShowClassroomHome(true);
          }}
          onReplayAudio={() => speakPrompt(state.currentRound.data.prompt[state.language], state.language)}
          onHint={() => dispatch({ type: "REQUEST_HELP" })}
          onNextQuestion={() => {
            if (state.phase === "intro") {
              dispatch({ type: "START_PLAY" });
            } else if (state.phase === "awaiting-input") {
              dispatch({ type: "SUBMIT_CORRECT", metrics: { teacher_advanced: 1 } });
            }
          }}
          onRandomQuestion={() => {
            const randSeed = Math.floor((Date.now() + state.roundIndex * 31) % 1_000_000) + 13;
            const nextRound = generateRound(config, state.gentleLevel, randSeed, {
              ageBand,
              usedTaskKeys: state.usedTaskKeys,
              roundIndex: state.roundIndex,
            });
            dispatch({ type: "SET_LEVEL", level: state.gentleLevel, nextRound });
          }}
          onToggleMute={() => {
            const next = !audioMuted;
            setAudioMuted(next);
            setAudioMutedState(next);
          }}
          onChangeVolume={(vol) => {
            const prev = getVoiceSettings();
            setVoiceSettings({ ...prev, volume: vol });
            setAudioVolume(vol);
            if (audioMuted && vol > 0) {
              setAudioMuted(false);
              setAudioMutedState(false);
            }
          }}
          onToggleLanguage={() =>
            dispatch({ type: "SWITCH_LANGUAGE", language: state.language === "en" ? "hi" : "en" })
          }
          onTogglePause={() => dispatch({ type: state.paused ? "RESUME" : "PAUSE" })}
          onRestart={() => handleRestart(1)}
          onOpenQuickObservation={() => setShowQuickObsDrawer(true)}
          onExit={() => {
            const inProgress =
              state.phase === "awaiting-input" ||
              state.phase === "feedback" ||
              state.phase === "next-task";
            if (inProgress && state.roundIndex > 0 && !isPreview) {
              setConfirmLeaveTarget("exit");
              return;
            }
            if (isPreview) {
              const dest =
                sessionStorage.getItem("wonder-world-preview-return") === "teacher"
                  ? "/teacher"
                  : "/owner";
              void navigate({ to: dest });
              return;
            }
            setPin("");
            setPinError("");
            setShowPin(true);
          }}
        />
      )}

      {confirmLeaveTarget && (
        <div
          className="fixed inset-0 z-[95] grid place-items-center bg-slate-900/50 p-5 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Leave unsaved classroom activity"
        >
          <div className="ww-panel w-full max-w-md space-y-4 rounded-3xl bg-white p-6 shadow-2xl">
            <h3 className="ww-display text-xl text-slate-900">
              {state.language === "hi"
                ? "गतिविधि से बाहर निकलें?"
                : "Leave current activity?"}
            </h3>
            <p className="text-sm text-slate-600">
              {state.language === "hi"
                ? "इस गतिविधि के कुछ प्रश्न अभी बाकी हैं। आपकी अब तक की प्रगति सहेज ली जाएगी।"
                : "There are still rounds remaining in this lesson. Your partial progress will be saved safely."}
            </p>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setConfirmLeaveTarget(null)}
              >
                {state.language === "hi" ? "वापस खेलें" : "Stay in Activity"}
              </Button>
              <Button
                type="button"
                onClick={() => {
                  const target = confirmLeaveTarget;
                  setConfirmLeaveTarget(null);
                  void handleSaveSession(state);
                  stopAllAudio();
                  if (target === "home") {
                    setActiveLessonStepIdx(-1);
                    setShowClassroomHome(true);
                  } else {
                    setPin("");
                    setPinError("");
                    setShowPin(true);
                  }
                }}
              >
                {state.language === "hi" ? "सहेजकर बाहर जाएँ" : "Save & Continue"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {quickObsToast && (
        <div className="fixed top-4 left-1/2 z-50 -translate-x-1/2 rounded-full bg-emerald-700 px-5 py-2 text-sm font-bold text-white shadow-lg">
          {quickObsToast}
        </div>
      )}

      {showQuickObsDrawer && (
        <QuickObservationDrawer
          roster={classroomRoster}
          defaultThemeId={activeLesson?.themeId ?? config.themes?.[0] ?? "colours"}
          defaultOutcomeCode={activeLesson?.outcomeCode ?? "C-2.1(1)"}
          saving={savingQuickObs}
          onSave={(payload) => void handleSaveQuickObservation(payload)}
          onClose={() => setShowQuickObsDrawer(false)}
        />
      )}

      {showPin && (
        <div className="fixed inset-0 z-[100] grid place-items-center bg-slate-900/50 p-5 backdrop-blur-sm">
          <form
            className="ww-panel w-full max-w-sm space-y-4 rounded-3xl bg-white p-7 shadow-2xl"
            onSubmit={(e) => {
              e.preventDefault();
              void verifyAndEndSession();
            }}
          >
            <h2 className="ww-display text-2xl text-slate-900">
              {pinHash === null ? "Create your 4-digit adult PIN" : "Enter adult PIN to exit"}
            </h2>
            <p className="text-sm text-slate-600">
              {pinHash === null
                ? "Set a 4-digit PIN once so children stay safely inside the learning zone."
                : "Enter your teacher PIN or the school owner's PIN."}
            </p>
            <input
              className="h-14 w-full rounded-xl border-2 border-slate-300 bg-white px-4 text-center text-2xl tracking-[0.5em]"
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
              autoFocus
              required
            />
            {pinError !== "" && <p className="text-sm font-semibold text-rose-600">{pinError}</p>}
            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                className="min-h-12 flex-1"
                onClick={() => setShowPin(false)}
              >
                Stay in activity
              </Button>
              <Button className="min-h-12 flex-1">Confirm</Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
