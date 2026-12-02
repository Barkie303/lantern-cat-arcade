// Level-up draft: 12 stackable upgrades, three offered per level, chosen with 1/2/3 or a click.
export const UPGRADE_POOL = [
  { id: 'claws', icon: '🐾', name: 'Sharper Claws', desc: '+1 claw damage', apply: (s) => { s.cat.clawDamage += 1; } },
  { id: 'swift', icon: '💨', name: 'Swift Paws', desc: '+12% move speed', apply: (s) => { s.cat.speed *= 1.12; } },
  { id: 'dash', icon: '⚡', name: 'Storm Dash', desc: 'Dash recharges 25% faster', apply: (s) => { s.cat.dashCooldownMax *= 0.75; } },
  { id: 'spin', icon: '🌀', name: 'Whirlwind Spin', desc: 'Spin hits harder, wider', apply: (s) => { s.cat.spinDamage += 1; s.cat.spinRadius += 22; } },
  { id: 'magnet', icon: '🧲', name: 'Firefly Magnet', desc: 'Fireflies fly to you from farther', apply: (s) => { s.cat.magnetRadius += 70; } },
  { id: 'heart', icon: '❤️', name: 'Extra Heart', desc: '+1 heart, heal 1', apply: (s) => { s.cat.maxHearts += 1; s.cat.hearts += 1; } },
  { id: 'repair', icon: '🔦', name: 'Lamp Repair', desc: 'Restore 35 lamp HP', apply: (s) => { s.lampHp = Math.min(s.lampMaxHp, s.lampHp + 35); } },
  { id: 'graze', icon: '🎯', name: 'Wider Graze', desc: 'Graze ring grows 18px', apply: (s) => { s.cat.grazeRadius += 18; } },
  { id: 'bank', icon: '🏦', name: 'Slow Bank Decay', desc: 'Bank drains 40% slower', apply: (s) => { s.bankDecayScale *= 0.6; } },
  { id: 'lens', icon: '🔆', name: 'Bright Lens', desc: 'Beam slows enemies more', apply: (s) => { s.beamSlowBonus += 0.12; } },
  { id: 'scarf', icon: '🧣', name: 'Lucky Scarf', desc: 'Longer invulnerability after hits', apply: (s) => { s.cat.invulnBonus += 0.4; } },
  { id: 'feast', icon: '🐟', name: 'Fish Feast', desc: 'Heal 1 heart + 15 lamp HP', apply: (s) => { s.cat.hearts = Math.min(s.cat.maxHearts, s.cat.hearts + 1); s.lampHp = Math.min(s.lampMaxHp, s.lampHp + 15); } },
];

export function rollUpgradeDraft(random, ownedIds) {
  const pool = [...UPGRADE_POOL];
  const picks = [];
  while (picks.length < 3 && pool.length > 0) {
    const idx = Math.floor(random() * pool.length);
    picks.push(pool.splice(idx, 1)[0]);
  }
  return picks;
}

export function applyChosenUpgrade(state, upgrade) {
  upgrade.apply(state);
  state.ownedUpgrades.push(upgrade.id);
  state.draft = null;
  state.mode = 'playing';
}
