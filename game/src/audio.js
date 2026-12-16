// Tiny WebAudio synth: soft chimes for finds, a low thud for misses.
// No audio files, nothing loads from the network.

let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type, gain) {
  const ac = ensure();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const t = ac.currentTime + at;
  amp.gain.setValueAtTime(0, t);
  amp.gain.linearRampToValueAtTime(gain, t + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export function playFind(combo) {
  const base = 660 * Math.pow(2, Math.min(combo, 8) / 12);
  tone(base, 0, 0.35, 'sine', 0.16);
  tone(base * 1.5, 0.07, 0.4, 'sine', 0.12);
}

export function playMiss() {
  tone(150, 0, 0.22, 'triangle', 0.14);
  tone(112, 0.05, 0.26, 'triangle', 0.1);
}

export function playHint() {
  tone(880, 0, 0.3, 'sine', 0.08);
  tone(1174, 0.12, 0.35, 'sine', 0.07);
}

export function playWin() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.13, 0.55, 'sine', 0.14));
}

export function playLose() {
  [392, 330, 262].forEach((f, i) => tone(f, i * 0.18, 0.5, 'triangle', 0.11));
}

export function toggleMute() {
  muted = !muted;
  return muted;
}
