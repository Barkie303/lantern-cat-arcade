# LANTERN CAT — Stormlight Defence

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/Barkie303/lantern-cat-arcade/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/Barkie303/lantern-cat-arcade/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

Miso, an orange lighthouse-keeper cat in a red scarf, defends the great lamp from storm sprites across 12 escalating storms. **Graze to bank x9 — a hit burns the bank. Keep the lamp lit!**

## How to play

- **Move:** WASD or arrow keys · **Aim:** mouse
- **Claw attack:** hold Click or Space (arc in front of Miso)
- **Dash:** Shift or Right-click — brief invulnerability, dash kills pay double
- **Spin:** E — 360° whirlwind with cooldown
- **Pause:** P · **Mute:** M · **Restart:** R · **Start:** Enter or Click

Enemies attack both Miso (3 hearts) and the lamp (its own HP bar). The rotating lamp beam slows every enemy caught inside it. Letting enemies or lightning pass through the golden graze ring without touching Miso raises the **Bank multiplier up to x9**; kills pay the multiplier, point-blank kills pay double, and taking a hit burns the bank back to x1. Firefly XP from kills levels Miso up into a 3-card upgrade draft (12 upgrades). Storms 4, 8 and 12 bring **Captain Gloom**, a storm whale with three phases: charge, projectile rain, and ring slams. Survive all 12 storms to win; flawless storms (lamp untouched) pay a bonus.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Build the entry dossier:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Screenshot scenes

Deterministic frozen scenes (seed 7) for judging:

- `?shot=cover&seed=7` — mid-storm action, full HUD, graze-bank and point-blank floaters
- `?shot=draft&seed=7` — level-up draft with three upgrade cards
- `?shot=boss&seed=7` — Captain Gloom phase 2 with boss bar and slam telegraph
- `?shot=over&seed=7` — game over with final score, death cause, and run stats

## Structure

`game/src/` holds one job per file: `config.js` (tuning + palette), `rng.js`, `input.js`, `sprites.js` (all character art), `enemies.js` (types + brains), `combat.js` (claw, graze-bank, scoring), `storms.js` (12 storm plans + boss phases), `upgrades.js`, `hud.js`, `effects.js`, `audio.js` (WebAudio synth, no files), `shots.js`, and `main.js` (loop + state). Pure canvas, no libraries, no network.
