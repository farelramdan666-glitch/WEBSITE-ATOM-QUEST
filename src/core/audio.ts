/**
 * Audio Manager berbasis Web Audio API Synthesizer (100% offline-ready, tanpa berkas MP3).
 * - Channel terpisah: BGM (loop, volume rendah ~0.28) & SFX (one-shot dengan DynamicsCompressor + cooldown anti-spam 80ms)
 * - 4 BGM tematik: lobby (96 BPM), lab (104 BPM), game (118 BPM), quiz (110 BPM)
 * - 15+ event SFX + alias lama ("click", "correct", "wrong", "levelup", "buy")
 * - Hormati autoplay policy browser: AudioContext hanya dimulai/resume setelah interaksi pengguna pertama
 */

export type BgmTrack = "lobby" | "lab" | "game" | "quiz";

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
  /** Untuk lab_particle_add: beda suara proton / neutron / elektron */
  particle?: "proton" | "neutron" | "electron";
  /** Untuk pet_catch: nada naik halus mengikuti combo streak */
  combo?: number;
}

const BGM_VOLUME = 0.28;
const SFX_VOLUME = 0.85;
const SFX_COOLDOWN_MS = 80;

let ctx: AudioContext | null = null;
let bgmGain: GainNode | null = null;
let sfxGain: GainNode | null = null;
let noiseBuf: AudioBuffer | null = null;

let sfxOn = true;
let musicOn = true;
let currentTrack: BgmTrack = "lobby";
let bgmTimer: number | null = null;
let bgmStarted = false;
let step = 0;

const lastPlayed: Record<string, number> = {};

function ensureContext(): AudioContext | null {
  try {
    if (!ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();

      // Master BGM channel
      bgmGain = ctx.createGain();
      bgmGain.gain.value = musicOn ? BGM_VOLUME : 0.0001;
      bgmGain.connect(ctx.destination);

      // Master SFX channel dengan limiter/compressor ringan agar spam tap tidak clipping
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.knee.value = 12;
      comp.ratio.value = 6;
      comp.attack.value = 0.003;
      comp.release.value = 0.12;
      sfxGain = ctx.createGain();
      sfxGain.gain.value = sfxOn ? SFX_VOLUME : 0.0001;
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

/* ==================== SFX ONE-SHOT ==================== */

export function sfx(name: SfxName, opts?: SfxOptions) {
  if (!sfxOn) return;
  const now = performance.now();
  const key = opts?.particle ? `${name}:${opts.particle}` : name;
  if (now - (lastPlayed[key] ?? 0) < SFX_COOLDOWN_MS) return;
  lastPlayed[key] = now;

  const c = ensureContext();
  if (!c || !sfxGain) return;
  const out = sfxGain;

  switch (name) {
    case "ui_click":
    case "click":
      // Soft tactile bubble pop / rounded marimba transient (~85ms)
      playTone(out, 520, 0, 0.075, "triangle", 0.16, 740, 0.006);
      playTone(out, 1040, 0, 0.045, "sine", 0.06, 780, 0.004);
      break;

    case "nav_switch":
      // Light airy whoosh swipe + soft glass chime (~190ms)
      playNoise(out, 0, 0.12, 0.055, 2200, "bandpass", 1.5);
      playTone(out, 660, 0.03, 0.15, "sine", 0.11, 880, 0.01);
      break;

    case "login_success":
      // Warm ascending two-note major chime (~420ms)
      playTone(out, 523.25, 0, 0.2, "triangle", 0.18, undefined, 0.01);
      playTone(out, 783.99, 0.12, 0.3, "sine", 0.2, undefined, 0.012);
      playTone(out, 1046.5, 0.14, 0.24, "sine", 0.08, undefined, 0.015);
      break;

    case "name_saved":
      // Crisp confirmation tick + soft-synth lock confirmation (~280ms)
      playTone(out, 740, 0, 0.07, "triangle", 0.14, undefined, 0.005);
      playTone(out, 987.77, 0.07, 0.2, "sine", 0.16, undefined, 0.01);
      break;

    case "materi_done":
      // Bright major triad bell arpeggio (~600ms)
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        playTone(out, f, i * 0.09, 0.28, "triangle", 0.16, undefined, 0.008);
        playTone(out, f * 2, i * 0.09, 0.18, "sine", 0.05, undefined, 0.008);
      });
      break;

    case "lab_particle_add": {
      const p = opts?.particle ?? "proton";
      if (p === "proton") {
        // Warm low-mid pluck
        playTone(out, 280, 0, 0.13, "triangle", 0.18, 240, 0.006);
      } else if (p === "neutron") {
        // Neutral soft woodblock
        playTone(out, 440, 0, 0.09, "sine", 0.16, 390, 0.004);
        playNoise(out, 0, 0.035, 0.04, 1400, "bandpass", 4);
      } else {
        // Bright airy blip (electron)
        playTone(out, 880, 0, 0.11, "sine", 0.13, 1180, 0.005);
      }
      break;
    }

    case "lab_complete":
      // Sparkling harmonic chord swell with gentle shimmer (~750ms)
      [523.25, 659.25, 783.99, 987.77, 1318.5].forEach((f, i) => {
        playTone(out, f, i * 0.07, 0.45, "sine", 0.12, undefined, 0.03);
      });
      break;

    case "pet_catch": {
      // Cheerful coin-like marimba pop, rising pitch on combo streak
      const boost = Math.min(opts?.combo ?? 0, 8);
      const base = 660 * Math.pow(2, boost / 12);
      playTone(out, base, 0, 0.09, "triangle", 0.17, base * 1.25, 0.005);
      playTone(out, base * 1.5, 0.05, 0.12, "sine", 0.12, undefined, 0.006);
      break;
    }

    case "pet_miss":
      // Muted rubbery thud, gentle downward pitch drop (~200ms)
      playTone(out, 240, 0, 0.18, "triangle", 0.15, 130, 0.008);
      break;

    case "pet_tap":
      // Cute cozy purr-chime / soft squeak-pop (~220ms)
      playTone(out, 587.33, 0, 0.1, "sine", 0.14, 783.99, 0.008);
      playTone(out, 880, 0.07, 0.14, "triangle", 0.1, 1046.5, 0.01);
      break;

    case "pet_feed":
      // Crunchy happy bite + warm chime (~320ms)
      playNoise(out, 0, 0.045, 0.08, 1800, "bandpass", 2.5);
      playNoise(out, 0.075, 0.045, 0.08, 2100, "bandpass", 2.5);
      playTone(out, 587.33, 0.14, 0.16, "triangle", 0.15, 783.99, 0.008);
      break;

    case "pet_levelup":
    case "levelup":
      // Joyful sparkle fanfare arpeggio (~800ms)
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
        playTone(out, f, i * 0.095, 0.3, "triangle", 0.17, undefined, 0.008);
        playTone(out, f * 2, i * 0.095 + 0.02, 0.2, "sine", 0.06, undefined, 0.01);
      });
      break;

    case "quiz_correct":
    case "correct":
      // Crisp positive ding-chime, clean major fifth (~280ms)
      playTone(out, 523.25, 0, 0.13, "sine", 0.18, undefined, 0.006);
      playTone(out, 783.99, 0.085, 0.22, "triangle", 0.18, undefined, 0.008);
      break;

    case "quiz_wrong":
    case "wrong":
      // Soft low muted bonk, short & neutral (~220ms)
      playTone(out, 210, 0, 0.14, "triangle", 0.14, 165, 0.008);
      playTone(out, 155, 0.09, 0.14, "sine", 0.12, 130, 0.008);
      break;

    case "quiz_finish":
      // Uplifting short synth-marimba cadence (~950ms)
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

/* ==================== 4 BGM LOOPS ==================== */

const semi = (baseHz: number, n: number) => baseHz * Math.pow(2, n / 12);

interface TrackDef {
  bpm: number; // eighth-note tick = 30000 / bpm
  baseHz: number;
  melody: (number | null)[];
  bass: (number | null)[];
  chord: number[][];
  tick: (c: AudioContext, dest: AudioNode, s: number, def: TrackDef) => void;
}

const TRACKS: Record<BgmTrack, TrackDef> = {
  // A. Lobby, Materi, Info/Tentang: 96 BPM, C major, soft marimba + warm Rhodes chords
  lobby: {
    bpm: 96,
    baseHz: 261.63, // C4
    melody: [0, null, 4, 7, 9, null, 7, 4, 2, null, 5, 9, 7, null, 4, null],
    bass: [-12, null, null, null, -7, null, null, null, -10, null, null, null, -5, null, null, null],
    chord: [
      [0, 4, 7],
      [-3, 0, 4],
      [-7, -3, 0],
      [-5, -1, 2],
    ],
    tick: (_c, dest, s, def) => {
      const i = s % def.melody.length;
      const m = def.melody[i];
      if (m !== null) playTone(dest, semi(def.baseHz, m + 12), 0, 0.26, "triangle", 0.085, undefined, 0.008);
      const b = def.bass[i];
      if (b !== null) playTone(dest, semi(def.baseHz, b), 0, 0.55, "sine", 0.09, undefined, 0.02);
      if (i % 4 === 0) {
        const ch = def.chord[Math.floor(i / 4) % def.chord.length];
        ch.forEach((n) => playTone(dest, semi(def.baseHz, n), 0, 0.72, "sine", 0.032, undefined, 0.04));
      }
    },
  },

  // B. Lab & Eksperimen: 104 BPM, F major sparkly bell arpeggios + soft kalimba + subtle snap
  lab: {
    bpm: 104,
    baseHz: 349.23, // F4
    melody: [0, 4, 7, 11, 12, 7, 4, null, 2, 5, 9, 12, 9, 5, 2, null],
    bass: [-12, null, null, null, -12, null, null, null, -10, null, null, null, -5, null, null, null],
    chord: [
      [0, 4, 7],
      [-3, 0, 4],
    ],
    tick: (_c, dest, s, def) => {
      const i = s % def.melody.length;
      const m = def.melody[i];
      if (m !== null) {
        playTone(dest, semi(def.baseHz, m), 0, 0.24, "sine", 0.075, undefined, 0.006);
        if (i % 2 === 0) playTone(dest, semi(def.baseHz, m + 12), 0.02, 0.18, "sine", 0.03, undefined, 0.006);
      }
      const b = def.bass[i];
      if (b !== null) playTone(dest, semi(def.baseHz, b), 0, 0.65, "triangle", 0.065, undefined, 0.03);
      if (i % 4 === 2) playNoise(dest, 0, 0.035, 0.032, 2600, "bandpass", 3);
    },
  },

  // C. Game & Mini-Game Pet: 118 BPM, bouncy chiptune-meets-marimba + soft percussion
  game: {
    bpm: 118,
    baseHz: 261.63, // C4
    melody: [0, 4, 7, 12, 9, 7, 4, 7, 5, 9, 12, 14, 12, 9, 7, null],
    bass: [-12, null, -12, null, -7, null, -7, null, -7, null, -5, null, -12, null, -5, null],
    chord: [
      [0, 4, 7],
      [5, 9, 12],
    ],
    tick: (_c, dest, s, def) => {
      const i = s % def.melody.length;
      const m = def.melody[i];
      if (m !== null) playTone(dest, semi(def.baseHz, m + 12), 0, 0.16, "triangle", 0.09, undefined, 0.005);
      const b = def.bass[i];
      if (b !== null) playTone(dest, semi(def.baseHz, b), 0, 0.18, "triangle", 0.095, undefined, 0.008);
      // Soft kick on 0, 4, 8, 12; crisp soft hi-hat on off-beats
      if (i % 4 === 0) playTone(dest, 110, 0, 0.09, "sine", 0.11, 48, 0.004);
      if (i % 2 === 1) playNoise(dest, 0, 0.028, 0.028, 5200, "highpass", 1);
    },
  },

  // D. Kuis (Fokus & Tegang Ringan): 110 BPM, steady soft ticking + muted pluck bass + subtle synth motif
  quiz: {
    bpm: 110,
    baseHz: 220, // A3
    melody: [0, null, null, 3, null, null, 7, null, 5, null, null, 3, null, null, 2, null],
    bass: [-12, null, -12, null, -9, null, -9, null, -7, null, -7, null, -5, null, -5, null],
    chord: [],
    tick: (_c, dest, s, def) => {
      const i = s % def.melody.length;
      // Steady soft rhythmic tick
      playNoise(dest, 0, 0.022, i % 4 === 0 ? 0.042 : 0.02, i % 4 === 0 ? 2800 : 4000, "bandpass", 4);
      const b = def.bass[i];
      if (b !== null) playTone(dest, semi(def.baseHz, b), 0, 0.16, "triangle", 0.085, undefined, 0.006);
      const m = def.melody[i];
      if (m !== null) playTone(dest, semi(def.baseHz, m + 12), 0, 0.24, "sine", 0.065, undefined, 0.01);
    },
  },
};

function startLoop() {
  if (bgmTimer !== null) {
    window.clearInterval(bgmTimer);
    bgmTimer = null;
  }
  if (!musicOn || !bgmStarted || document.hidden) return;
  const def = TRACKS[currentTrack];
  const intervalMs = Math.round(30000 / def.bpm); // eighth note
  bgmTimer = window.setInterval(() => {
    if (!musicOn || !ctx || !bgmGain || document.hidden) return;
    def.tick(ctx, bgmGain, step++, def);
  }, intervalMs);
}

export function startBgm(track?: BgmTrack) {
  if (track) currentTrack = track;
  if (!musicOn) return;
  const c = ensureContext();
  if (!c) return;
  if (bgmGain) {
    bgmGain.gain.cancelScheduledValues(c.currentTime);
    bgmGain.gain.setTargetAtTime(BGM_VOLUME, c.currentTime, 0.08);
  }
  if (bgmStarted && bgmTimer !== null) return;
  bgmStarted = true;
  startLoop();
}

export function stopBgm() {
  if (bgmTimer !== null) {
    window.clearInterval(bgmTimer);
    bgmTimer = null;
  }
  bgmStarted = false;
  if (ctx && bgmGain) {
    bgmGain.gain.cancelScheduledValues(ctx.currentTime);
    bgmGain.gain.setValueAtTime(0, ctx.currentTime);
  }
}

export function setBgmTrack(track: BgmTrack) {
  if (currentTrack === track) return;
  currentTrack = track;
  step = 0;
  if (bgmStarted && musicOn) {
    startLoop();
  }
}

export function bgmTrackForRoute(path: string): BgmTrack {
  if (path.startsWith("/kuis/")) return "quiz";
  if (path.startsWith("/lab")) return "lab";
  if (path.startsWith("/game") || path.startsWith("/pet")) return "game";
  return "lobby";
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
  } else if (!wasMusic && ctx) {
    startBgm();
  }
}

// Hentikan penjadwalan BGM saat tab browser tidak aktif agar hemat baterai & tidak menumpuk
if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (bgmTimer !== null) {
        window.clearInterval(bgmTimer);
        bgmTimer = null;
      }
    } else if (bgmStarted && musicOn) {
      startLoop();
    }
  });
}
