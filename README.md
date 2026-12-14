# Tideglass Cove

[![make.fun](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![Rank](https://make.fun/badge/best-fishing-game-20261213-1200/chap7labs/tideglass-cove/rank.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![Reward](https://make.fun/badge/best-fishing-game-20261213-1200/chap7labs/tideglass-cove/reward.svg)](https://make.fun/c/best-fishing-game-20261213-1200)

An original split-horizon 2D HTML5 Canvas fishing game built for the [make.fun Best Fishing Game](https://make.fun/c/best-fishing-game-20261213-1200) bounty. Zero external dependencies, zero build step, and zero network requests.

## Overview

- **Painterly Split-Horizon Cross-Section (`1280x720`):** Multi-layer atmospheric sky and shoreline landmarks above translucent depth strata (`Surface`, `Kelp Shelf`, `Reef Drop`, `Abyssal Trench`) with offscreen backdrop caching and zero opaque HUD boxes inside the water column.
- **6 Coastal Spots x 4 Tide Windows:** Fish across `Timber Pier`, `Kelp Break`, `Lantern Shoal`, `Salt Arch`, `Sunken Bell`, and `Outer Shelf` during `Dawn Ebb`, `High Noon`, `Amber Dusk`, and `Lantern Night`, each altering lighting, current drift, and active fish tables.
- **Read-the-Run Catch Mechanics:** Hooked fish telegraph `SURGE` (ease drag or risk snapping), `TIRED` (reel in), and `BREACH` (lean rod to counter) through a diegetic sky-side curved tension arc beside the flexing rod tip, landing catches onto a physical Brass Dock Spring Scale.
- **Content & Economy:** `48` procedurally rendered species, `24` rods & paired lines, `24` lures/jigs across depth bands, `24` dock orders, an illustrated species field log, and procedural Web Audio sound synthesis.

## Controls

- **Hold `Space` or Left Mouse:** Charge and cast; reel when hooked (release during `SURGE`!).
- **`A` / `D` or Left / Right Arrows:** Lean rod angle and counter `BREACH` leaps.
- **`1` - `6`:** Switch coastal fishing spots.
- **`T`:** Advance tide/time window.
- **`L` or `Tab`:** Open Dock Ledger, Species Field Log, and Tackle Shop (`Esc` to close).
- **`M`:** Toggle procedural Web Audio sound effects.

## Local Play & Packaging

Serve `game/` locally in Node.js 22+:

```bash
node serve.ts --port 8080
```

Build the deterministic submission output and `dossier.json`:

```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
