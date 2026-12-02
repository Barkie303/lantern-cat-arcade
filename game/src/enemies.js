// Enemy types and their movement brains: chasers, lamp hunters, divers, brutes, and shooters.
import { ARENA_WIDTH, ARENA_HEIGHT, LAMP_X, LAMP_Y, TUNING } from './config.js';

export const ENEMY_TYPES = {
  storm: { hp: 2, speed: 92, radius: 24, points: 100, xp: 1, damage: 1, target: 'cat' },
  hunter: { hp: 2, speed: 118, radius: 20, points: 150, xp: 1, damage: 7, target: 'lamp' },
  jelly: { hp: 7, speed: 38, radius: 30, points: 250, xp: 2, damage: 1, target: 'cat' },
  gull: { hp: 1, speed: 235, radius: 18, points: 180, xp: 1, damage: 1, target: 'cat' },
  crab: { hp: 11, speed: 52, radius: 32, points: 350, xp: 3, damage: 1, target: 'both' },
  eel: { hp: 4, speed: 62, radius: 22, points: 220, xp: 2, damage: 1, target: 'cat' },
};

let nextEnemyId = 1;
export function createEnemy(type, x, y, random, hpScale = 1) {
  const base = ENEMY_TYPES[type];
  return { id: nextEnemyId++, type, x, y, vx: 0, vy: 0, hp: Math.round(base.hp * hpScale),
    maxHp: Math.round(base.hp * hpScale), speed: base.speed, radius: base.radius,
    points: base.points, xp: base.xp, damage: base.damage, target: base.target,
    flash: 0, seedPhase: random() * Math.PI * 2, grazed: false, spawnTimer: 0.6,
    diveTimer: random() * 1.5, diving: 0, shootTimer: 1.4 + random(), slowInBeam: false, knockX: 0, knockY: 0 };
}

export function spawnPositionAtEdge(random) {
  const side = Math.floor(random() * 4);
  if (side === 0) return { x: random() * ARENA_WIDTH, y: -30 };
  if (side === 1) return { x: ARENA_WIDTH + 30, y: random() * ARENA_HEIGHT };
  if (side === 2) return { x: random() * ARENA_WIDTH, y: ARENA_HEIGHT + 30 };
  return { x: -30, y: random() * ARENA_HEIGHT };
}

export function updateEnemyMovement(enemy, cat, dt, beamAngle, time) {
  if (enemy.spawnTimer > 0) { enemy.spawnTimer -= dt; return; }
  enemy.flash = Math.max(0, enemy.flash - dt * 6);
  const lampTargetY = LAMP_Y - 104;
  let tx = cat.x, ty = cat.y;
  if (enemy.target === 'lamp') { tx = LAMP_X; ty = lampTargetY; }
  else if (enemy.target === 'both') {
    const dCat = Math.hypot(cat.x - enemy.x, cat.y - enemy.y);
    const dLamp = Math.hypot(LAMP_X - enemy.x, lampTargetY - enemy.y);
    if (dLamp < dCat) { tx = LAMP_X; ty = lampTargetY; }
  }
  const dx = tx - enemy.x, dy = ty - enemy.y;
  const dist = Math.hypot(dx, dy) || 1;
  let speed = enemy.speed;
  enemy.slowInBeam = isInsideLampBeam(enemy.x, enemy.y, beamAngle);
  if (enemy.slowInBeam) speed *= TUNING.beamSlowFactor;
  if (enemy.type === 'gull') {
    enemy.diveTimer -= dt;
    if (enemy.diveTimer <= 0 && dist < 340) { enemy.diving = 0.55; enemy.diveTimer = 1.8; }
    if (enemy.diving > 0) { enemy.diving -= dt; speed = 420; }
  }
  if (enemy.type === 'jelly') speed *= 0.85 + Math.sin(time * 2.2 + enemy.seedPhase) * 0.25;
  if (enemy.type === 'eel' && dist < 260) speed *= 0.25;
  enemy.vx = (dx / dist) * speed + enemy.knockX;
  enemy.vy = (dy / dist) * speed + enemy.knockY;
  enemy.knockX *= Math.pow(0.001, dt); enemy.knockY *= Math.pow(0.001, dt);
  enemy.x += enemy.vx * dt; enemy.y += enemy.vy * dt;
  enemy.x = Math.max(-60, Math.min(ARENA_WIDTH + 60, enemy.x));
  enemy.y = Math.max(-60, Math.min(ARENA_HEIGHT + 60, enemy.y));
}

export function isInsideLampBeam(x, y, beamAngle) {
  const dx = x - LAMP_X, dy = y - (LAMP_Y - 104);
  const dist = Math.hypot(dx, dy);
  if (dist > 620 || dist < 10) return false;
  let diff = Math.atan2(dy, dx) - beamAngle;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return Math.abs(diff) <= TUNING.beamHalfAngle;
}

export function createProjectile(x, y, angle, speed, fromBoss = false) {
  return { x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, radius: fromBoss ? 11 : 8,
    life: 4, grazed: false, fromBoss };
}
export function updateProjectile(projectile, dt) {
  projectile.x += projectile.vx * dt; projectile.y += projectile.vy * dt; projectile.life -= dt;
}
