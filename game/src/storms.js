// The 12 named storms: readable escalation patterns plus the 3-phase Captain Gloom boss.
import { ARENA_WIDTH, ARENA_HEIGHT } from './config.js';
import { createEnemy, spawnPositionAtEdge } from './enemies.js';

export const STORM_PLANS = [
  { name: 'First Gusts', count: 8, mix: ['storm'], interval: 1.1 },
  { name: 'Lamp Thieves', count: 11, mix: ['storm', 'hunter'], interval: 1.0 },
  { name: 'Gull Crosswind', count: 13, mix: ['gull', 'storm'], interval: 0.85 },
  { name: 'CAPTAIN GLOOM', count: 6, mix: ['storm', 'hunter'], interval: 1.4, boss: true },
  { name: 'Jelly Drift', count: 15, mix: ['jelly', 'storm'], interval: 0.9 },
  { name: 'Pincer Squall', count: 17, mix: ['storm', 'gull', 'hunter'], interval: 0.75 },
  { name: 'Eel Rain', count: 18, mix: ['eel', 'storm'], interval: 0.8 },
  { name: 'CAPTAIN GLOOM', count: 8, mix: ['gull', 'eel'], interval: 1.3, boss: true },
  { name: 'Crab Breakers', count: 20, mix: ['crab', 'storm', 'hunter'], interval: 0.7 },
  { name: 'Spiral Maelstrom', count: 24, mix: ['storm', 'gull', 'eel'], interval: 0.55 },
  { name: 'Ring of Teeth', count: 26, mix: ['hunter', 'jelly', 'crab', 'gull'], interval: 0.5 },
  { name: 'CAPTAIN GLOOM — FINAL', count: 10, mix: ['storm', 'hunter', 'eel'], interval: 1.1, boss: true },
];

export function stormPlanFor(stormNumber) { return STORM_PLANS[stormNumber - 1]; }
export function isBossStorm(stormNumber) { return stormNumber % 4 === 0; }

export function createStormSpawner(stormNumber) {
  const plan = stormPlanFor(stormNumber);
  return { stormNumber, plan, spawned: 0, timer: 0.4, bossSpawned: false, spiralAngle: 0 };
}

export function updateStormSpawner(spawner, state, dt) {
  const { plan } = spawner;
  if (plan.boss && !spawner.bossSpawned) {
    spawner.bossSpawned = true;
    state.boss = createBossCaptainGloom(spawner.stormNumber);
    state.banner = { text: `STORM ${spawner.stormNumber}/12 — CAPTAIN GLOOM!`, timer: 2.6, sub: 'Drive off the storm whale!' };
    return;
  }
  if (spawner.spawned >= plan.count) return;
  spawner.timer -= dt;
  if (spawner.timer > 0) return;
  spawner.timer = plan.interval;
  const hpScale = 1 + (spawner.stormNumber - 1) * 0.08;
  const batch = spawner.stormNumber >= 9 ? 2 : 1;
  for (let i = 0; i < batch && spawner.spawned < plan.count; i++) {
    const type = plan.mix[spawner.spawned % plan.mix.length];
    let pos;
    if (plan.name.includes('Spiral')) {
      spawner.spiralAngle += 0.9;
      pos = { x: ARENA_WIDTH / 2 + Math.cos(spawner.spiralAngle) * 560, y: ARENA_HEIGHT / 2 + Math.sin(spawner.spiralAngle) * 340 };
    } else if (plan.name.includes('Ring')) {
      const a = (spawner.spawned / plan.count) * Math.PI * 2;
      pos = { x: ARENA_WIDTH / 2 + Math.cos(a) * 540, y: ARENA_HEIGHT / 2 + Math.sin(a) * 330 };
    } else if (plan.name.includes('Pincer')) {
      pos = spawner.spawned % 2 === 0 ? { x: -30, y: 200 + state.random() * 400 } : { x: ARENA_WIDTH + 30, y: 200 + state.random() * 400 };
    } else if (plan.name.includes('Rain')) {
      pos = { x: state.random() * ARENA_WIDTH, y: -30 };
    } else {
      pos = spawnPositionAtEdge(state.random);
    }
    state.enemies.push(createEnemy(type, pos.x, pos.y, state.random, hpScale));
    spawner.spawned++;
  }
}

export function stormIsCleared(spawner, state) {
  return spawner.spawned >= spawner.plan.count && state.enemies.length === 0 && !state.boss;
}

export function createBossCaptainGloom(stormNumber) {
  const hp = 90 + stormNumber * 22;
  return { x: ARENA_WIDTH / 2, y: 300, vx: 0, vy: 0, hp, maxHp: hp, radius: 95,
    phase: 1, phaseTimer: 3, attackTimer: 1.5, chargeTimer: 0, telegraph: 0,
    slamX: 0, slamY: 0, facing: -1, flash: 0, grazed: false, points: 5000, stormNumber };
}

export function bossPhaseForHp(boss) {
  const ratio = boss.hp / boss.maxHp;
  if (ratio > 0.66) return 1;
  if (ratio > 0.33) return 2;
  return 3;
}

export function updateBossCaptainGloom(boss, state, dt) {
  boss.flash = Math.max(0, boss.flash - dt * 6);
  const newPhase = bossPhaseForHp(boss);
  if (newPhase !== boss.phase) {
    boss.phase = newPhase;
    state.banner = { text: `CAPTAIN GLOOM — PHASE ${newPhase}!`, timer: 1.8, sub: newPhase === 2 ? 'Projectile rain incoming!' : 'Ring slams — stay out of the circles!' };
    boss.attackTimer = 0.8;
  }
  const cat = state.cat;
  boss.facing = cat.x >= boss.x ? 1 : -1;
  boss.attackTimer -= dt;
  if (boss.chargeTimer > 0) {
    boss.chargeTimer -= dt;
    boss.x += boss.vx * dt; boss.y += boss.vy * dt;
  } else if (boss.telegraph > 0) {
    boss.telegraph -= dt;
    if (boss.telegraph <= 0) {
      state.bossSlams.push({ x: boss.slamX, y: boss.slamY, radius: 110, timer: 0.25, active: true });
      boss.attackTimer = boss.phase === 3 ? 1.6 : 2.4;
    }
  } else {
    const dx = cat.x - boss.x, dy = cat.y - boss.y, d = Math.hypot(dx, dy) || 1;
    const cruise = boss.phase === 3 ? 95 : 65;
    boss.x += (dx / d) * cruise * dt; boss.y += (dy / d) * cruise * dt;
    if (boss.attackTimer <= 0) {
      if (boss.phase === 1) {
        boss.vx = (dx / d) * 520; boss.vy = (dy / d) * 520; boss.chargeTimer = 0.7; boss.attackTimer = 2.6;
      } else if (boss.phase === 2) {
        for (let i = 0; i < 14; i++) {
          const a = (i / 14) * Math.PI * 2 + state.time;
          state.projectiles.push({ x: boss.x, y: boss.y, vx: Math.cos(a) * 190, vy: Math.sin(a) * 190, radius: 11, life: 4, grazed: false, fromBoss: true });
        }
        boss.attackTimer = 2.2;
      } else {
        boss.slamX = cat.x; boss.slamY = cat.y; boss.telegraph = 0.85;
      }
    }
  }
  boss.x = Math.max(110, Math.min(ARENA_WIDTH - 110, boss.x));
  boss.y = Math.max(230, Math.min(ARENA_HEIGHT - 90, boss.y));
}
