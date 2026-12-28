import type { Language } from "@/lib/i18n";
import { getAudioEntry, type AcousticSignature } from "@/lib/audio-manifest";

export type VoiceSettingsValue = {
  en: string;
  hi: string;
  rate: number;
  volume: number;
  muted?: boolean | undefined;
};

export type SfxKind =
  | "tap"
  | "pop"
  | "snap"
  | "ding"
  | "whoosh"
  | "applause"
  | "oops"
  | "success"
  | "celebrate"
  | "hint"
  | "knock"
  | "clink"
  | "splash";

export type SpeechState = {
  speaking: boolean;
  caption: string;
  language: Language;
};

let audioCtx: AudioContext | null = null;
let voiceSettings: VoiceSettingsValue = { en: "", hi: "", rate: 0.72, volume: 0.55 };
let activeAudio: HTMLAudioElement | null = null;
let speechState: SpeechState = { speaking: false, caption: "", language: "en" };
let paused = false;
let speechFallbackTimer: ReturnType<typeof setTimeout> | null = null;
let activeClipTimer: ReturnType<typeof setTimeout> | null = null;
let musicInterval: ReturnType<typeof setInterval> | null = null;
let musicGainNode: GainNode | null = null;
let musicStep = 0;

const speechListeners = new Set<(state: SpeechState) => void>();

function notifySpeechState(next: SpeechState): void {
  speechState = next;
  updateMusicDucking(next.speaking);
  speechListeners.forEach((listener) => {
    try {
      listener(next);
    } catch {
      // Ignore listener errors.
    }
  });
}

export function subscribeSpeechState(listener: (state: SpeechState) => void): () => void {
  speechListeners.add(listener);
  listener(speechState);
  return () => {
    speechListeners.delete(listener);
  };
}

export function getSpeechState(): SpeechState {
  return speechState;
}

export function setVoiceSettings(settings: VoiceSettingsValue): void {
  voiceSettings = {
    ...settings,
    rate: Math.max(0.55, Math.min(1.0, settings.rate)),
    volume: Math.max(0, Math.min(0.6, settings.volume)),
    muted: Boolean(settings.muted ?? voiceSettings.muted),
  };
  updateMusicDucking(speechState.speaking);
}

export function setAudioMuted(muted: boolean): void {
  voiceSettings = { ...voiceSettings, muted };
  if (muted) {
    cancelSpeechOnly();
  }
  updateMusicDucking(speechState.speaking);
}

export function isAudioMuted(): boolean {
  return Boolean(voiceSettings.muted) || voiceSettings.volume <= 0.01;
}

export function getVoiceSettings(): VoiceSettingsValue {
  return voiceSettings;
}

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") {
    return null;
  }
  const AudioCtor = window.AudioContext;
  if (typeof AudioCtor !== "function") {
    return null;
  }
  if (audioCtx === null) {
    audioCtx = new AudioCtor();
  }
  return audioCtx;
}

function updateMusicDucking(duck: boolean): void {
  const ctx = audioCtx;
  if (!ctx || !musicGainNode) return;
  try {
    const base = Math.min(0.06, voiceSettings.volume * 0.09);
    const target = paused ? 0.0001 : duck ? base * 0.25 : base;
    musicGainNode.gain.setTargetAtTime(Math.max(0.0001, target), ctx.currentTime, 0.08);
  } catch {
    // Ignore audio context scheduling errors.
  }
}

export function setAudioPaused(isPaused: boolean): void {
  paused = isPaused;
  if (isPaused) {
    cancelSpeechOnly();
  }
  updateMusicDucking(speechState.speaking);
}

export function startBackgroundMusic(): () => void {
  if (typeof window === "undefined") return () => {};
  const ctx = getAudioContext();
  if (!ctx) return () => {};
  if (musicInterval !== null) return stopBackgroundMusic;

  try {
    if (!musicGainNode) {
      musicGainNode = ctx.createGain();
      musicGainNode.gain.setValueAtTime(0.0001, ctx.currentTime);
      musicGainNode.connect(ctx.destination);
    }
    updateMusicDucking(speechState.speaking);

    // Gentle pentatonic kalimba/marimba pulse every 900ms
    const scale = [261.63, 293.66, 329.63, 392.0, 440.0, 392.0, 329.63, 293.66];
    musicInterval = setInterval(() => {
      if (paused || !audioCtx || !musicGainNode || voiceSettings.volume <= 0.01) return;
      if (audioCtx.state === "suspended") return;
      try {
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const env = audioCtx.createGain();
        osc.type = "sine";
        const freq = scale[musicStep % scale.length] ?? 261.63;
        musicStep += 1;
        osc.frequency.setValueAtTime(freq, now);
        env.gain.setValueAtTime(0.001, now);
        env.gain.exponentialRampToValueAtTime(0.45, now + 0.04);
        env.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
        osc.connect(env);
        env.connect(musicGainNode);
        osc.start(now);
        osc.stop(now + 0.75);
      } catch {
        // Ignore transient oscillator errors.
      }
    }, 920);
  } catch {
    // Autoplay may require user gesture first.
  }
  return stopBackgroundMusic;
}

export function stopBackgroundMusic(): void {
  if (musicInterval !== null) {
    clearInterval(musicInterval);
    musicInterval = null;
  }
  if (musicGainNode && audioCtx) {
    try {
      musicGainNode.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.05);
    } catch {
      // Ignore.
    }
  }
}

export function cancelSpeechOnly(): void {
  if (speechFallbackTimer !== null) {
    clearTimeout(speechFallbackTimer);
    speechFallbackTimer = null;
  }
  if (activeClipTimer !== null) {
    clearTimeout(activeClipTimer);
    activeClipTimer = null;
  }
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.currentTime = 0;
    } catch {
      // Ignore.
    }
    activeAudio = null;
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore.
    }
  }
  if (speechState.speaking) {
    notifySpeechState({ ...speechState, speaking: false });
  }
}

export function stopAllAudio(): void {
  paused = false;
  cancelSpeechOnly();
  stopBackgroundMusic();
  notifySpeechState({ speaking: false, caption: "", language: speechState.language });
}

export function playNote(index: number, drum = false): void {
  if (paused || isAudioMuted()) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  void ctx.resume();
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = drum ? "triangle" : "sine";
    const freqs = [261.63, 329.63, 392, 523.25];
    osc.frequency.setValueAtTime(freqs[index % 4] ?? 261.63, now);
    if (drum) osc.frequency.exponentialRampToValueAtTime(55, now + 0.22);
    gain.gain.setValueAtTime(Math.min(0.16, voiceSettings.volume * 0.28), now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.48);
  } catch {
    // Best-effort.
  }
}

export function playSfx(kind: SfxKind): void {
  if (paused || isAudioMuted()) return;
  const ctx = getAudioContext();
  if (ctx === null) return;
  try {
    void ctx.resume();
    const now = ctx.currentTime;
    const vol = Math.max(0.001, 0.14 * voiceSettings.volume);

    const scheduleTone = (
      freq: number,
      delay: number,
      dur: number,
      type: OscillatorType = "sine",
      endFreq?: number,
      amp = vol,
    ) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + delay);
      if (endFreq !== undefined) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + delay + dur);
      }
      gain.gain.setValueAtTime(0.001, now + delay);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.001, amp), now + delay + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + dur + 0.02);
    };

    switch (kind) {
      case "tap":
        scheduleTone(587.33, 0, 0.09, "sine", 660);
        break;
      case "pop":
        scheduleTone(320, 0, 0.08, "sine", 780, vol * 1.1);
        break;
      case "snap":
        scheduleTone(440, 0, 0.08, "triangle", 660);
        scheduleTone(880, 0.04, 0.1, "sine");
        break;
      case "ding":
        scheduleTone(783.99, 0, 0.25, "sine");
        scheduleTone(1046.5, 0.09, 0.32, "sine");
        break;
      case "whoosh":
        scheduleTone(240, 0, 0.22, "triangle", 520, vol * 0.7);
        break;
      case "oops":
      case "hint":
        scheduleTone(370, 0, 0.12, "sine", 330, vol * 0.8);
        scheduleTone(330, 0.13, 0.15, "sine", 311, vol * 0.7);
        break;
      case "knock":
        scheduleTone(180, 0, 0.07, "triangle", 90, vol * 1.2);
        scheduleTone(185, 0.18, 0.07, "triangle", 90, vol * 1.2);
        scheduleTone(180, 0.36, 0.07, "triangle", 90, vol * 1.1);
        break;
      case "clink":
        scheduleTone(1320, 0, 0.12, "sine");
        scheduleTone(1760, 0.04, 0.15, "sine", undefined, vol * 0.8);
        break;
      case "splash":
        scheduleTone(420, 0, 0.14, "sine", 240, vol * 0.9);
        scheduleTone(620, 0.08, 0.14, "sine", 380, vol * 0.7);
        break;
      case "success":
        scheduleTone(523.25, 0, 0.18, "sine");
        scheduleTone(659.25, 0.1, 0.22, "sine");
        scheduleTone(783.99, 0.2, 0.26, "sine");
        break;
      case "celebrate":
      case "applause":
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, idx) => {
          scheduleTone(freq, idx * 0.09, 0.28, "sine");
        });
        break;
    }
  } catch {
    // Best-effort.
  }
}

export function playChime(kind: "tap" | "success" | "celebrate" | "hint"): void {
  playSfx(kind);
}

/** Pick a variation from 2-3 rotating voice lines without repeating back-to-back. */
export function pickVoiceLine(
  lines: string | string[] | undefined,
  seedIndex: number,
  fallback = "",
): string {
  if (!lines) return fallback;
  if (typeof lines === "string") return lines || fallback;
  if (lines.length === 0) return fallback;
  return lines[Math.abs(seedIndex) % lines.length] ?? fallback;
}

export function speakPrompt(
  text: string,
  language: Language,
  audioUrl?: string,
  onDone?: () => void,
): void {
  cancelSpeechOnly();
  const clean = text.trim();
  if (!clean) {
    onDone?.();
    return;
  }
  if (paused || isAudioMuted()) {
    notifySpeechState({ speaking: false, caption: clean, language });
    onDone?.();
    return;
  }

  if (audioUrl && typeof window !== "undefined") {
    const audio = new Audio(audioUrl);
    activeAudio = audio;
    audio.volume = Math.min(0.6, voiceSettings.volume);
    notifySpeechState({ speaking: true, caption: clean, language });
    audio.onended = () => {
      if (activeAudio === audio) activeAudio = null;
      notifySpeechState({ speaking: false, caption: clean, language });
      onDone?.();
    };
    audio.onerror = () => {
      if (activeAudio === audio) activeAudio = null;
      speakWithSynthesis(clean, language, onDone);
    };
    void audio.play().catch(() => {
      if (activeAudio === audio) activeAudio = null;
      speakWithSynthesis(clean, language, onDone);
    });
    return;
  }

  speakWithSynthesis(clean, language, onDone);
}

function speakWithSynthesis(text: string, language: Language, onDone?: () => void): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    // Caption fallback still runs briefly so mouth-flap and caption plate remain consistent.
    notifySpeechState({ speaking: true, caption: text, language });
    speechFallbackTimer = setTimeout(() => {
      notifySpeechState({ speaking: false, caption: text, language });
      onDone?.();
    }, Math.min(2800, Math.max(900, text.length * 45)));
    return;
  }

  try {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === "hi" ? "hi-IN" : "en-IN";
    utterance.rate = voiceSettings.rate;
    utterance.pitch = 1.05;
    utterance.volume = Math.min(0.6, voiceSettings.volume);
    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find((v) => v.voiceURI === voiceSettings[language]);
    const fallback = voices.find((v) => v.lang.toLowerCase().startsWith(language));
    if (preferred ?? fallback) utterance.voice = preferred ?? fallback ?? null;

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      if (speechFallbackTimer !== null) {
        clearTimeout(speechFallbackTimer);
        speechFallbackTimer = null;
      }
      notifySpeechState({ speaking: false, caption: text, language });
      onDone?.();
    };

    utterance.onstart = () => {
      notifySpeechState({ speaking: true, caption: text, language });
    };
    utterance.onend = finish;
    utterance.onerror = finish;

    notifySpeechState({ speaking: true, caption: text, language });
    window.speechSynthesis.speak(utterance);

    // Safety guard in case speechSynthesis never fires onend (common on headless/some browsers).
    // Scaled for slower, child-friendly speech rates so sentences are never clipped mid-word.
    const maxWait = Math.min(12000, Math.max(2000, text.length * 105));
    speechFallbackTimer = setTimeout(finish, maxWait);
  } catch {
    notifySpeechState({ speaking: false, caption: text, language });
    onDone?.();
  }
}

/** Synthesize expressive acoustic cues (animal/bird/transport/instruments) cleanly offline via Web Audio API. */
export function playAcousticSignature(sig: AcousticSignature): void {
  if (paused || isAudioMuted()) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    void ctx.resume();
    const now = ctx.currentTime;
    const vol = Math.max(0.001, 0.16 * voiceSettings.volume);
    const tone = (
      freqStart: number,
      freqEnd: number,
      delay: number,
      dur: number,
      type: OscillatorType = "sine",
      amp = vol,
    ) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now + delay);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + delay + dur);
      gain.gain.setValueAtTime(0.001, now + delay);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.001, amp), now + delay + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + dur + 0.03);
    };

    switch (sig) {
      case "cow-moo":
        tone(175, 138, 0, 0.85, "sawtooth", vol * 0.65);
        tone(140, 128, 0.72, 0.45, "triangle", vol * 0.55);
        break;
      case "dog-woof":
        tone(340, 150, 0, 0.16, "triangle", vol * 1.1);
        tone(380, 160, 0.28, 0.18, "triangle", vol * 1.1);
        tone(360, 155, 0.58, 0.16, "triangle", vol);
        break;
      case "cat-meow":
        // Warm, unmistakable two-part meow contour with soft harmonic body.
        tone(460, 820, 0, 0.22, "triangle", vol * 1.15);
        tone(820, 420, 0.2, 0.36, "triangle", vol * 1.1);
        tone(490, 760, 0.68, 0.18, "sine", vol * 0.95);
        tone(760, 400, 0.84, 0.3, "sine", vol * 0.9);
        break;
      case "elephant-trumpet":
        tone(280, 640, 0, 0.28, "sawtooth", vol * 0.65);
        tone(640, 440, 0.26, 0.42, "sawtooth", vol * 0.6);
        break;
      case "duck-quack":
        tone(420, 310, 0, 0.14, "sawtooth", vol * 0.55);
        tone(435, 315, 0.24, 0.14, "sawtooth", vol * 0.55);
        tone(425, 300, 0.48, 0.16, "sawtooth", vol * 0.55);
        break;
      case "bird-chirp":
        tone(1450, 2100, 0, 0.11, "sine", vol * 0.9);
        tone(1600, 2300, 0.2, 0.11, "sine", vol * 0.9);
        tone(1520, 2200, 0.42, 0.12, "sine", vol * 0.85);
        break;
      case "owl-hoot":
        tone(390, 370, 0, 0.22, "sine", vol);
        tone(410, 360, 0.3, 0.34, "sine", vol);
        break;
      case "peacock-call":
        tone(680, 980, 0, 0.22, "triangle", vol * 0.75);
        tone(960, 580, 0.22, 0.26, "triangle", vol * 0.7);
        break;
      case "train-chug":
        tone(120, 80, 0, 0.09, "triangle", vol);
        tone(120, 80, 0.14, 0.09, "triangle", vol);
        tone(520, 500, 0.3, 0.28, "triangle", vol * 0.75);
        break;
      case "bus-horn":
        tone(310, 310, 0, 0.14, "triangle", vol * 0.8);
        tone(415, 415, 0.18, 0.18, "triangle", vol * 0.8);
        break;
      case "auto-beep":
        tone(690, 660, 0, 0.1, "square", vol * 0.32);
        tone(690, 660, 0.15, 0.1, "square", vol * 0.32);
        break;
      case "water-splash":
        tone(460, 240, 0, 0.15, "sine", vol * 0.8);
        tone(660, 320, 0.09, 0.16, "sine", vol * 0.7);
        break;
      case "bell-chime":
        tone(987.77, 987.77, 0, 0.28, "sine", vol * 0.9);
        tone(1318.5, 1318.5, 0.1, 0.32, "sine", vol * 0.85);
        break;
      case "drum-tabla":
        tone(190, 72, 0, 0.22, "triangle", vol * 1.15);
        tone(260, 120, 0.2, 0.18, "sine", vol);
        break;
      case "khanjari-shake":
        tone(1800, 2400, 0, 0.06, "triangle", vol * 0.55);
        tone(2100, 1700, 0.1, 0.08, "triangle", vol * 0.55);
        break;
      case "piano-chord":
        tone(261.63, 261.63, 0, 0.34, "sine", vol * 0.8);
        tone(329.63, 329.63, 0.06, 0.34, "sine", vol * 0.75);
        tone(392.0, 392.0, 0.12, 0.36, "sine", vol * 0.75);
        break;
      default:
        tone(523.25, 659.25, 0, 0.2, "sine", vol * 0.8);
        break;
    }
  } catch {
    // Best-effort synthesis.
  }
}

export function resolveManifestKeyForId(rawId: string): string | null {
  const clean = rawId.toLowerCase().replace(/-\d+$/, "");
  for (const prefix of ["animal-", "bird-", "transport-", "instrument-", "colour-", "shape-", "phonics-", "swar-", "vyanjan-", "space-", "vocab-"]) {
    const candidate = `${prefix}${clean}`;
    if (getAudioEntry(candidate)) return candidate;
  }
  if (getAudioEntry(clean)) return clean;
  return null;
}

const audioBlobUrlCache = new Map<string, string>();
const audioBlobInFlight = new Map<string, Promise<string | null>>();

function getCachedAudioSrc(url: string): Promise<string> {
  if (typeof window === "undefined" || typeof fetch !== "function" || typeof URL.createObjectURL !== "function") {
    return Promise.resolve(url);
  }
  const hit = audioBlobUrlCache.get(url);
  if (hit) return Promise.resolve(hit);
  const existingFlight = audioBlobInFlight.get(url);
  if (existingFlight) return existingFlight.then((v) => v ?? url);

  const p = fetch(url)
    .then(async (res) => {
      if (!res.ok) return null;
      const blob = await res.blob();
      const objUrl = URL.createObjectURL(blob);
      audioBlobUrlCache.set(url, objUrl);
      return objUrl;
    })
    .catch(() => null)
    .finally(() => {
      audioBlobInFlight.delete(url);
    });
  audioBlobInFlight.set(url, p);
  return p.then((v) => v ?? url);
}

export function playAudioManifestKey(
  key: string,
  language: Language,
  opts?: { speakAlso?: boolean; maxClipMs?: number; onDone?: () => void },
): void {
  const entry = getAudioEntry(key);
  if (!entry) {
    opts?.onDone?.();
    return;
  }

  const speakAfter = () => {
    if (opts?.speakAlso !== false && !isAudioMuted() && !paused) {
      const line = language === "hi" ? entry.spokenHi : entry.spokenEn;
      speakPrompt(line, language, undefined, opts?.onDone);
    } else {
      notifySpeechState({
        speaking: false,
        caption: language === "hi" ? entry.captionHi : entry.captionEn,
        language,
      });
      opts?.onDone?.();
    }
  };

  // Prefer bundled real animal/bird audio recording cached in memory so replays make zero network requests
  if (entry.localAudioUrl && typeof window !== "undefined" && !isAudioMuted() && !paused) {
    cancelSpeechOnly();
    const rawUrl = entry.localAudioUrl;
    notifySpeechState({
      speaking: true,
      caption: language === "hi" ? entry.captionHi : entry.captionEn,
      language,
    });

    void getCachedAudioSrc(rawUrl).then((resolvedSrc) => {
      if (isAudioMuted() || paused) return;
      const audio = new Audio(resolvedSrc);
      activeAudio = audio;
      audio.volume = Math.min(0.85, Math.max(0.45, voiceSettings.volume * 1.35));
      try {
        audio.playbackRate = 0.92;
        if ("preservesPitch" in audio) {
          (audio as HTMLAudioElement & { preservesPitch: boolean }).preservesPitch = true;
        }
      } catch {
        // Ignore if browser disallows setting playbackRate before load.
      }

      let completed = false;
      const finishClip = (delayMs = 420) => {
        if (completed) return;
        completed = true;
        if (activeClipTimer !== null) {
          clearTimeout(activeClipTimer);
          activeClipTimer = null;
        }
        if (activeAudio === audio) {
          try {
            audio.pause();
            audio.currentTime = 0;
          } catch {
            // Ignore.
          }
          activeAudio = null;
        }
        if (paused || isAudioMuted()) {
          opts?.onDone?.();
          return;
        }
        activeClipTimer = setTimeout(() => {
          activeClipTimer = null;
          speakAfter();
        }, delayMs);
      };

      audio.onended = () => finishClip(420);
      audio.onerror = () => {
        if (activeAudio === audio) activeAudio = null;
        if (entry.acoustic) playAcousticSignature(entry.acoustic);
        finishClip(entry.acoustic ? 950 : 250);
      };
      const clipCap = opts?.maxClipMs ?? 5200;
      activeClipTimer = setTimeout(() => finishClip(350), clipCap);
      void audio.play().catch(() => {
        if (activeAudio === audio) activeAudio = null;
        if (entry.acoustic) playAcousticSignature(entry.acoustic);
        finishClip(entry.acoustic ? 950 : 250);
      });
    });
    return;
  }

  if (entry.acoustic) {
    playAcousticSignature(entry.acoustic);
    activeClipTimer = setTimeout(() => {
      activeClipTimer = null;
      speakAfter();
    }, 950);
    return;
  }
  speakAfter();
}

/** Play real animal/bird sound first, then speak the question prompt cleanly in sync. */
export function playAnimalThenPrompt(
  animalIdOrKey: string,
  promptText: string,
  language: Language,
): void {
  const key = getAudioEntry(animalIdOrKey)
    ? animalIdOrKey
    : resolveManifestKeyForId(animalIdOrKey);
  const entry = key ? getAudioEntry(key) : undefined;
  if (!entry) {
    speakPrompt(promptText, language);
    return;
  }

  if (entry.localAudioUrl && typeof window !== "undefined" && !isAudioMuted() && !paused) {
    cancelSpeechOnly();
    const rawUrl = entry.localAudioUrl;
    notifySpeechState({ speaking: true, caption: promptText, language });
    void getCachedAudioSrc(rawUrl).then((resolvedSrc) => {
      if (isAudioMuted() || paused) return;
      const audio = new Audio(resolvedSrc);
      activeAudio = audio;
      audio.volume = Math.min(0.85, Math.max(0.45, voiceSettings.volume * 1.35));
      try {
        audio.playbackRate = 0.92;
        if ("preservesPitch" in audio) {
          (audio as HTMLAudioElement & { preservesPitch: boolean }).preservesPitch = true;
        }
      } catch {
        // Ignore if browser disallows setting playbackRate before load.
      }
      let done = false;
      const next = (delayMs = 450) => {
        if (done) return;
        done = true;
        if (activeClipTimer !== null) {
          clearTimeout(activeClipTimer);
          activeClipTimer = null;
        }
        if (activeAudio === audio) {
          try {
            audio.pause();
            audio.currentTime = 0;
          } catch {
            // Ignore.
          }
          activeAudio = null;
        }
        if (paused || isAudioMuted()) return;
        activeClipTimer = setTimeout(() => {
          activeClipTimer = null;
          if (!paused) speakPrompt(promptText, language);
        }, delayMs);
      };
      audio.onended = () => next(450);
      audio.onerror = () => {
        if (entry.acoustic) playAcousticSignature(entry.acoustic);
        next(entry.acoustic ? 950 : 250);
      };
      activeClipTimer = setTimeout(() => next(400), 5500);
      void audio.play().catch(() => {
        if (entry.acoustic) playAcousticSignature(entry.acoustic);
        next(entry.acoustic ? 950 : 250);
      });
    });
    return;
  }

  if (entry.acoustic) {
    cancelSpeechOnly();
    notifySpeechState({ speaking: true, caption: promptText, language });
    playAcousticSignature(entry.acoustic);
    activeClipTimer = setTimeout(() => {
      activeClipTimer = null;
      if (!paused) speakPrompt(promptText, language);
    }, 950);
    return;
  }
  speakPrompt(promptText, language);
}

/** Play an object's name clearly in both English and Hindi sequentially without overlap. */
export function speakDualLanguageName(en: string, hi: string, primary: Language): void {
  if (isAudioMuted() || paused) {
    notifySpeechState({ speaking: false, caption: `${en} • ${hi}`, language: primary });
    return;
  }
  const first = primary === "hi" ? hi : en;
  const second = primary === "hi" ? en : hi;
  const secondLang: Language = primary === "hi" ? "en" : "hi";
  speakPrompt(first, primary, undefined, () => {
    if (activeClipTimer !== null) clearTimeout(activeClipTimer);
    activeClipTimer = setTimeout(() => {
      activeClipTimer = null;
      if (!paused && !isAudioMuted()) speakPrompt(second, secondLang);
    }, 450);
  });
}
