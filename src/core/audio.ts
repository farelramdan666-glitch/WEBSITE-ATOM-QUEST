/**
 * Audio Manager ATOM QUEST v2.2.0:
 * - BGM: 6 track MP3 asli dengan crossfade halus (~850ms), anti-overlap ketat, dan autoplay unlock aman
 * - SFX: Web Audio API Synthesizer (one-shot, DynamicsCompressor, cooldown anti-spam 80ms)
 * - Mute BGM & Mute SFX terpisah, tersimpan di localStorage via settings
 */

export type BgmTrack = "main" | "materi" | "lab" | "game" | "quiz" | "pet";

export type SfxName =
  | "ui_click"
  | "nav_switch"
  | "login_success"
  | "name_saved"
  | "materi_done"
  | "lab_particle_add"
  | "lab_complete"
  | "pet_catch"
  | "pet_miss"
  | "pet_tap"
  | "pet_feed"
  | "pet_levelup"
  | "quiz_correct"
  | "quiz_wrong"
  | "quiz_finish"
  // Alias kompatibilitas lama
  | "click"
  | "correct"
  | "wrong"
  | "levelup"
  | "buy";

export interface SfxOptions {
  particle?: "proton" | "neutron" | "electron";
  combo?: number;
}

const BGM_FILES: Record<BgmTrack, string> = {
  main: "/audio/bgm/quantum-lab.mp3",
  materi: "/audio/bgm/quantum-bloom.mp3",
  lab: "/audio/bgm/curious-synthesis.mp3",
  game: "/audio/bgm/pulse-lab.mp3",
  quiz: "/audio/bgm/mind-maze.mp3",
  pet: "/audio/bgm/egg-hatching.mp3",
};

const BGM_VOLUME = 0.3;
const BGM_CROSSFADE_MS = 850;
const SFX_VOLUME = 0.85;
const SFX_COOLDOWN_MS = 80;
const UI_DEBOUNCE_MS = 95;

/* ==================== WEB AUDIO SFX SYNTH ==================== */

let ctx: AudioContext | null = null;
let sfxGain: GainNode | null = null;
let noiseBuf: AudioBuffer | null = null;
let sfxOn = false;
const lastPlayed: Record<string, number> = {};
let lastUiNavPlayed = 0;

function canonicalSfxKey(name: SfxName): string {
  switch (name) {
    case "click":
      return "ui_click";
    case "correct":
      return "quiz_correct";
    case "wrong":
      return "quiz_wrong";
    case "levelup":
      return "pet_levelup";
    default:
      return name;
  }
}

function ensureContext(): AudioContext | null {
  try {
    if (!ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.knee.value = 12;
      comp.ratio.value = 6;
      comp.attack.value = 0.003;
      comp.release.value = 0.12;
      sfxGain = ctx.createGain();
      sfxGain.gain.value = sfxOn ? SFX_VOLUME : 0;
      sfxGain.connect(comp).connect(ctx.destination);
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function getNoiseBuffer(c: AudioContext): AudioBuffer {
  if (noiseBuf && noiseBuf.sampleRate === c.sampleRate) return noiseBuf;
  const len = Math.floor(c.sampleRate * 0.25);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  noiseBuf = buf;
  return buf;
}

function playTone(
  dest: AudioNode,
  freq: number,
  offset: number,
  dur: number,
  type: OscillatorType,
  vol: number,
  endFreq?: number,
  attack = 0.012
) {
  if (!ctx) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  const t = ctx.currentTime + offset;
  o.frequency.setValueAtTime(freq, t);
  if (endFreq !== undefined) {
    o.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + dur);
  }
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(dest);
  o.start(t);
  o.stop(t + dur + 0.03);
}

function playNoise(
  dest: AudioNode,
  offset: number,
  dur: number,
  vol: number,
  filterFreq: number,
  filterType: BiquadFilterType = "bandpass",
  q = 2
) {
  if (!ctx) return;
  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer(ctx);
  const flt = ctx.createBiquadFilter();
  flt.type = filterType;
  flt.frequency.value = filterFreq;
  flt.Q.value = q;
  const g = ctx.createGain();
  const t = ctx.currentTime + offset;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(flt).connect(g).connect(dest);
  src.start(t);
  src.stop(t + dur + 0.02);
}

export function sfx(name: SfxName, opts?: SfxOptions) {
  if (!sfxOn) return;
  const now = performance.now();
  const baseKey = canonicalSfxKey(name);
  const key = opts?.particle ? `${baseKey}:${opts.particle}` : baseKey;
  if (now - (lastPlayed[key] ?? 0) < SFX_COOLDOWN_MS) return;

  // Guard/debounce lintas ui_click & nav_switch agar klik tombol + transisi rute/state tidak bunyi ganda
  if (baseKey === "ui_click" || baseKey === "nav_switch") {
    if (now - lastUiNavPlayed < UI_DEBOUNCE_MS) return;
    lastUiNavPlayed = now;
  }
  lastPlayed[key] = now;

  const c = ensureContext();
  if (!c || !sfxGain) return;
  const out = sfxGain;

  switch (name) {
    case "ui_click":
    case "click":
      playTone(out, 520, 0, 0.075, "triangle", 0.16, 740, 0.006);
      playTone(out, 1040, 0, 0.045, "sine", 0.06, 780, 0.004);
      break;
    case "nav_switch":
      playNoise(out, 0, 0.12, 0.055, 2200, "bandpass", 1.5);
      playTone(out, 660, 0.03, 0.15, "sine", 0.11, 880, 0.01);
      break;
    case "login_success":
      playTone(out, 523.25, 0, 0.2, "triangle", 0.18, undefined, 0.01);
      playTone(out, 783.99, 0.12, 0.3, "sine", 0.2, undefined, 0.012);
      playTone(out, 1046.5, 0.14, 0.24, "sine", 0.08, undefined, 0.015);
      break;
    case "name_saved":
      playTone(out, 740, 0, 0.07, "triangle", 0.14, undefined, 0.005);
      playTone(out, 987.77, 0.07, 0.2, "sine", 0.16, undefined, 0.01);
      break;
    case "materi_done":
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        playTone(out, f, i * 0.09, 0.28, "triangle", 0.16, undefined, 0.008);
        playTone(out, f * 2, i * 0.09, 0.18, "sine", 0.05, undefined, 0.008);
      });
      break;
    case "lab_particle_add": {
      const p = opts?.particle ?? "proton";
      if (p === "proton") {
        playTone(out, 280, 0, 0.13, "triangle", 0.18, 240, 0.006);
      } else if (p === "neutron") {
        playTone(out, 440, 0, 0.09, "sine", 0.16, 390, 0.004);
        playNoise(out, 0, 0.035, 0.04, 1400, "bandpass", 4);
      } else {
        playTone(out, 880, 0, 0.11, "sine", 0.13, 1180, 0.005);
      }
      break;
    }
    case "lab_complete":
      [523.25, 659.25, 783.99, 987.77, 1318.5].forEach((f, i) => {
        playTone(out, f, i * 0.07, 0.45, "sine", 0.12, undefined, 0.03);
      });
      break;
    case "pet_catch": {
      const boost = Math.min(opts?.combo ?? 0, 8);
      const base = 660 * Math.pow(2, boost / 12);
      playTone(out, base, 0, 0.09, "triangle", 0.17, base * 1.25, 0.005);
      playTone(out, base * 1.5, 0.05, 0.12, "sine", 0.12, undefined, 0.006);
      break;
    }
    case "pet_miss":
      playTone(out, 240, 0, 0.18, "triangle", 0.15, 130, 0.008);
      break;
    case "pet_tap":
      playTone(out, 587.33, 0, 0.1, "sine", 0.14, 783.99, 0.008);
      playTone(out, 880, 0.07, 0.14, "triangle", 0.1, 1046.5, 0.01);
      break;
    case "pet_feed":
      playNoise(out, 0, 0.045, 0.08, 1800, "bandpass", 2.5);
      playNoise(out, 0.075, 0.045, 0.08, 2100, "bandpass", 2.5);
      playTone(out, 587.33, 0.14, 0.16, "triangle", 0.15, 783.99, 0.008);
      break;
    case "pet_levelup":
    case "levelup":
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
        playTone(out, f, i * 0.095, 0.3, "triangle", 0.17, undefined, 0.008);
        playTone(out, f * 2, i * 0.095 + 0.02, 0.2, "sine", 0.06, undefined, 0.01);
      });
      break;
    case "quiz_correct":
    case "correct":
      playTone(out, 523.25, 0, 0.13, "sine", 0.18, undefined, 0.006);
      playTone(out, 783.99, 0.085, 0.22, "triangle", 0.18, undefined, 0.008);
      break;
    case "quiz_wrong":
    case "wrong":
      playTone(out, 210, 0, 0.14, "triangle", 0.14, 165, 0.008);
      playTone(out, 155, 0.09, 0.14, "sine", 0.12, 130, 0.008);
      break;
    case "quiz_finish":
      [523.25, 659.25, 783.99, 987.77, 1046.5].forEach((f, i) => {
        const last = i === 4;
        playTone(out, f, i * 0.11, last ? 0.45 : 0.22, "triangle", last ? 0.2 : 0.15, undefined, 0.008);
      });
      break;
    case "buy":
      playTone(out, 880, 0, 0.08, "triangle", 0.13, undefined, 0.005);
      playTone(out, 1174.66, 0.07, 0.16, "sine", 0.14, undefined, 0.006);
      break;
  }
}

/* ==================== MP3 BGM CROSSFADE PLAYER ==================== */

const BGM_SWITCH_DEBOUNCE_MS = 120;

let musicOn = false;
let userUnlocked = false;
let bgmRouteAllowed = true;
let autoplayBlocked = false;
let lastAutoUnlockAt = 0;
let currentTrack: BgmTrack = "main";
let activeTrack: BgmTrack | null = null;
let activeDeck: HTMLAudioElement | null = null;
let activeDeckConfirmed = false;
let fadingDeck: HTMLAudioElement | null = null;
let fadeRaf: number | null = null;
let switchDebounceTimer: number | null = null;
let fadeSeq = 0;

const audioStateListeners = new Set<() => void>();
function emitAudioState() {
  audioStateListeners.forEach((fn) => {
    try {
      fn();
    } catch {
      // abaikan
    }
  });
}

export function subscribeAudioState(fn: () => void): () => void {
  audioStateListeners.add(fn);
  return () => {
    audioStateListeners.delete(fn);
  };
}

export function setBgmRouteAllowed(allowed: boolean) {
  bgmRouteAllowed = allowed;
  if (!allowed) stopBgm();
}

function stopDeck(deck: HTMLAudioElement | null) {
  if (!deck) return;
  try {
    deck.pause();
    deck.volume = 0;
    deck.currentTime = 0;
  } catch {
    // abaikan
  }
}

function clearSwitchDebounce() {
  if (switchDebounceTimer !== null) {
    window.clearTimeout(switchDebounceTimer);
    switchDebounceTimer = null;
  }
}

function clearFade() {
  if (fadeRaf !== null) {
    window.cancelAnimationFrame(fadeRaf);
    fadeRaf = null;
  }
  if (fadingDeck) {
    stopDeck(fadingDeck);
    fadingDeck = null;
  }
}

function createDeck(track: BgmTrack): HTMLAudioElement {
  const a = new Audio(BGM_FILES[track]);
  a.loop = true;
  a.preload = "auto";
  a.volume = 0;
  return a;
}

function crossfadeTo(track: BgmTrack, durationMs = BGM_CROSSFADE_MS, fromGesture = false) {
  if (!musicOn || !bgmRouteAllowed || document.hidden) return;
  if (!fromGesture && !userUnlocked) return;

  // Sudah benar-benar terkonfirmasi bermain untuk track yang sama
  if (activeDeck && activeTrack === track && activeDeckConfirmed && !activeDeck.paused) {
    if (fadeRaf === null) activeDeck.volume = BGM_VOLUME;
    return;
  }

  // Jika autoplay non-gestur untuk track yang sama masih buffering, jangan buat ulang dari non-gestur
  if (!fromGesture && activeDeck && activeTrack === track && !activeDeckConfirmed) {
    return;
  }

  const seq = ++fadeSeq;
  const wasSilentBefore = !activeDeckConfirmed || !activeDeck || activeDeck.paused;
  const canReusePending = Boolean(
    fromGesture && activeDeck && activeTrack === track && !activeDeckConfirmed && !activeDeck.error
  );

  let outgoing: HTMLAudioElement | null = null;
  let incoming: HTMLAudioElement;

  if (canReusePending && activeDeck) {
    // Gunakan ulang deck yang sudah mulai buffering agar play() di dalam gestur pengguna langsung jalan instan
    incoming = activeDeck;
    outgoing = fadingDeck;
  } else {
    clearFade();
    if (activeDeck && activeDeckConfirmed && !activeDeck.paused) {
      outgoing = activeDeck;
    } else if (activeDeck) {
      stopDeck(activeDeck);
    }
    incoming = createDeck(track);
    fadingDeck = outgoing;
    activeDeck = incoming;
    activeTrack = track;
    activeDeckConfirmed = false;
  }

  const startVolOut = outgoing ? outgoing.volume : 0;

  if (fromGesture && wasSilentBefore) {
    lastAutoUnlockAt = performance.now();
  }

  void incoming
    .play()
    .then(() => {
      if (seq !== fadeSeq) {
        if (incoming !== activeDeck) stopDeck(incoming);
        return;
      }
      if (!musicOn || !bgmRouteAllowed || document.hidden) {
        stopDeck(incoming);
        stopDeck(outgoing);
        fadingDeck = null;
        activeDeck = null;
        activeTrack = null;
        activeDeckConfirmed = false;
        emitAudioState();
        return;
      }

      activeDeckConfirmed = true;
      userUnlocked = true;
      autoplayBlocked = false;
      if (fromGesture && wasSilentBefore) {
        lastAutoUnlockAt = performance.now();
      }
      emitAudioState();

      if (durationMs <= 50) {
        incoming.volume = BGM_VOLUME;
        stopDeck(outgoing);
        fadingDeck = null;
        return;
      }

      // Mulai timer ramping tepat saat audio baru benar-benar mulai bermain
      const startTime = performance.now();
      const baseFloor = outgoing ? 0 : 0.14;
      const step = (now: number) => {
        if (seq !== fadeSeq) return;
        if (!musicOn || !bgmRouteAllowed || document.hidden) {
          fadeRaf = null;
          stopDeck(outgoing);
          stopDeck(incoming);
          fadingDeck = null;
          activeDeck = null;
          activeTrack = null;
          activeDeckConfirmed = false;
          emitAudioState();
          return;
        }
        const t = Math.min(1, (now - startTime) / durationMs);
        // Kurva equal-power (sin/cos) agar perpindahan volume halus tanpa lonjakan
        const inGain = baseFloor + (1 - baseFloor) * Math.sin(t * Math.PI * 0.5);
        const outGain = Math.cos(t * Math.PI * 0.5);
        incoming.volume = Math.min(BGM_VOLUME, BGM_VOLUME * inGain);
        if (outgoing) outgoing.volume = Math.max(0, startVolOut * outGain);

        if (t < 1) {
          fadeRaf = window.requestAnimationFrame(step);
        } else {
          fadeRaf = null;
          incoming.volume = BGM_VOLUME;
          stopDeck(outgoing);
          fadingDeck = null;
        }
      };
      fadeRaf = window.requestAnimationFrame(step);
    })
    .catch(() => {
      if (seq !== fadeSeq) {
        if (incoming !== activeDeck) stopDeck(incoming);
        return;
      }
      // Autoplay / gestur awal ditolak browser -> bersihkan state dan biarkan listener gestur tetap aktif
      activeDeckConfirmed = false;
      stopDeck(incoming);
      if (outgoing && !outgoing.paused) {
        activeDeck = outgoing;
        activeDeckConfirmed = true;
        activeTrack = currentTrack;
      } else {
        activeDeck = null;
        activeTrack = null;
        userUnlocked = false;
        autoplayBlocked = true;
      }
      fadingDeck = null;
      emitAudioState();
    });
}

export function isBgmPlaying(): boolean {
  return Boolean(activeDeck && activeDeckConfirmed && !activeDeck.paused);
}

export function isAutoplayBlocked(): boolean {
  return Boolean(musicOn && bgmRouteAllowed && autoplayBlocked && !isBgmPlaying());
}

export function wasJustAutoUnlocked(windowMs = 500): boolean {
  return lastAutoUnlockAt > 0 && performance.now() - lastAutoUnlockAt < windowMs;
}

/**
 * Coba memutar BGM segera saat halaman dimuat (termasuk halaman pembuka /#/).
 * Bila kebijakan autoplay browser memblokir (NotAllowedError), error ditangani senyap,
 * state `autoplayBlocked` ditandai, dan BGM akan langsung menyala pada gestur pertama.
 */
export function tryAutoplayBgm(track?: BgmTrack) {
  if (track) currentTrack = track;
  if (!musicOn || !bgmRouteAllowed || document.hidden) return;
  if (isBgmPlaying() && activeTrack === currentTrack) return;
  userUnlocked = true;
  crossfadeTo(currentTrack, 550, false);
}

export function unlockAudio(playNow = true, track?: BgmTrack) {
  userUnlocked = true;
  ensureContext();
  if (track) currentTrack = track;
  if (!playNow || !musicOn || !bgmRouteAllowed || document.hidden) return;
  if (isBgmPlaying() && activeTrack === currentTrack) return;
  crossfadeTo(currentTrack, activeDeckConfirmed ? BGM_CROSSFADE_MS : 450, true);
}

export function startBgm(track?: BgmTrack) {
  clearSwitchDebounce();
  if (track) currentTrack = track;
  userUnlocked = true;
  if (!musicOn || !bgmRouteAllowed || document.hidden) return;

  if (activeDeck && activeTrack === currentTrack && activeDeckConfirmed) {
    if (activeDeck.paused) {
      activeDeck.volume = BGM_VOLUME;
      void activeDeck
        .play()
        .then(() => {
          autoplayBlocked = false;
          emitAudioState();
        })
        .catch(() => {
          activeDeckConfirmed = false;
          userUnlocked = false;
          autoplayBlocked = true;
          emitAudioState();
        });
    }
    return;
  }
  crossfadeTo(currentTrack, activeDeckConfirmed ? BGM_CROSSFADE_MS : 450, true);
}

export function stopBgm() {
  clearSwitchDebounce();
  fadeSeq++;
  clearFade();
  stopDeck(activeDeck);
  activeDeck = null;
  activeTrack = null;
  activeDeckConfirmed = false;
  autoplayBlocked = false;
  emitAudioState();
}

/**
 * Ganti track BGM dengan crossfade halus (~850ms) + debounce singkat 120ms agar perpindahan rute cepat
 * tidak memicu race condition atau double-play.
 */
export function setBgmTrack(track: BgmTrack) {
  if (currentTrack === track && isBgmPlaying() && activeTrack === track) {
    return;
  }
  currentTrack = track;
  clearSwitchDebounce();
  if (!musicOn || !userUnlocked || !bgmRouteAllowed || document.hidden) return;
  switchDebounceTimer = window.setTimeout(() => {
    switchDebounceTimer = null;
    if (!musicOn || !userUnlocked || !bgmRouteAllowed || document.hidden) return;
    crossfadeTo(currentTrack, BGM_CROSSFADE_MS, false);
  }, BGM_SWITCH_DEBOUNCE_MS);
}

/**
 * Pemetaan rute -> BGM:
 * - Main Theme (Quantum Lab.mp3): Landing, Beranda, Profil, Tentang, menu daftar
 * - Sesi spesifik: Materi (/materi/:id), Lab (/lab/:id), Game (/game/:id), Kuis (/kuis/:id), Pet (/pet*)
 */
export function bgmTrackForRoute(path: string): BgmTrack {
  const seg = path.split("?")[0].split("/").filter(Boolean);
  const head = seg[0] ?? "";
  const sub = seg[1] ?? "";
  if (head === "pet") return "pet";
  if (head === "materi" && sub) return "materi";
  if (head === "lab" && sub) return "lab";
  if (head === "game" && sub) return "game";
  if (head === "kuis" && sub) return "quiz";
  return "main";
}

export function configureAudio(opts: { music: boolean; sfx: boolean }) {
  sfxOn = opts.sfx;
  const wasMusic = musicOn;
  musicOn = opts.music;

  if (ctx && sfxGain) {
    sfxGain.gain.cancelScheduledValues(ctx.currentTime);
    sfxGain.gain.setValueAtTime(sfxOn ? SFX_VOLUME : 0, ctx.currentTime);
  }
  if (!musicOn) {
    stopBgm();
  } else if (!wasMusic && bgmRouteAllowed) {
    startBgm(currentTrack);
  }
}

// Pause BGM saat tab tidak aktif, lanjutkan halus saat kembali aktif
if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      fadeSeq++;
      clearFade();
      if (activeDeck && !activeDeck.paused) activeDeck.pause();
    } else if (musicOn && userUnlocked && bgmRouteAllowed) {
      if (activeDeck && activeDeckConfirmed) {
        activeDeck.volume = BGM_VOLUME;
        void activeDeck.play().catch(() => {});
      } else {
        tryAutoplayBgm(currentTrack);
      }
    }
  });
}
