// LANTERN CAT tuning: arena size, palette, and every balance number in one place.
export const ARENA_WIDTH = 1280;
export const ARENA_HEIGHT = 800;
export const LAMP_X = 640;
export const LAMP_Y = 215;
export const LAMP_MAX_HP = 100;
export const CAT_MAX_HEARTS = 3;
export const GRAZE_RING_RADIUS = 86;
export const CLAW_RANGE = 118;
export const CLAW_ARC_RADIANS = 1.9;
export const POINT_BLANK_RANGE = 52;
export const BANK_MAX_MULTIPLIER = 9;
export const TOTAL_STORMS = 12;

export const PALETTE = {
  deepNavy: '#0a1633',
  seaNavy: '#12275c',
  tealAccent: '#2dd4bf',
  lampAmber: '#ffb340',
  lampGlow: '#ffd98a',
  catOrange: '#f59e0b',
  scarfRed: '#e11d48',
  stormPurple: '#8b7bb8',
  jellyPink: '#f472b6',
  gullWhite: '#f8fafc',
  crabRed: '#ef4444',
  eelTeal: '#22d3ee',
  whaleSlate: '#5b7aa5',
  inkOutline: '#0b1020',
  hudCream: '#fff7e0',
  dangerRed: '#ff4d6d',
  bankGold: '#ffd60a',
};

export const TUNING = {
  catSpeed: 300,
  catRadius: 26,
  dashSpeed: 820,
  dashTime: 0.16,
  dashCooldown: 1.1,
  spinCooldown: 4.5,
  spinRadius: 150,
  spinDamage: 2,
  clawDamage: 1,
  clawCooldown: 0.28,
  invulnerableAfterHit: 1.1,
  fireflyMagnetRadius: 150,
  xpPerLevelBase: 8,
  beamHalfAngle: 0.42,
  beamSlowFactor: 0.38,
  grazeBankGainPerGraze: 14,
  bankDecayPerSecond: 2.2,
};

export function scoreForKill(basePoints, bankMultiplier, pointBlank) {
  return Math.round(basePoints * bankMultiplier * (pointBlank ? 2 : 1));
}
export function bankMultiplierFromBank(bankPoints) {
  return Math.min(BANK_MAX_MULTIPLIER, 1 + Math.floor(bankPoints / 60));
}
export function xpNeededForLevel(level) {
  return TUNING.xpPerLevelBase + level * 5;
}
