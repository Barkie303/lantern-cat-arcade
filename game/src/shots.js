// Screenshot scenes: freeze rich, readable moments directly (no long autopilot needed).
import { createEnemy, createProjectile } from './enemies.js';
import { createBossCaptainGloom } from './storms.js';
import { rollUpgradeDraft } from './upgrades.js';
import { spawnFloater, spawnBurst } from './effects.js';

export function applyScreenshotScene(state, shotName) {
  if (!shotName) return false;
  state.mode = 'playing';
  state.time = 12.4;
  state.beamAngle = 2.3;
  state.cat.x = 560; state.cat.y = 470; state.cat.aimAngle = -0.5; state.cat.clawTimer = 0.12;
  if (shotName === 'cover') buildCoverScene(state);
  else if (shotName === 'draft') buildDraftScene(state);
  else if (shotName === 'boss') buildBossScene(state);
  else if (shotName === 'over') buildGameOverScene(state);
  else return false;
  state.frozenForShot = true;
  return true;
}

function addEnemy(state, type, x, y, hpScale = 1) {
  const e = createEnemy(type, x, y, state.random, hpScale);
  e.spawnTimer = 0;
  state.enemies.push(e);
  return e;
}

function buildCoverScene(state) {
  state.score = 284350; state.storm = 7; state.kills = 96; state.grazes = 41; state.pointBlankKills = 18;
  state.level = 5; state.xp = 14; state.bankPoints = 470; state.lampHp = 78;
  state.cat.hearts = 3; state.cat.spinTimer = 0;
  state.banner = { text: 'STORM 7/12 — Eel Rain', timer: 9, sub: 'Graze to bank x9 — a hit burns the bank!' };
  addEnemy(state, 'storm', 760, 360); addEnemy(state, 'storm', 430, 300); addEnemy(state, 'storm', 920, 520);
  addEnemy(state, 'hunter', 690, 230); addEnemy(state, 'hunter', 520, 210);
  addEnemy(state, 'jelly', 880, 380); addEnemy(state, 'gull', 270, 500);
  addEnemy(state, 'crab', 980, 600); addEnemy(state, 'eel', 250, 560); addEnemy(state, 'eel', 1050, 300);
  addEnemy(state, 'storm', 640, 600);
  state.projectiles.push(createProjectile(720, 420, 2.6, 0));
  state.projectiles.push(createProjectile(480, 520, -0.4, 0));
  state.projectiles.push(createProjectile(830, 300, 2.2, 0, true));
  for (let i = 0; i < 14; i++) {
    state.fireflies.push({ x: 420 + state.random() * 420, y: 380 + state.random() * 240, vx: 0, vy: 0, phase: state.random() * 6, value: 1 });
  }
  spawnFloater(state.effects, 700, 330, 'GRAZE! BANK x8', '#ffd60a', 30);
  spawnFloater(state.effects, 590, 398, 'POINT-BLANK +3,600', '#ffd60a', 30);
  spawnFloater(state.effects, 900, 480, '+1,400', '#fff7e0', 26);
  spawnFloater(state.effects, 815, 185, 'LAMP -7', '#ffb340', 24);
  spawnBurst(state.effects, 760, 360, '#ffd98a', 14, 220, state.random);
  spawnBurst(state.effects, 560, 470, '#2dd4bf', 8, 160, state.random);
  state.effects.floaters.forEach((f) => { f.life = 9; });
  state.effects.particles.forEach((p) => { p.life = 9; p.maxLife = 9; });
}

function buildDraftScene(state) {
  buildCoverScene(state);
  state.mode = 'draft';
  state.level = 6; state.score = 312800; state.storm = 8;
  state.draft = rollUpgradeDraft(state.random, []);
  state.draft = [
    { id: 'claws', icon: '🐾', name: 'Sharper Claws', desc: '+1 claw damage' },
    { id: 'graze', icon: '🎯', name: 'Wider Graze', desc: 'Graze ring grows 18px' },
    { id: 'repair', icon: '🔦', name: 'Lamp Repair', desc: 'Restore 35 lamp HP' },
  ];
  state.banner = null;
  state.effects.floaters = [];
}

function buildBossScene(state) {
  state.score = 401200; state.storm = 8; state.kills = 142; state.grazes = 58; state.pointBlankKills = 24;
  state.level = 7; state.xp = 20; state.bankPoints = 530; state.lampHp = 64; state.cat.hearts = 2;
  state.cat.x = 430; state.cat.y = 540; state.cat.aimAngle = -0.3; state.cat.clawTimer = 0.1;
  state.boss = createBossCaptainGloom(8);
  state.boss.x = 820; state.boss.y = 400; state.boss.hp = Math.round(state.boss.maxHp * 0.5); state.boss.phase = 2;
  state.boss.telegraph = 0.8; state.boss.slamX = 430; state.boss.slamY = 540;
  state.banner = { text: 'CAPTAIN GLOOM — PHASE 2!', timer: 9, sub: 'Projectile rain incoming!' };
  addEnemy(state, 'storm', 300, 300); addEnemy(state, 'gull', 1050, 250); addEnemy(state, 'eel', 200, 600);
  addEnemy(state, 'hunter', 700, 220);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    state.projectiles.push(createProjectile(820 + Math.cos(a) * 160, 400 + Math.sin(a) * 110, a, 0, true));
  }
  for (let i = 0; i < 10; i++) state.fireflies.push({ x: 350 + state.random() * 300, y: 480 + state.random() * 160, vx: 0, vy: 0, phase: state.random() * 6, value: 1 });
  spawnFloater(state.effects, 620, 470, 'GRAZE! BANK x9', '#ffd60a', 30);
  spawnFloater(state.effects, 900, 338, 'POINT-BLANK +4,500', '#ffd60a', 28);
  state.effects.floaters.forEach((f) => { f.life = 9; });
}

function buildGameOverScene(state) {
  buildCoverScene(state);
  state.mode = 'over';
  state.score = 487650; state.finalScore = 487650; state.bestScore = 487650;
  state.storm = 9; state.kills = 187; state.grazes = 73; state.pointBlankKills = 31; state.bossKills = 2; state.level = 8;
  state.lampHp = 0; state.cat.hearts = 1; state.bankPoints = 0;
  state.effects.floaters = [];
  state.deathCause = 'The lamp was shattered by storm sprites!';
  state.banner = null;
}
