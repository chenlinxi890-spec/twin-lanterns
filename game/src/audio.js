// audio.js — tiny synthesized sound effects (WebAudio, no audio files).

let context = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function ensureContext() {
  if (!context) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    context = new AudioCtor();
  }
  if (context.state === 'suspended') context.resume();
  return context;
}

function tone(freq, start, duration, type = 'sine', gain = 0.16) {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  const at = ctx.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, at);
  amp.gain.setValueAtTime(0.0001, at);
  amp.gain.exponentialRampToValueAtTime(gain, at + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.0001, at + duration);
  osc.connect(amp).connect(ctx.destination);
  osc.start(at);
  osc.stop(at + duration + 0.05);
}

export function playFound(streak) {
  const base = 660 + Math.min(streak, 8) * 45;
  tone(base, 0, 0.22, 'sine', 0.18);
  tone(base * 1.5, 0.07, 0.3, 'sine', 0.14);
}

export function playMiss() {
  tone(196, 0, 0.22, 'triangle', 0.14);
  tone(147, 0.08, 0.28, 'triangle', 0.12);
}

export function playHint() {
  tone(880, 0, 0.16, 'sine', 0.1);
  tone(1174, 0.1, 0.24, 'sine', 0.1);
}

export function playTick() {
  tone(1046, 0, 0.07, 'square', 0.045);
}

export function playWin() {
  [523, 659, 784, 1046].forEach((freq, i) => tone(freq, i * 0.13, 0.42, 'sine', 0.16));
}

export function playLose() {
  [392, 330, 262].forEach((freq, i) => tone(freq, i * 0.18, 0.4, 'triangle', 0.14));
}
