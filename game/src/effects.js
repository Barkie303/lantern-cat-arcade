// Particles, floating score text, screen shake, and hitstop for game feel.
export function createEffectsState() {
  return { particles: [], floaters: [], shake: 0, hitstop: 0, flash: 0 };
}
export function spawnBurst(effects, x, y, color, count, speed, random) {
  for (let i = 0; i < count; i++) {
    const a = random() * Math.PI * 2, s = speed * (0.3 + random() * 0.7);
    effects.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 30,
      life: 0.5 + random() * 0.4, maxLife: 0.9, color, size: 3 + random() * 5 });
  }
}
export function spawnFloater(effects, x, y, text, color, size = 26) {
  effects.floaters.push({ x, y, text, color, size, life: 1.15, vy: -55 });
}
export function addScreenShake(effects, amount) { effects.shake = Math.min(14, effects.shake + amount); }
export function addHitstop(effects, seconds) { effects.hitstop = Math.max(effects.hitstop, seconds); }
export function updateEffects(effects, dt) {
  for (const p of effects.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; p.life -= dt; }
  effects.particles = effects.particles.filter((p) => p.life > 0);
  for (const f of effects.floaters) { f.y += f.vy * dt; f.life -= dt; }
  effects.floaters = effects.floaters.filter((f) => f.life > 0);
  effects.shake = Math.max(0, effects.shake - dt * 40);
  effects.flash = Math.max(0, effects.flash - dt * 3);
}
export function drawEffects(ctx, effects) {
  for (const p of effects.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';
  for (const f of effects.floaters) {
    ctx.globalAlpha = Math.min(1, f.life * 1.6);
    ctx.font = `900 ${f.size}px system-ui, sans-serif`;
    ctx.lineWidth = 6; ctx.strokeStyle = '#0b1020';
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}
export function shakeOffset(effects, random) {
  if (effects.shake <= 0) return { x: 0, y: 0 };
  return { x: (random() - 0.5) * effects.shake * 2, y: (random() - 0.5) * effects.shake * 2 };
}
