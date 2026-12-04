# Pollinator Path (G0488) – Five-Level Expansion Plan (Phases 21–35)

## 1. Existing Project Inspection
- **Branch & Remote:** `pollinator-path` tracking `origin/main` at `https://github.com/babusikara-debug/-Pollinator-Path.git` (`fda773a`).
- **Entry & Styling:** `pollinator-path.html` + `css/pollinator.css`.
- **Core Modules (`js/pollinator/`):**
  - `config.js`: Logical canvas `960x600`, `MAX_DPR: 2`, meadow color palette.
  - `canvasEngine.js`: High-DPI canvas scaling, `clientToLogical()` pointer mapping, `requestAnimationFrame` loop.
  - `stateManager.js`: `GAME_STATES` (`MENU`, `PLAYING`, `PAUSED`, `WIN`, `LOSE`), score, timer, target counts, mute state.
  - `environment.js`: `FloweringZone` (`source` / `target`) and `renderMeadowEnvironment()`.
  - `insect.js`: `Insect` sprite with wing-flutter, hover, inertia (`applyMovement`), and dash burst.
  - `inputController.js`: Keyboard (Arrows / WASD / Shift / Space) and pointer click/drag.
  - `pollinationSystem.js`: Pollen pickup, delivery, trail rendering, and score awards.
  - `collisionSystem.js`: `StaticObstacle` (`rock`, `bramble`) and circle-vs-AABB collision.
  - `hazards.js`: `DynamicHazard` patrolling entities and circle-vs-circle collision.
  - `audioVfx.js`: Web Audio API synthesized SFX + particle bursts.
  - `level1.js` & `level2.js`: Level factories returning `{ level, name, timeLimit, spawn, zones, obstacles, hazards }`.
  - `main.js`: Game loop, HUD sync, overlay management, and level loading.
- **Tests:** `tests/pollinator.test.mjs` (7/7 suites passing).

## 2. Safe Expansion Architecture (Levels 3–5)
- **Level 1 & Level 2 Preservation:** `level1.js` and `level2.js` remain untouched in core behavior.
- **Level Data Schema Extension:** Levels 3–5 will follow the same factory pattern (`createLevel3()`, `createLevel4()`, `createLevel5()`) with optional `theme`, `movingObstacles`, and `windZones` fields so existing levels require zero breaking changes.
- **Progression & Level Selection (Phase 34):** Extend `StateManager` with `unlockedLevel` (default `1`, persisted via `localStorage` when available) and add a 5-card level selector in `pollinator-path.html`.
