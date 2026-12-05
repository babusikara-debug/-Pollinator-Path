# Pollinator Path (G0488)

A 2D nature-inspired puzzle game built with HTML5, CSS3, Vanilla JavaScript (ES Modules), and HTML5 Canvas.

## Technologies Used
- HTML5 (`pollinator-path.html`)
- CSS3 (`css/pollinator.css`)
- Vanilla JavaScript ES Modules (`js/pollinator/*.js`)
- HTML5 Canvas 2D & Web Audio API

## Five-Level Progression
1. **Level 1 – Meadow Awakening:** Two-step layout teaching pollen pickup and delivery around static obstacles.
2. **Level 2 – Twin Canopy:** Dual simultaneous targets (`North Orchid` & `South Lotus`) with patrolling dynamic hazards.
3. **Level 3 – Advanced Garden Maze:** Winding maze corridors, 3 flowering targets, and moving obstacles.
4. **Level 4 – Nature's Fury:** Twilight storm meadow with opposing wind corridors, moving obstacles, and patrolling hazards.
5. **Level 5 – Ultimate Pollinator Challenge:** Four quadrant targets, combined static/moving obstacles, patrolling hazards, and wind currents.

## Controls & Gameplay
- **Move:** Arrow Keys / `WASD` or Click & Drag on the canvas
- **Dash Burst:** `Shift` or `Space` (useful for crossing hazards and wind corridors)
- **Objective:** Pick up pollen from the glowing source hive and deliver it to every target flower before the timer runs out, without colliding with obstacles or hazards.
- **Level Selection:** Complete levels sequentially to unlock the next level; replay any unlocked level from the 5-card level selector.

## Project Structure
- `pollinator-path.html` — Game layout, HUD, level selector, and overlays
- `css/pollinator.css` — Responsive nature-inspired styling
- `js/pollinator/` — `config.js`, `canvasEngine.js`, `stateManager.js`, `environment.js`, `insect.js`, `inputController.js`, `pollinationSystem.js`, `collisionSystem.js`, `hazards.js`, `windSystem.js`, `audioVfx.js`, `level1.js`–`level5.js`, `main.js`
- `tests/pollinator.test.mjs` — Automated test suite

## Running Locally
```bash
npx serve .
```
Open `pollinator-path.html` in your browser.

## Running Tests
```bash
node tests/pollinator.test.mjs
```
