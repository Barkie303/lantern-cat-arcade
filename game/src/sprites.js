// All character art drawn with bold canvas shapes and thick dark outlines for screenshot readability.
import { PALETTE } from './config.js';

function outlined(ctx, drawPath, fill, lineWidth = 5) {
  ctx.beginPath(); drawPath();
  ctx.fillStyle = fill; ctx.fill();
  ctx.lineWidth = lineWidth; ctx.strokeStyle = PALETTE.inkOutline; ctx.stroke();
}
function circlePath(ctx, x, y, r) { return () => ctx.arc(x, y, r, 0, Math.PI * 2); }

export function drawCatKeeper(ctx, cat, time) {
  const bob = Math.sin(time * 6) * 2;
  ctx.save(); ctx.translate(cat.x, cat.y + bob); ctx.scale(1.18, 1.18);
  if (cat.invulnerable > 0 && Math.floor(time * 14) % 2 === 0) ctx.globalAlpha = 0.45;
  // tail
  ctx.strokeStyle = PALETTE.inkOutline; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-20, 14); ctx.quadraticCurveTo(-42, 2, -36, -18); ctx.stroke();
  ctx.strokeStyle = PALETTE.catOrange; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(-20, 14); ctx.quadraticCurveTo(-42, 2, -36, -18); ctx.stroke();
  // body
  outlined(ctx, () => ctx.ellipse(0, 8, 27, 23, 0, 0, Math.PI * 2), PALETTE.catOrange, 5);
  // head + ears
  outlined(ctx, () => { ctx.moveTo(-20, -16); ctx.lineTo(-14, -34); ctx.lineTo(-2, -22); ctx.closePath(); }, PALETTE.catOrange, 4);
  outlined(ctx, () => { ctx.moveTo(20, -16); ctx.lineTo(14, -34); ctx.lineTo(2, -22); ctx.closePath(); }, PALETTE.catOrange, 4);
  outlined(ctx, circlePath(ctx, 0, -12, 22), PALETTE.catOrange, 5);
  // stripes
  ctx.strokeStyle = '#b45309'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-8, -30); ctx.lineTo(-6, -22); ctx.moveTo(2, -32); ctx.lineTo(3, -23); ctx.stroke();
  // face
  ctx.fillStyle = PALETTE.inkOutline;
  ctx.beginPath(); ctx.arc(-8, -13, 3.2, 0, Math.PI * 2); ctx.arc(8, -13, 3.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fda4af'; ctx.beginPath(); ctx.arc(0, -7, 3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PALETTE.inkOutline; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(0, -1); ctx.stroke();
  // red scarf
  outlined(ctx, () => ctx.ellipse(0, 4, 20, 8, 0, 0, Math.PI * 2), PALETTE.scarfRed, 4);
  outlined(ctx, () => { ctx.moveTo(12, 8); ctx.lineTo(30, 20); ctx.lineTo(16, 24); ctx.lineTo(6, 12); ctx.closePath(); }, PALETTE.scarfRed, 4);
  // paws
  outlined(ctx, circlePath(ctx, -14, 28, 7), PALETTE.catOrange, 4);
  outlined(ctx, circlePath(ctx, 14, 28, 7), PALETTE.catOrange, 4);
  ctx.restore();
}

export function drawLighthouse(ctx, x, y, lampHpRatio, time, hurtFlash) {
  ctx.save(); ctx.translate(x, y);
  // rock base
  outlined(ctx, () => { ctx.moveTo(-95, 95); ctx.lineTo(-55, 40); ctx.lineTo(55, 40); ctx.lineTo(95, 95); ctx.closePath(); }, '#334155', 5);
  // tower stripes
  for (let i = 0; i < 4; i++) {
    const topY = -88 + i * 33, w = 30 + i * 6;
    outlined(ctx, () => { ctx.moveTo(-w, topY + 33); ctx.lineTo(-w + 3, topY); ctx.lineTo(w - 3, topY); ctx.lineTo(w, topY + 33); ctx.closePath(); },
      i % 2 === 0 ? '#f8fafc' : '#e11d48', 4);
  }
  // lamp room
  const flicker = lampHpRatio > 0.25 ? 1 : (Math.sin(time * 18) > 0 ? 1 : 0.4);
  ctx.globalAlpha = flicker;
  outlined(ctx, circlePath(ctx, 0, -104, 26), hurtFlash > 0 ? '#ffffff' : PALETTE.lampAmber, 5);
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#fff7cc'; ctx.beginPath(); ctx.arc(0, -104, 12, 0, Math.PI * 2); ctx.fill();
  outlined(ctx, () => { ctx.moveTo(-30, -122); ctx.lineTo(0, -146); ctx.lineTo(30, -122); ctx.closePath(); }, '#1e293b', 4);
  // door + window
  outlined(ctx, () => { ctx.roundRect(-9, 6, 18, 30, 8); }, '#1e293b', 3);
  outlined(ctx, circlePath(ctx, 0, -40, 7), PALETTE.lampGlow, 3);
  ctx.restore();
}

export function drawLampBeam(ctx, x, y, angle, halfAngle) {
  ctx.save();
  const grad = ctx.createRadialGradient(x, y, 20, x, y, 620);
  grad.addColorStop(0, 'rgba(255,217,138,0.34)'); grad.addColorStop(1, 'rgba(255,179,64,0)');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.arc(x, y, 620, angle - halfAngle, angle + halfAngle); ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function drawStormSprite(ctx, e, time) {
  ctx.save(); ctx.translate(e.x, e.y);
  const wob = Math.sin(time * 5 + e.seedPhase) * 2;
  outlined(ctx, circlePath(ctx, -14, 4 + wob, 17), PALETTE.stormPurple, 5);
  outlined(ctx, circlePath(ctx, 12, 4 - wob, 15), PALETTE.stormPurple, 5);
  outlined(ctx, circlePath(ctx, 0, -6, 19), '#a79bcf', 5);
  ctx.fillStyle = '#fde047';
  ctx.beginPath(); ctx.moveTo(-3, 2); ctx.lineTo(6, 2); ctx.lineTo(1, 10); ctx.lineTo(7, 10); ctx.lineTo(-4, 22); ctx.lineTo(-1, 12); ctx.lineTo(-7, 12); ctx.closePath(); ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = PALETTE.inkOutline; ctx.stroke();
  ctx.fillStyle = PALETTE.inkOutline;
  ctx.beginPath(); ctx.arc(-8, -8, 3, 0, Math.PI * 2); ctx.arc(8, -8, 3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawLampHunterSprite(ctx, e, time) {
  ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(Math.sin(time * 7 + e.seedPhase) * 0.12);
  outlined(ctx, () => { ctx.moveTo(0, -24); ctx.lineTo(20, 10); ctx.lineTo(6, 6); ctx.lineTo(0, 22); ctx.lineTo(-6, 6); ctx.lineTo(-20, 10); ctx.closePath(); }, '#facc15', 5);
  ctx.fillStyle = '#fff7cc'; ctx.beginPath(); ctx.arc(0, -4, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.inkOutline; ctx.beginPath(); ctx.arc(0, -4, 3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawJellyfish(ctx, e, time) {
  ctx.save(); ctx.translate(e.x, e.y + Math.sin(time * 2.4 + e.seedPhase) * 5);
  outlined(ctx, () => ctx.arc(0, 0, 30, Math.PI, 0), PALETTE.jellyPink, 5);
  ctx.strokeStyle = PALETTE.jellyPink; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (const dx of [-20, -7, 7, 20]) {
    ctx.beginPath(); ctx.moveTo(dx, 2); ctx.quadraticCurveTo(dx + 6, 16, dx - 2, 30); ctx.stroke();
  }
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-10, -12, 5, 0, Math.PI * 2); ctx.arc(10, -12, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.inkOutline; ctx.beginPath(); ctx.arc(-10, -12, 2.4, 0, Math.PI * 2); ctx.arc(10, -12, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawGullDiver(ctx, e, time) {
  ctx.save(); ctx.translate(e.x, e.y);
  const flap = Math.sin(time * 16 + e.seedPhase) * 10;
  outlined(ctx, () => { ctx.moveTo(-6, 0); ctx.lineTo(-38, -12 - flap); ctx.lineTo(-30, 4); ctx.closePath(); }, PALETTE.gullWhite, 4);
  outlined(ctx, () => { ctx.moveTo(6, 0); ctx.lineTo(38, -12 - flap); ctx.lineTo(30, 4); ctx.closePath(); }, PALETTE.gullWhite, 4);
  outlined(ctx, () => ctx.ellipse(0, 2, 18, 12, 0, 0, Math.PI * 2), PALETTE.gullWhite, 4);
  outlined(ctx, circlePath(ctx, 14, -6, 9), PALETTE.gullWhite, 4);
  ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.moveTo(22, -6); ctx.lineTo(34, -3); ctx.lineTo(22, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.inkOutline; ctx.beginPath(); ctx.arc(15, -8, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawCrabBrute(ctx, e, time) {
  ctx.save(); ctx.translate(e.x, e.y);
  const snap = Math.abs(Math.sin(time * 4 + e.seedPhase)) * 6;
  outlined(ctx, circlePath(ctx, -34, -14 - snap, 13), PALETTE.crabRed, 5);
  outlined(ctx, circlePath(ctx, 34, -14 - snap, 13), PALETTE.crabRed, 5);
  outlined(ctx, () => ctx.ellipse(0, 4, 32, 22, 0, 0, Math.PI * 2), PALETTE.crabRed, 5);
  ctx.strokeStyle = PALETTE.inkOutline; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-8, -14); ctx.lineTo(-10, -26); ctx.moveTo(8, -14); ctx.lineTo(10, -26); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-10, -28, 6, 0, Math.PI * 2); ctx.arc(10, -28, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.inkOutline; ctx.beginPath(); ctx.arc(-10, -28, 2.6, 0, Math.PI * 2); ctx.arc(10, -28, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PALETTE.inkOutline; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 8, 9, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.restore();
}

export function drawEelShooter(ctx, e, time) {
  ctx.save(); ctx.translate(e.x, e.y);
  ctx.strokeStyle = PALETTE.inkOutline; ctx.lineWidth = 17; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-34, 8); ctx.quadraticCurveTo(-10, -16, 12, 4); ctx.quadraticCurveTo(24, 14, 32, -2); ctx.stroke();
  ctx.strokeStyle = PALETTE.eelTeal; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(-34, 8); ctx.quadraticCurveTo(-10, -16, 12, 4); ctx.quadraticCurveTo(24, 14, 32, -2); ctx.stroke();
  outlined(ctx, circlePath(ctx, 32, -4, 11), PALETTE.eelTeal, 4);
  ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(35, -6, 3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.inkOutline; ctx.beginPath(); ctx.arc(35, -6, 1.4, 0, Math.PI * 2); ctx.fill();
  if (e.shootTimer < 0.35) { ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(44, -2, 5 + Math.sin(time * 20) * 1.5, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}

export function drawBossWhale(ctx, boss, time) {
  ctx.save(); ctx.translate(boss.x, boss.y + Math.sin(time * 1.6) * 6);
  const dir = boss.facing >= 0 ? 1 : -1; ctx.scale(dir, 1);
  // tail + fin
  outlined(ctx, () => { ctx.moveTo(-95, 0); ctx.lineTo(-135, -34); ctx.lineTo(-128, 4); ctx.lineTo(-135, 36); ctx.closePath(); }, PALETTE.whaleSlate, 5);
  outlined(ctx, () => { ctx.moveTo(-10, 30); ctx.lineTo(18, 62); ctx.lineTo(38, 32); ctx.closePath(); }, PALETTE.whaleSlate, 5);
  // body
  outlined(ctx, () => ctx.ellipse(0, 0, 110, 52, 0, 0, Math.PI * 2), PALETTE.whaleSlate, 6);
  outlined(ctx, () => ctx.ellipse(10, 28, 66, 18, 0, 0, Math.PI), '#dbeafe', 4);
  // storm cloud crest
  outlined(ctx, circlePath(ctx, -18, -48, 22), '#6d5fa8', 5);
  outlined(ctx, circlePath(ctx, 14, -52, 26), '#7c6cc0', 5);
  outlined(ctx, circlePath(ctx, 42, -44, 18), '#6d5fa8', 5);
  ctx.fillStyle = '#fde047';
  ctx.beginPath(); ctx.moveTo(10, -42); ctx.lineTo(20, -42); ctx.lineTo(14, -32); ctx.lineTo(21, -32); ctx.lineTo(8, -18); ctx.lineTo(12, -30); ctx.lineTo(5, -30); ctx.closePath(); ctx.fill();
  // captain hat
  outlined(ctx, () => ctx.ellipse(62, -38, 26, 9, -0.15, 0, Math.PI * 2), '#1e293b', 4);
  outlined(ctx, () => { ctx.roundRect(44, -58, 34, 20, 6); }, '#1e293b', 4);
  ctx.fillStyle = '#f8fafc'; ctx.font = '900 13px system-ui'; ctx.textAlign = 'center'; ctx.fillText('☠', 61, -42);
  // angry eye + grin
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(66, -8, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.dangerRed; ctx.beginPath(); ctx.arc(68, -8, 5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PALETTE.inkOutline; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(54, -20); ctx.lineTo(78, -14); ctx.stroke();
  ctx.beginPath(); ctx.arc(78, 14, 20, 0.1 * Math.PI, 0.75 * Math.PI); ctx.stroke();
  ctx.fillStyle = '#fff';
  for (const tx of [66, 78, 90]) { ctx.beginPath(); ctx.moveTo(tx, 24); ctx.lineTo(tx + 4, 32); ctx.lineTo(tx + 8, 24); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}

export function drawFirefly(ctx, f, time) {
  const pulse = 1 + Math.sin(time * 8 + f.phase) * 0.25;
  ctx.save(); ctx.translate(f.x, f.y);
  ctx.fillStyle = 'rgba(255,230,120,0.35)'; ctx.beginPath(); ctx.arc(0, 0, 13 * pulse, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffe66d'; ctx.beginPath(); ctx.arc(0, 0, 5.5 * pulse, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fffbe6'; ctx.beginPath(); ctx.arc(0, 0, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawEnemyByType(ctx, e, time) {
  if (e.flash > 0) { ctx.save(); ctx.globalAlpha = 0.85; }
  if (e.type === 'storm') drawStormSprite(ctx, e, time);
  else if (e.type === 'hunter') drawLampHunterSprite(ctx, e, time);
  else if (e.type === 'jelly') drawJellyfish(ctx, e, time);
  else if (e.type === 'gull') drawGullDiver(ctx, e, time);
  else if (e.type === 'crab') drawCrabBrute(ctx, e, time);
  else if (e.type === 'eel') drawEelShooter(ctx, e, time);
  if (e.flash > 0) ctx.restore();
  if (e.maxHp > 2 && e.hp < e.maxHp) {
    ctx.fillStyle = '#0b1020'; ctx.fillRect(e.x - 22, e.y - e.radius - 14, 44, 7);
    ctx.fillStyle = '#4ade80'; ctx.fillRect(e.x - 21, e.y - e.radius - 13, 42 * Math.max(0, e.hp / e.maxHp), 5);
  }
}

export function drawClawArc(ctx, cat, time) {
  if (cat.clawTimer <= 0) return;
  const progress = 1 - cat.clawTimer / 0.18;
  ctx.save(); ctx.translate(cat.x, cat.y); ctx.rotate(cat.aimAngle);
  ctx.globalAlpha = 0.95 - progress * 0.4;
  ctx.strokeStyle = '#fff7cc'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  for (const off of [-0.5, 0, 0.5]) {
    ctx.beginPath(); ctx.arc(0, 0, 62 + progress * 48, off - 0.55 + progress * 0.4, off + 0.35 + progress * 0.4); ctx.stroke();
  }
  ctx.restore();
}

export function drawSpinRing(ctx, cat) {
  if (cat.spinTimer <= 0) return;
  ctx.save(); ctx.translate(cat.x, cat.y);
  ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(0, 0, 130, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, 148, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

export function drawGrazeRing(ctx, cat, radius, time) {
  ctx.save(); ctx.translate(cat.x, cat.y);
  ctx.setLineDash([8, 8]); ctx.lineDashOffset = -time * 30;
  ctx.strokeStyle = 'rgba(255,214,10,0.55)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]); ctx.restore();
}
