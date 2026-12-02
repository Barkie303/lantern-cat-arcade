// LANTERN CAT main loop: game state, updates, background sea-night rendering, and screen flow.
import { ARENA_WIDTH, ARENA_HEIGHT, LAMP_X, LAMP_Y, LAMP_MAX_HP, CAT_MAX_HEARTS, GRAZE_RING_RADIUS, TUNING, PALETTE } from './config.js';
import { createSeededRandom, readSeedFromUrl, readShotNameFromUrl } from './rng.js';
import { createInputState, attachInputListeners, readMoveVector, wasPressed, clearPressedKeys, wantsClawAttack, wantsDash } from './input.js';
import { drawCatKeeper, drawLighthouse, drawLampBeam, drawEnemyByType, drawBossWhale, drawFirefly, drawClawArc, drawSpinRing, drawGrazeRing } from './sprites.js';
import { updateEnemyMovement, updateProjectile } from './enemies.js';
import { createStormSpawner, updateStormSpawner, stormIsCleared, stormPlanFor, updateBossCaptainGloom } from './storms.js';
import { tryClawAttack, trySpinAttack, checkGrazeAndHits, updateFirefliesAndXp, updateBankDecay, startDash, endGame } from './combat.js';
import { applyChosenUpgrade } from './upgrades.js';
import { drawGameHud, drawTitleScreen, drawUpgradeDraft, drawGameOverScreen, drawSpawnPortal, drawBossTelegraph } from './hud.js';
import { createEffectsState, updateEffects, drawEffects, shakeOffset } from './effects.js';
import { ensureAudioStarted, toggleMute, startSeaAmbience, playBossRoar } from './audio.js';
import { applyScreenshotScene } from './shots.js';
import { createProjectile } from './enemies.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = createInputState();
attachInputListeners(input, canvas);
const seed = readSeedFromUrl();
const bestKey = 'lantern-cat-best';
let state = createFreshGameState(seed);
applyScreenshotScene(state, readShotNameFromUrl());

function createFreshGameState(gameSeed) {
  return {
    random: createSeededRandom(gameSeed), seed: gameSeed, mode: 'title', time: 0,
    score: 0, finalScore: 0, bestScore: Number(localStorage.getItem(bestKey) ?? 0) || 0,
    kills: 0, grazes: 0, pointBlankKills: 0, bossKills: 0,
    storm: 1, spawner: null, stormLampTouched: false, banner: null,
    lampHp: LAMP_MAX_HP, lampMaxHp: LAMP_MAX_HP, lampHurtFlash: 0, lampHitCooldown: 0, beamAngle: 0, beamSlowBonus: 0,
    bankPoints: 0, bankDecayScale: 1, level: 1, xp: 0, ownedUpgrades: [], draft: null,
    enemies: [], projectiles: [], fireflies: [], boss: null, bossSlams: [],
    effects: createEffectsState(), deathCause: '', victory: false, frozenForShot: false,
    rain: Array.from({ length: 90 }, () => ({ x: Math.random() * ARENA_WIDTH, y: Math.random() * ARENA_HEIGHT, s: 500 + Math.random() * 400 })),
    stars: Array.from({ length: 80 }, () => ({ x: Math.random() * ARENA_WIDTH, y: Math.random() * 420, r: Math.random() * 2 + 0.6 })),
    cat: { x: 640, y: 520, vx: 0, vy: 0, radius: TUNING.catRadius, speed: TUNING.catSpeed,
      hearts: CAT_MAX_HEARTS, maxHearts: CAT_MAX_HEARTS, aimAngle: -Math.PI / 2,
      clawDamage: TUNING.clawDamage, clawCooldown: 0, clawTimer: 0,
      dashCooldown: 0, dashCooldownMax: TUNING.dashCooldown, dashTimer: 0, dashDx: 0, dashDy: -1,
      spinCooldown: 0, spinTimer: 0, spinDamage: TUNING.spinDamage, spinRadius: TUNING.spinRadius,
      invulnerable: 0, invulnBonus: 0, magnetRadius: TUNING.fireflyMagnetRadius, grazeRadius: GRAZE_RING_RADIUS },
  };
}

function startNewRun() {
  const best = state.bestScore;
  state = createFreshGameState(seed);
  state.bestScore = best;
  state.mode = 'playing';
  beginStorm(1);
}

function beginStorm(stormNumber) {
  state.storm = stormNumber;
  state.spawner = createStormSpawner(stormNumber);
  state.stormLampTouched = false;
  const plan = stormPlanFor(stormNumber);
  state.banner = { text: `STORM ${stormNumber}/12 — ${plan.name}`, timer: 2.4, sub: plan.boss ? 'Captain Gloom approaches!' : 'Keep the lamp lit!' };
  if (plan.boss) playBossRoar();
}

function updateCatMovement(dt) {
  const cat = state.cat;
  cat.aimAngle = Math.atan2(input.mouseY - cat.y, input.mouseX - cat.x);
  cat.clawCooldown = Math.max(0, cat.clawCooldown - dt);
  cat.clawTimer = Math.max(0, cat.clawTimer - dt);
  cat.spinCooldown = Math.max(0, cat.spinCooldown - dt);
  cat.spinTimer = Math.max(0, cat.spinTimer - dt);
  cat.dashCooldown = Math.max(0, cat.dashCooldown - dt);
  cat.invulnerable = Math.max(0, cat.invulnerable - dt);
  const move = readMoveVector(input);
  if (wantsDash(input) && cat.dashCooldown <= 0 && cat.dashTimer <= 0) {
    cat.dashDx = move.moving ? move.x : Math.cos(cat.aimAngle);
    cat.dashDy = move.moving ? move.y : Math.sin(cat.aimAngle);
    startDash(state);
  }
  if (cat.dashTimer > 0) {
    cat.dashTimer -= dt;
    cat.x += cat.dashDx * TUNING.dashSpeed * dt;
    cat.y += cat.dashDy * TUNING.dashSpeed * dt;
  } else if (move.moving) {
    cat.x += move.x * cat.speed * dt;
    cat.y += move.y * cat.speed * dt;
  }
  cat.x = Math.max(40, Math.min(ARENA_WIDTH - 40, cat.x));
  cat.y = Math.max(130, Math.min(ARENA_HEIGHT - 40, cat.y));
  if (wantsClawAttack(input)) tryClawAttack(state);
  if (wasPressed(input, 'e')) trySpinAttack(state);
}

function updatePlaying(dt) {
  state.time += dt;
  state.beamAngle += dt * 0.55;
  state.lampHurtFlash = Math.max(0, state.lampHurtFlash - dt);
  state.lampHitCooldown = Math.max(0, state.lampHitCooldown - dt);
  if (state.banner) { state.banner.timer -= dt; if (state.banner.timer <= 0) state.banner = null; }
  updateCatMovement(dt);
  if (state.spawner) updateStormSpawner(state.spawner, state, dt);
  if (state.boss) updateBossCaptainGloom(state.boss, state, dt);
  for (const e of state.enemies) {
    updateEnemyMovement(e, state.cat, dt, state.beamAngle, state.time);
    if (e.type === 'eel' && e.spawnTimer <= 0) {
      e.shootTimer -= dt;
      if (e.shootTimer <= 0) {
        e.shootTimer = 2.3;
        const a = Math.atan2(state.cat.y - e.y, state.cat.x - e.x);
        state.projectiles.push(createProjectile(e.x, e.y, a, 240));
      }
    }
  }
  state.enemies = state.enemies.filter((e) => !e.dead);
  for (const p of state.projectiles) updateProjectile(p, dt);
  state.projectiles = state.projectiles.filter((p) => p.life > 0 && p.x > -40 && p.x < ARENA_WIDTH + 40 && p.y > -40 && p.y < ARENA_HEIGHT + 40);
  for (const s of state.bossSlams) s.timer -= dt;
  state.bossSlams = state.bossSlams.filter((s) => s.timer > 0);
  checkGrazeAndHits(state, dt);
  state.enemies = state.enemies.filter((e) => !e.dead);
  updateFirefliesAndXp(state, dt);
  updateBankDecay(state, dt);
  if (state.spawner && stormIsCleared(state.spawner, state) && state.mode === 'playing') {
    if (!state.stormLampTouched) {
      const bonus = 500 * state.storm;
      state.score += bonus;
      state.banner = { text: `FLAWLESS STORM! +${bonus.toLocaleString('en-US')}`, timer: 2, sub: 'The lamp was never touched.' };
    }
    if (state.storm >= 12) {
      state.victory = true; state.storm = 13;
      endGame(state, 'Miso kept the light through all 12 storms!');
    } else {
      beginStorm(state.storm + 1);
    }
  }
}

function handleScreenInput() {
  if (wasPressed(input, 'm')) toggleMute();
  if (state.frozenForShot) return;
  if (state.mode === 'title' && (wasPressed(input, 'enter') || input.clickedThisFrame)) {
    ensureAudioStarted(); startSeaAmbience(); startNewRun();
  } else if (state.mode === 'playing' && wasPressed(input, 'p')) state.mode = 'paused';
  else if (state.mode === 'paused' && wasPressed(input, 'p')) state.mode = 'playing';
  else if (state.mode === 'over' && wasPressed(input, 'r')) startNewRun();
  else if (state.mode === 'draft' && state.draft) {
    let pick = -1;
    if (wasPressed(input, '1')) pick = 0;
    else if (wasPressed(input, '2')) pick = 1;
    else if (wasPressed(input, '3')) pick = 2;
    else if (input.clickedThisFrame) {
      for (let i = 0; i < 3; i++) {
        const x = 190 + i * 320;
        if (input.mouseX >= x && input.mouseX <= x + 280 && input.mouseY >= 260 && input.mouseY <= 560) pick = i;
      }
    }
    if (pick >= 0) applyChosenUpgrade(state, state.draft[pick]);
  }
  if ((state.mode === 'playing' || state.mode === 'draft') && wasPressed(input, 'r') && state.mode !== 'draft') { /* R only on game over */ }
}

function drawBackground() {
  const grad = ctx.createLinearGradient(0, 0, 0, ARENA_HEIGHT);
  grad.addColorStop(0, PALETTE.deepNavy); grad.addColorStop(0.55, PALETTE.seaNavy); grad.addColorStop(1, '#0d2b4d');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, ARENA_WIDTH, ARENA_HEIGHT);
  ctx.fillStyle = '#ffffff';
  for (const s of state.stars) { ctx.globalAlpha = 0.5 + Math.sin(state.time * 2 + s.x) * 0.3; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill(); }
  ctx.globalAlpha = 1;
  // moon
  ctx.fillStyle = '#fde68a'; ctx.beginPath(); ctx.arc(1130, 90, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.deepNavy; ctx.beginPath(); ctx.arc(1145, 82, 28, 0, Math.PI * 2); ctx.fill();
  // sea waves at bottom
  ctx.strokeStyle = 'rgba(45,212,191,0.5)'; ctx.lineWidth = 3;
  for (let row = 0; row < 3; row++) {
    ctx.beginPath();
    for (let x = 0; x <= ARENA_WIDTH; x += 32) {
      const y = 742 + row * 18 + Math.sin(x * 0.02 + state.time * 2 + row) * 5;
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // rocky shore under lighthouse
  ctx.fillStyle = '#16233f';
  ctx.beginPath(); ctx.ellipse(LAMP_X, LAMP_Y + 112, 150, 20, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(45,212,191,0.35)'; ctx.lineWidth = 2.5; ctx.stroke();
}

function drawRain(dt) {
  ctx.strokeStyle = 'rgba(148,197,255,0.4)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  ctx.beginPath();
  for (const r of state.rain) {
    ctx.moveTo(r.x, r.y); ctx.lineTo(r.x - 6, r.y + 16);
    if (!state.frozenForShot) { r.y += r.s * dt; r.x -= r.s * 0.35 * dt; if (r.y > ARENA_HEIGHT) { r.y = -20; r.x = Math.random() * (ARENA_WIDTH + 200); } }
  }
  ctx.stroke();
}

function render(dt) {
  const off = shakeOffset(state.effects, state.random);
  ctx.save(); ctx.translate(off.x, off.y);
  drawBackground();
  drawLampBeam(ctx, LAMP_X, LAMP_Y - 104, state.beamAngle, TUNING.beamHalfAngle);
  drawLampBeam(ctx, LAMP_X, LAMP_Y - 104, state.beamAngle + Math.PI, TUNING.beamHalfAngle);
  drawLighthouse(ctx, LAMP_X, LAMP_Y, state.lampHp / state.lampMaxHp, state.time, state.lampHurtFlash);
  for (const f of state.fireflies) drawFirefly(ctx, f, state.time);
  for (const e of state.enemies) { drawSpawnPortal(ctx, e, state.time); if (e.spawnTimer <= 0) drawEnemyByType(ctx, e, state.time); }
  if (state.boss) drawBossWhale(ctx, state.boss, state.time);
  drawBossTelegraph(ctx, state.boss, state.bossSlams);
  for (const p of state.projectiles) {
    ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p.x, p.y, p.radius * 0.45, 0, Math.PI * 2); ctx.fill();
  }
  drawGrazeRing(ctx, state.cat, state.cat.grazeRadius, state.time);
  drawSpinRing(ctx, state.cat);
  drawCatKeeper(ctx, state.cat, state.time);
  drawClawArc(ctx, state.cat, state.time);
  drawEffects(ctx, state.effects);
  drawRain(dt);
  ctx.restore();
  if (state.effects.flash > 0) { ctx.fillStyle = `rgba(255,77,109,${state.effects.flash * 0.22})`; ctx.fillRect(0, 0, ARENA_WIDTH, ARENA_HEIGHT); }
  if (state.mode === 'title') { drawGameHud(ctx, state); drawTitleScreen(ctx, state); }
  else if (state.mode === 'draft') { drawGameHud(ctx, state); drawUpgradeDraft(ctx, state); }
  else if (state.mode === 'over') { drawGameHud(ctx, state); drawGameOverScreen(ctx, state); }
  else drawGameHud(ctx, state);
}

let lastTimestamp = performance.now();
function gameLoop(now) {
  requestAnimationFrame(gameLoop);
  let dt = Math.min(0.05, (now - lastTimestamp) / 1000);
  lastTimestamp = now;
  handleScreenInput();
  if (state.frozenForShot) { render(0); clearPressedKeys(input); return; }
  if (state.effects.hitstop > 0) { state.effects.hitstop -= dt; dt *= 0.15; }
  if (state.mode === 'playing') updatePlaying(dt);
  else state.time += dt * 0.3;
  updateEffects(state.effects, dt);
  if (state.mode === 'over') localStorage.setItem(bestKey, String(state.bestScore));
  render(dt);
  clearPressedKeys(input);
}
requestAnimationFrame(gameLoop);
