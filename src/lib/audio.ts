"use client";

let sharedContext: AudioContext | null = null;
let ambientTimer: ReturnType<typeof setInterval> | null = null;
let ambientStep = 0;

function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedContext) sharedContext = new AudioCtx();
  if (sharedContext.state === "suspended") void sharedContext.resume();
  return sharedContext;
}

function tone(freq: number, duration: number, volume = 0.08, delay = 0, type: OscillatorType = "sine") {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.04);
}

export function playEffect(kind: "tap" | "knock" | "pop" | "sparkle" | "unlock" | "celebrate") {
  if (kind === "tap") {
    tone(520, 0.11, 0.045, 0, "triangle");
  } else if (kind === "knock") {
    tone(145, 0.14, 0.1, 0, "triangle");
    tone(115, 0.12, 0.07, 0.03, "sine");
  } else if (kind === "pop") {
    tone(310, 0.08, 0.09, 0, "sine");
    tone(680, 0.14, 0.07, 0.04, "triangle");
  } else if (kind === "sparkle") {
    [784, 988, 1174].forEach((f, i) => tone(f, 0.25, 0.045, i * 0.07, "sine"));
  } else if (kind === "unlock") {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.4, 0.055, i * 0.09, "triangle"));
  } else if (kind === "celebrate") {
    [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.5, 0.06, i * 0.11, "sine"));
  }
}

export function setAmbientMusic(enabled: boolean) {
  if (ambientTimer) {
    clearInterval(ambientTimer);
    ambientTimer = null;
  }
  if (!enabled) return;
  const notes = [392, 493.88, 587.33, 659.25, 587.33, 493.88, 440, 523.25];
  const playStep = () => {
    const freq = notes[ambientStep % notes.length];
    ambientStep++;
    tone(freq, 0.95, 0.026, 0, "sine");
    if (ambientStep % 4 === 1) tone(freq / 2, 1.4, 0.018, 0.06, "triangle");
  };
  playStep();
  ambientTimer = setInterval(playStep, 1050);
}
