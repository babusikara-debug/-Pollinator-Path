# Pollinator Path (G0488)

A 2D nature-inspired puzzle game built with HTML5, CSS3, Vanilla JavaScript (ES Modules), and HTML5 Canvas.

## Gameplay
Guide your pollinator between flowering zones efficiently:
- **Level 1 (Meadow Awakening):** Two-step layout teaching pollen pickup and delivery around static bramble and rock obstacles.
- **Level 2 (Twin Canopy):** Dual simultaneous targets (`North Orchid` & `South Lotus`) with narrow corridors and patrolling dynamic hazards.

## Controls
- **Move:** Arrow Keys / `WASD` or Click & Drag on the canvas
- **Dash Burst:** `Shift` or `Space`
- **Pause / Restart / Sound:** Header control buttons

## Running Locally
Serve the repository with any static HTTP server (required for ES modules), for example:
```bash
npx serve .
```
Then open `pollinator-path.html` in your browser.

## Running Tests
```bash
node tests/pollinator.test.mjs
```
