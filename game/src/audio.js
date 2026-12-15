// Tiny WebAudio chimes: no audio files, everything is synthesised.
let ctx = null;
function tone(freq, at, dur, type = 'sine', gain = 0.12) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(gain, ctx.currentTime + at);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + dur);
  o.connect(g).connect(ctx.destination);
  o.start(ctx.currentTime + at); o.stop(ctx.currentTime + at + dur + 0.02);
}
export function unlockAudio() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
}
export function playFound(combo) {
  if (!ctx) return;
  const base = 660 + Math.min(combo, 8) * 55;
  tone(base, 0, 0.16); tone(base * 1.5, 0.07, 0.22);
}
export function playMiss() { if (ctx) tone(170, 0, 0.18, 'triangle', 0.09); }
export function playHint() { if (ctx) { tone(1046, 0, 0.14); tone(1318, 0.1, 0.18); } }
export function playWin() {
  if (!ctx) return;
  [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, i * 0.13, 0.3));
}
export function playTick() { if (ctx) tone(980, 0, 0.05, 'square', 0.03); }
