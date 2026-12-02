// HUD and screens: big readable score, hearts, lamp bar, bank meter, draft cards, game over.
import { ARENA_WIDTH, ARENA_HEIGHT, PALETTE, TOTAL_STORMS, bankMultiplierFromBank, xpNeededForLevel } from './config.js';

function boldText(ctx, text, x, y, size, color, align = 'center') {
  ctx.font = `900 ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.lineWidth = Math.max(4, size / 6); ctx.strokeStyle = PALETTE.inkOutline;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color; ctx.fillText(text, x, y);
}
function panel(ctx, x, y, w, h, fill = 'rgba(8,16,40,0.88)') {
  ctx.fillStyle = fill; ctx.strokeStyle = PALETTE.tealAccent; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.fill(); ctx.stroke();
}
function bar(ctx, x, y, w, h, ratio, color, label) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill();
  ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x + 2, y + 2, Math.max(0, (w - 4) * Math.min(1, ratio)), h - 4, 6); ctx.fill();
  if (label) boldText(ctx, label, x + w / 2, y + h - 5, 16, '#ffffff');
}

export function drawHeart(ctx, x, y, filled) {
  ctx.save(); ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(0, 12); ctx.bezierCurveTo(-20, -4, -12, -20, 0, -9); ctx.bezierCurveTo(12, -20, 20, -4, 0, 12);
  ctx.fillStyle = filled ? '#ff4d6d' : '#3a4763'; ctx.fill();
  ctx.lineWidth = 3.5; ctx.strokeStyle = PALETTE.inkOutline; ctx.stroke();
  ctx.restore();
}

export function drawGameHud(ctx, state) {
  const cat = state.cat;
  boldText(ctx, `SCORE ${state.score.toLocaleString('en-US')}`, ARENA_WIDTH / 2, 44, 36, PALETTE.hudCream);
  for (let i = 0; i < cat.maxHearts; i++) drawHeart(ctx, 38 + i * 46, 36, i < cat.hearts);
  boldText(ctx, `STORM ${state.storm}/12`, ARENA_WIDTH - 118, 40, 30, PALETTE.tealAccent);
  // lamp HP bar top-center under score
  bar(ctx, ARENA_WIDTH / 2 - 170, 54, 340, 24, state.lampHp / state.lampMaxHp,
    state.lampHp / state.lampMaxHp > 0.3 ? PALETTE.lampAmber : PALETTE.dangerRed,
    `LAMP ${Math.ceil(state.lampHp)}/${state.lampMaxHp}`);
  // bank meter left
  const mult = bankMultiplierFromBank(state.bankPoints);
  panel(ctx, 16, 62, 196, 58);
  boldText(ctx, `BANK x${mult}`, 114, 92, 30, mult >= 5 ? PALETTE.bankGold : PALETTE.hudCream);
  bar(ctx, 28, 100, 172, 10, (state.bankPoints % 60) / 60, PALETTE.bankGold);
  boldText(ctx, mult >= 9 ? 'MAX BANK!' : 'graze to raise', 114, 140, 14, '#cbd5e1');
  // level + xp bottom
  bar(ctx, 240, ARENA_HEIGHT - 34, 800, 20, state.xp / xpNeededForLevel(state.level), PALETTE.tealAccent,
    `LEVEL ${state.level}  XP ${state.xp}/${xpNeededForLevel(state.level)}`);
  // cooldowns bottom-left
  boldText(ctx, 'DASH', 70, ARENA_HEIGHT - 58, 15, '#cbd5e1');
  bar(ctx, 16, ARENA_HEIGHT - 52, 110, 12, 1 - Math.max(0, cat.dashCooldown) / cat.dashCooldownMax, '#2dd4bf');
  boldText(ctx, 'SPIN [E]', 190, ARENA_HEIGHT - 58, 15, '#cbd5e1');
  bar(ctx, 140, ARENA_HEIGHT - 52, 110, 12, 1 - Math.max(0, cat.spinCooldown) / 4.5, '#ffd98a');
  boldText(ctx, `KILLS ${state.kills}  GRAZES ${state.grazes}`, ARENA_WIDTH - 170, ARENA_HEIGHT - 44, 17, '#cbd5e1');
  if (state.banner && state.banner.timer > 0) {
    panel(ctx, ARENA_WIDTH / 2 - 330, 648, 660, 80);
    boldText(ctx, state.banner.text, ARENA_WIDTH / 2, 686, 32, PALETTE.lampGlow);
    if (state.banner.sub) boldText(ctx, state.banner.sub, ARENA_WIDTH / 2, 714, 18, '#e2e8f0');
  }
  if (state.boss) drawBossBar(ctx, state.boss);
  if (state.mode === 'paused') {
    panel(ctx, ARENA_WIDTH / 2 - 220, 320, 440, 110);
    boldText(ctx, 'PAUSED', ARENA_WIDTH / 2, 372, 44, PALETTE.hudCream);
    boldText(ctx, 'Press P to resume', ARENA_WIDTH / 2, 404, 20, '#cbd5e1');
  }
}

export function drawBossBar(ctx, boss) {
  boldText(ctx, `CAPTAIN GLOOM — PHASE ${boss.phase}/3`, ARENA_WIDTH / 2, 240, 24, '#fda4af');
  bar(ctx, ARENA_WIDTH / 2 - 300, 250, 600, 22, boss.hp / boss.maxHp, '#e11d48');
  for (const frac of [1 / 3, 2 / 3]) {
    const x = ARENA_WIDTH / 2 - 300 + 600 * frac;
    ctx.fillStyle = '#fff'; ctx.fillRect(x - 2, 248, 4, 26);
  }
}

export function drawTitleScreen(ctx, state) {
  ctx.fillStyle = 'rgba(5,10,28,0.62)'; ctx.fillRect(0, 0, ARENA_WIDTH, ARENA_HEIGHT);
  boldText(ctx, 'LANTERN CAT', ARENA_WIDTH / 2, 210, 84, PALETTE.lampGlow);
  boldText(ctx, '— Stormlight Defence —', ARENA_WIDTH / 2, 258, 32, PALETTE.tealAccent);
  panel(ctx, ARENA_WIDTH / 2 - 430, 290, 860, 210);
  boldText(ctx, 'Graze to bank x9 — a hit burns the bank. Keep the lamp lit!', ARENA_WIDTH / 2, 336, 26, PALETTE.bankGold);
  const lines = [
    'Move WASD / Arrows · Aim mouse · Claw: hold Click or Space',
    'Dash: Shift / Right-click (invulnerable) · Spin: E · Pause P · Mute M',
    'Survive 12 storms. Captain Gloom strikes at storms 4, 8 and 12.',
    'Point-blank kills pay DOUBLE. Protect Miso AND the lamp!',
  ];
  lines.forEach((line, i) => boldText(ctx, line, ARENA_WIDTH / 2, 376 + i * 30, 20, '#e2e8f0'));
  boldText(ctx, '▶  Press ENTER or Click to Start', ARENA_WIDTH / 2, 570, 34, '#ffffff');
  if (state.bestScore > 0) boldText(ctx, `Best score: ${state.bestScore.toLocaleString('en-US')}`, ARENA_WIDTH / 2, 616, 20, '#94a3b8');
}

export function drawUpgradeDraft(ctx, state) {
  ctx.fillStyle = 'rgba(5,10,28,0.72)'; ctx.fillRect(0, 0, ARENA_WIDTH, ARENA_HEIGHT);
  boldText(ctx, `LEVEL ${state.level} — CHOOSE AN UPGRADE`, ARENA_WIDTH / 2, 190, 42, PALETTE.lampGlow);
  boldText(ctx, 'Press 1, 2, 3 or click a card', ARENA_WIDTH / 2, 226, 20, '#cbd5e1');
  state.draft.forEach((up, i) => {
    const x = 190 + i * 320, y = 260, w = 280, h = 300;
    panel(ctx, x, y, w, h, 'rgba(15,30,70,0.96)');
    boldText(ctx, up.icon, x + w / 2, y + 92, 64, '#ffffff');
    boldText(ctx, up.name, x + w / 2, y + 150, 27, PALETTE.hudCream);
    wrapText(ctx, up.desc, x + w / 2, y + 192, 230, 22, '#cbd5e1');
    boldText(ctx, `[ ${i + 1} ]`, x + w / 2, y + 272, 30, PALETTE.bankGold);
  });
  boldText(ctx, `SCORE ${state.score.toLocaleString('en-US')} · STORM ${state.storm}/12`, ARENA_WIDTH / 2, 620, 22, '#e2e8f0');
}

function wrapText(ctx, text, x, y, maxWidth, size, color) {
  ctx.font = `700 ${size}px system-ui, sans-serif`;
  const words = text.split(' '); let line = '', yy = y;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) { boldText(ctx, line, x, yy, size, color); line = w; yy += size + 6; }
    else line = test;
  }
  if (line) boldText(ctx, line, x, yy, size, color);
}

export function drawGameOverScreen(ctx, state) {
  ctx.fillStyle = 'rgba(5,10,28,0.7)'; ctx.fillRect(0, 0, ARENA_WIDTH, ARENA_HEIGHT);
  const won = state.storm > TOTAL_STORMS || state.victory;
  boldText(ctx, won ? 'THE LAMP STILL BURNS!' : 'THE LIGHT HAS FALLEN', ARENA_WIDTH / 2, 190, 58, won ? PALETTE.bankGold : PALETTE.dangerRed);
  boldText(ctx, state.deathCause || 'Miso kept the light through all 12 storms!', ARENA_WIDTH / 2, 232, 24, '#e2e8f0');
  panel(ctx, ARENA_WIDTH / 2 - 320, 260, 640, 250);
  boldText(ctx, 'FINAL SCORE', ARENA_WIDTH / 2, 312, 24, '#94a3b8');
  boldText(ctx, state.finalScore.toLocaleString('en-US'), ARENA_WIDTH / 2, 368, 64, PALETTE.lampGlow);
  const stats = [
    `Storm reached: ${Math.min(state.storm, 12)}/12   ·   Kills: ${state.kills}   ·   Grazes: ${state.grazes}`,
    `Point-blank kills: ${state.pointBlankKills}   ·   Bosses down: ${state.bossKills}   ·   Level: ${state.level}`,
    `Best score: ${state.bestScore.toLocaleString('en-US')}`,
  ];
  stats.forEach((s, i) => boldText(ctx, s, ARENA_WIDTH / 2, 414 + i * 30, 20, '#e2e8f0'));
  boldText(ctx, 'Press R for instant restart', ARENA_WIDTH / 2, 570, 32, '#ffffff');
}

export function drawSpawnPortal(ctx, e, time) {
  if (e.spawnTimer <= 0) return;
  const p = 1 - e.spawnTimer / 0.6;
  ctx.save(); ctx.translate(e.x, e.y);
  ctx.strokeStyle = 'rgba(167,139,250,0.9)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(0, 0, 8 + p * 26, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, 4 + p * 16, time * 4, time * 4 + Math.PI * 1.4); ctx.stroke();
  ctx.restore();
}

export function drawBossTelegraph(ctx, boss, slams) {
  if (boss && boss.telegraph > 0) {
    ctx.save();
    ctx.strokeStyle = '#ff4d6d'; ctx.lineWidth = 5; ctx.setLineDash([12, 8]);
    ctx.beginPath(); ctx.arc(boss.slamX, boss.slamY, 110, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255,77,109,0.16)';
    ctx.beginPath(); ctx.arc(boss.slamX, boss.slamY, 110, 0, Math.PI * 2); ctx.fill();
    boldText(ctx, '!', boss.slamX, boss.slamY - 66, 44, '#ff4d6d');
    ctx.restore();
  }
  for (const s of slams) {
    ctx.save(); ctx.globalAlpha = Math.min(1, s.timer * 4);
    ctx.strokeStyle = '#ff4d6d'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
}
