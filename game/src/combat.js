// Combat core: claw arcs, dash kills, the graze-bank risk score, hits, and firefly XP.
import { CLAW_RANGE, CLAW_ARC_RADIANS, POINT_BLANK_RANGE, LAMP_X, LAMP_Y, TUNING, scoreForKill, bankMultiplierFromBank } from './config.js';
import { spawnBurst, spawnFloater, addScreenShake, addHitstop } from './effects.js';
import { playClawSwipe, playGrazeChime, playEnemyPop, playCatHurt, playBankBurn, playLevelUp, playDashWhoosh } from './audio.js';
import { rollUpgradeDraft } from './upgrades.js';
import { xpNeededForLevel } from './config.js';

export function angleDifference(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

export function tryClawAttack(state) {
  const cat = state.cat;
  if (cat.clawCooldown > 0) return;
  cat.clawCooldown = TUNING.clawCooldown;
  cat.clawTimer = 0.18;
  playClawSwipe();
  for (const e of state.enemies) {
    const dx = e.x - cat.x, dy = e.y - cat.y, d = Math.hypot(dx, dy);
    if (d > CLAW_RANGE + e.radius) continue;
    if (Math.abs(angleDifference(Math.atan2(dy, dx), cat.aimAngle)) > CLAW_ARC_RADIANS / 2) continue;
    damageEnemy(state, e, cat.clawDamage, d <= POINT_BLANK_RANGE + e.radius, dx, dy);
  }
  if (state.boss) {
    const b = state.boss, dx = b.x - cat.x, dy = b.y - cat.y, d = Math.hypot(dx, dy);
    if (d <= CLAW_RANGE + b.radius && Math.abs(angleDifference(Math.atan2(dy, dx), cat.aimAngle)) <= CLAW_ARC_RADIANS / 2 + 0.3) {
      damageBoss(state, cat.clawDamage, d <= POINT_BLANK_RANGE + b.radius);
    }
  }
}

export function trySpinAttack(state) {
  const cat = state.cat;
  if (cat.spinCooldown > 0) return;
  cat.spinCooldown = TUNING.spinCooldown;
  cat.spinTimer = 0.3;
  playClawSwipe();
  addScreenShake(state.effects, 3);
  for (const e of state.enemies) {
    const dx = e.x - cat.x, dy = e.y - cat.y, d = Math.hypot(dx, dy);
    if (d <= cat.spinRadius + e.radius) damageEnemy(state, e, cat.spinDamage, d <= POINT_BLANK_RANGE + e.radius, dx, dy);
  }
  if (state.boss && Math.hypot(state.boss.x - cat.x, state.boss.y - cat.y) <= cat.spinRadius + state.boss.radius) {
    damageBoss(state, cat.spinDamage, false);
  }
}

export function damageEnemy(state, enemy, amount, pointBlank, dx, dy) {
  enemy.hp -= amount;
  enemy.flash = 1;
  const d = Math.hypot(dx, dy) || 1;
  enemy.knockX += (dx / d) * 260; enemy.knockY += (dy / d) * 260;
  spawnBurst(state.effects, enemy.x, enemy.y, '#ffffff', 4, 140, state.random);
  if (enemy.hp <= 0) killEnemy(state, enemy, pointBlank);
}

export function killEnemy(state, enemy, pointBlank) {
  enemy.dead = true;
  const multiplier = bankMultiplierFromBank(state.bankPoints);
  const gained = scoreForKill(enemy.points, multiplier, pointBlank || state.cat.dashTimer > 0);
  state.score += gained;
  state.kills += 1;
  if (pointBlank || state.cat.dashTimer > 0) state.pointBlankKills += 1;
  spawnFloater(state.effects, enemy.x, enemy.y - 20,
    pointBlank ? `POINT-BLANK +${gained.toLocaleString('en-US')}` : `+${gained.toLocaleString('en-US')}`,
    pointBlank ? '#ffd60a' : '#fff7e0', pointBlank ? 30 : 24);
  spawnBurst(state.effects, enemy.x, enemy.y, '#ffd98a', 12, 220, state.random);
  addHitstop(state.effects, 0.03);
  playEnemyPop();
  for (let i = 0; i < enemy.xp; i++) {
    state.fireflies.push({ x: enemy.x + (state.random() - 0.5) * 30, y: enemy.y + (state.random() - 0.5) * 30,
      vx: 0, vy: 0, phase: state.random() * Math.PI * 2, value: 1 });
  }
}

export function damageBoss(state, amount, pointBlank) {
  const boss = state.boss;
  boss.hp -= amount; boss.flash = 1;
  spawnBurst(state.effects, boss.x, boss.y, '#ffffff', 5, 160, state.random);
  if (boss.hp <= 0) {
    const multiplier = bankMultiplierFromBank(state.bankPoints);
    const gained = scoreForKill(boss.points, multiplier, pointBlank);
    state.score += gained;
    state.bossKills += 1;
    spawnFloater(state.effects, boss.x, boss.y - 60, `GLOOM DOWN +${gained.toLocaleString('en-US')}`, '#ffd60a', 38);
    spawnBurst(state.effects, boss.x, boss.y, '#ffd98a', 40, 320, state.random);
    addScreenShake(state.effects, 10); addHitstop(state.effects, 0.12);
    for (let i = 0; i < 10; i++) state.fireflies.push({ x: boss.x + (state.random() - 0.5) * 120, y: boss.y + (state.random() - 0.5) * 60, vx: 0, vy: 0, phase: state.random() * 6, value: 1 });
    state.boss = null;
    playEnemyPop();
  }
}

export function registerGraze(state, x, y) {
  state.bankPoints += TUNING.grazeBankGainPerGraze;
  state.grazes += 1;
  const multiplier = bankMultiplierFromBank(state.bankPoints);
  spawnFloater(state.effects, x, y - 34, `GRAZE! BANK x${multiplier}`, '#ffd60a', 24);
  playGrazeChime(multiplier);
}

export function checkGrazeAndHits(state, dt) {
  const cat = state.cat;
  const grazeR = cat.grazeRadius;
  for (const e of state.enemies) {
    if (e.spawnTimer > 0) continue;
    const d = Math.hypot(e.x - cat.x, e.y - cat.y);
    if (!e.grazed && d < grazeR + e.radius && d > cat.radius + e.radius - 4) { e.grazed = true; registerGraze(state, e.x, e.y); }
    if (d < cat.radius + e.radius - 4) {
      if (cat.dashTimer > 0) damageEnemy(state, e, cat.clawDamage + 1, true, e.x - cat.x, e.y - cat.y);
      else hitCat(state, 'Miso was caught by a storm sprite!');
    }
    const lampD = Math.hypot(e.x - LAMP_X, e.y - (LAMP_Y - 104));
    if (lampD < 44 + e.radius) {
      hitLamp(state, e.damage, 'The lamp was shattered by storm sprites!');
      e.dead = true;
      spawnBurst(state.effects, e.x, e.y, '#ffb340', 10, 200, state.random);
    }
  }
  for (const p of state.projectiles) {
    const d = Math.hypot(p.x - cat.x, p.y - cat.y);
    if (!p.grazed && d < grazeR + p.radius && d > cat.radius + p.radius - 2) { p.grazed = true; registerGraze(state, p.x, p.y); }
    if (d < cat.radius + p.radius - 2) { p.life = 0; hitCat(state, 'Miso was struck by storm lightning!'); }
    const lampD = Math.hypot(p.x - LAMP_X, p.y - (LAMP_Y - 104));
    if (lampD < 40 + p.radius) { p.life = 0; hitLamp(state, 4, 'The lamp was shattered by storm lightning!'); }
  }
  if (state.boss) {
    const b = state.boss, d = Math.hypot(b.x - cat.x, b.y - cat.y);
    if (!b.grazed && d < grazeR + b.radius && d > cat.radius + b.radius - 10) { b.grazed = true; registerGraze(state, b.x, b.y); }
    if (d < cat.radius + b.radius - 12) hitCat(state, 'Captain Gloom rammed Miso!');
    if (Math.hypot(b.x - LAMP_X, b.y - (LAMP_Y - 104)) < 60 + b.radius) hitLamp(state, 6, 'Captain Gloom smashed the lamp!');
  }
  for (const slam of state.bossSlams) {
    if (slam.active && Math.hypot(cat.x - slam.x, cat.y - slam.y) < slam.radius) hitCat(state, 'Miso was caught in a Gloom ring slam!');
  }
}

export function hitCat(state, cause) {
  const cat = state.cat;
  if (cat.invulnerable > 0 || cat.dashTimer > 0 || state.mode !== 'playing') return;
  cat.hearts -= 1;
  cat.invulnerable = TUNING.invulnerableAfterHit + cat.invulnBonus;
  const burned = bankMultiplierFromBank(state.bankPoints);
  if (state.bankPoints > 0) spawnFloater(state.effects, cat.x, cat.y - 56, `BANK BURNED! x${burned} → x1`, '#ff4d6d', 28);
  state.bankPoints = 0;
  state.effects.flash = 0.7;
  addScreenShake(state.effects, 8); addHitstop(state.effects, 0.07);
  spawnBurst(state.effects, cat.x, cat.y, '#ff4d6d', 14, 240, state.random);
  playCatHurt(); playBankBurn();
  if (cat.hearts <= 0) endGame(state, cause);
}

export function hitLamp(state, amount, cause) {
  if (state.mode !== 'playing' || state.lampHitCooldown > 0) return;
  state.lampHitCooldown = 0.6;
  state.lampHp -= amount;
  state.lampHurtFlash = 0.25;
  state.stormLampTouched = true;
  addScreenShake(state.effects, 4);
  spawnFloater(state.effects, LAMP_X + 175, LAMP_Y - 30, `LAMP -${amount}`, '#ffb340', 24);
  if (state.lampHp <= 0) { state.lampHp = 0; endGame(state, cause); }
}

export function endGame(state, cause) {
  state.mode = 'over';
  state.deathCause = cause;
  state.finalScore = state.score;
  if (state.score > state.bestScore) state.bestScore = state.score;
}

export function updateFirefliesAndXp(state, dt) {
  const cat = state.cat;
  for (const f of state.fireflies) {
    const dx = cat.x - f.x, dy = cat.y - f.y, d = Math.hypot(dx, dy);
    if (d < cat.magnetRadius) { f.vx += (dx / (d || 1)) * 1400 * dt; f.vy += (dy / (d || 1)) * 1400 * dt; }
    f.vx *= Math.pow(0.01, dt); f.vy *= Math.pow(0.01, dt);
    f.x += f.vx * dt; f.y += f.vy * dt;
    if (d < 30) {
      f.collected = true;
      state.xp += f.value;
      if (state.xp >= xpNeededForLevel(state.level)) {
        state.xp -= xpNeededForLevel(state.level);
        state.level += 1;
        state.draft = rollUpgradeDraft(state.random, state.ownedUpgrades);
        state.mode = 'draft';
        playLevelUp();
      }
    }
  }
  state.fireflies = state.fireflies.filter((f) => !f.collected);
}

export function updateBankDecay(state, dt) {
  if (state.bankPoints > 0) state.bankPoints = Math.max(0, state.bankPoints - TUNING.bankDecayPerSecond * state.bankDecayScale * dt * 10);
}
export function startDash(state) {
  const cat = state.cat;
  if (cat.dashCooldown > 0) return;
  cat.dashCooldown = cat.dashCooldownMax;
  cat.dashTimer = TUNING.dashTime;
  playDashWhoosh();
  spawnBurst(state.effects, cat.x, cat.y, '#2dd4bf', 8, 160, state.random);
}
