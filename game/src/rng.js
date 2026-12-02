// Deterministic seeded random numbers so every run and screenshot is reproducible.
export function createSeededRandom(seed) {
  let state = (seed >>> 0) || 7;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function randomBetween(random, low, high) { return low + random() * (high - low); }
export function randomInt(random, low, highInclusive) { return low + Math.floor(random() * (highInclusive - low + 1)); }
export function pickFromList(random, list) { return list[Math.floor(random() * list.length)]; }
export function readSeedFromUrl() {
  const raw = new URLSearchParams(location.search).get('seed');
  const parsed = Number.parseInt(raw ?? '7', 10);
  return Number.isFinite(parsed) ? parsed : 7;
}
export function readShotNameFromUrl() {
  return new URLSearchParams(location.search).get('shot') ?? '';
}
