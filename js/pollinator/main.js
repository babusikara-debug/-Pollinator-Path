import { CONFIG } from './config.js';
import { CanvasEngine } from './canvasEngine.js';

function renderBaseGrid(ctx, width, height) {
  ctx.save();
  ctx.strokeStyle = CONFIG.COLORS.GRID_LINE;
  ctx.lineWidth = 1;
  const step = 40;

  for (let x = step; x < width; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }

  for (let y = step; y < height; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  ctx.restore();
}

function initGame() {
  const canvas = document.getElementById('gameCanvas');
  if (!canvas) {
    return null;
  }

  const engine = new CanvasEngine(canvas);
  engine.start(
    () => {},
    (ctx, width, height) => {
      renderBaseGrid(ctx, width, height);
    }
  );
  return engine;
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initGame);
  } else {
    initGame();
  }
}

export { initGame };
