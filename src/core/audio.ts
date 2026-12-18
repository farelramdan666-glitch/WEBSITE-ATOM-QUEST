// Audio sintetis (WebAudio) agar tetap berfungsi offline tanpa berkas mp3.
type Sfx = "click" | "correct" | "wrong" | "levelup" | "buy";

let ctx: AudioContext | null = null;
let sfxOn = true;
let musicOn = true;
let bgmTimer: number | null = null;
let bgmStarted = false;
let step = 0;

function ac(): AudioContext | null {
  try {
    if (!ctx) {
      const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctx = new C();
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq: number, start: number, dur: number, type: OscillatorType, vol: number) {
  const c = ac();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  const t = c.currentTime + start;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}

export function sfx(name: Sfx) {
  if (!sfxOn) return;
  switch (name) {
    case "click":
      tone(660, 0, 0.08, "triangle", 0.12);
      break;
    case "correct":
      tone(523, 0, 0.12, "sine", 0.18);
      tone(784, 0.1, 0.2, "sine", 0.18);
      break;
    case "wrong":
      tone(220, 0, 0.18, "sawtooth", 0.08);
      tone(165, 0.14, 0.25, "sawtooth", 0.08);
      break;
    case "levelup":
      [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.25, "triangle", 0.18));
      break;
    case "buy":
      tone(880, 0, 0.08, "square", 0.07);
      tone(1175, 0.08, 0.14, "square", 0.07);
      break;
  }
}

const MELODY = [0, 2, 4, 7, 9, 7, 4, 2, 0, 4, 7, 12, 9, 7, 4, 2];
const BASE = 261.63;
const semi = (n: number) => BASE * Math.pow(2, n / 12);

function bgmTick() {
  if (!musicOn) return;
  const n = MELODY[step % MELODY.length];
  tone(semi(n), 0, 0.5, "sine", 0.035);
  if (step % 4 === 0) tone(semi(n - 12), 0, 0.9, "triangle", 0.04);
  step++;
}

export function startBgm() {
  if (!musicOn || bgmStarted) return;
  if (!ac()) return;
  bgmStarted = true;
  bgmTimer = window.setInterval(bgmTick, 420);
}

export function stopBgm() {
  if (bgmTimer) window.clearInterval(bgmTimer);
  bgmTimer = null;
  bgmStarted = false;
}

export function configureAudio(opts: { music: boolean; sfx: boolean }) {
  sfxOn = opts.sfx;
  const was = musicOn;
  musicOn = opts.music;
  if (!musicOn) stopBgm();
  else if (!was && musicOn && bgmStarted === false && ctx) startBgm();
}
