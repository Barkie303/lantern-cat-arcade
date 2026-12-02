// Tiny WebAudio synth: claw swipes, grazes, hits, level-ups, and a soft sea ambience. No files.
let audioContext = null;
let muted = false;
let ambienceNodes = null;

export function ensureAudioStarted() {
  if (!audioContext) {
    try { audioContext = new (window.AudioContext || window.webkitAudioContext)(); } catch { audioContext = null; }
  }
  if (audioContext?.state === 'suspended') audioContext.resume();
}
export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }

function playTone(frequency, duration, type, volume, slideTo) {
  if (!audioContext || muted) return;
  const t = audioContext.currentTime;
  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();
  osc.type = type; osc.frequency.setValueAtTime(frequency, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + duration);
  gain.gain.setValueAtTime(volume, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
  osc.connect(gain); gain.connect(audioContext.destination);
  osc.start(t); osc.stop(t + duration + 0.02);
}
export function playClawSwipe() { playTone(700, 0.09, 'sawtooth', 0.05, 220); }
export function playGrazeChime(multiplier) { playTone(520 + multiplier * 90, 0.12, 'sine', 0.09, 900 + multiplier * 90); }
export function playEnemyPop() { playTone(300, 0.1, 'square', 0.06, 90); }
export function playCatHurt() { playTone(200, 0.22, 'sawtooth', 0.12, 70); }
export function playBankBurn() { playTone(600, 0.3, 'triangle', 0.11, 120); }
export function playLevelUp() { [523, 659, 784].forEach((f, i) => setTimeout(() => playTone(f, 0.16, 'sine', 0.09), i * 70)); }
export function playBossRoar() { playTone(90, 0.6, 'sawtooth', 0.14, 55); }
export function playDashWhoosh() { playTone(400, 0.12, 'sine', 0.06, 900); }
export function startSeaAmbience() {
  if (!audioContext || ambienceNodes) return;
  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();
  osc.type = 'sine'; osc.frequency.value = 55; gain.gain.value = 0.015;
  osc.connect(gain); gain.connect(audioContext.destination); osc.start();
  ambienceNodes = { osc, gain };
}
