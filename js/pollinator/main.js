import { CONFIG } from './config.js';
import { CanvasEngine } from './canvasEngine.js';
import { GAME_STATES, StateManager } from './stateManager.js';
import { FloweringZone, renderMeadowEnvironment } from './environment.js';
import { Insect } from './insect.js';
import { InputController } from './inputController.js';
import { PollinationSystem } from './pollinationSystem.js';
import { StaticObstacle, checkObstacleCollisions } from './collisionSystem.js';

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

function setOverlayVisibility(el, visible) {
  if (!el) return;
  el.classList.toggle('hidden', !visible);
  el.setAttribute('aria-hidden', String(!visible));
}

function syncUI(snapshot, refs) {
  setOverlayVisibility(refs.overlayStart, snapshot.state === GAME_STATES.MENU);
  setOverlayVisibility(refs.overlayPause, snapshot.state === GAME_STATES.PAUSED);
  setOverlayVisibility(refs.overlayWin, snapshot.state === GAME_STATES.WIN);
  setOverlayVisibility(refs.overlayLose, snapshot.state === GAME_STATES.LOSE);

  if (refs.btnPause) {
    refs.btnPause.textContent = snapshot.state === GAME_STATES.PAUSED ? 'Resume' : 'Pause';
  }
  if (refs.btnMute) {
    refs.btnMute.textContent = snapshot.muted ? 'Sound: Off' : 'Sound: On';
  }
}

function initGame() {
  const canvas = document.getElementById('gameCanvas');
  if (!canvas) {
    return null;
  }

  const stateManager = new StateManager();
  const engine = new CanvasEngine(canvas);

  const refs = {
    overlayStart: document.getElementById('overlayStart'),
    overlayPause: document.getElementById('overlayPause'),
    overlayWin: document.getElementById('overlayWin'),
    overlayLose: document.getElementById('overlayLose'),
    btnStartGame: document.getElementById('btnStartGame'),
    btnPause: document.getElementById('btnPause'),
    btnResumeGame: document.getElementById('btnResumeGame'),
    btnRestart: document.getElementById('btnRestart'),
    btnNextLevel: document.getElementById('btnNextLevel'),
    btnReplayWin: document.getElementById('btnReplayWin'),
    btnRetryLevel: document.getElementById('btnRetryLevel'),
    btnMute: document.getElementById('btnMute')
  };

  stateManager.subscribe((snapshot) => syncUI(snapshot, refs));
  syncUI(stateManager.getSnapshot(), refs);

  refs.btnStartGame?.addEventListener('click', () => stateManager.startLevel(1, 2));
  refs.btnResumeGame?.addEventListener('click', () => stateManager.resume());
  refs.btnPause?.addEventListener('click', () => {
    if (stateManager.state === GAME_STATES.PLAYING) {
      stateManager.pause();
    } else if (stateManager.state === GAME_STATES.PAUSED) {
      stateManager.resume();
    }
  });
  refs.btnRestart?.addEventListener('click', () => stateManager.startLevel(stateManager.level, stateManager.targetCount || 2));
  refs.btnNextLevel?.addEventListener('click', () => stateManager.startLevel(2, 2));
  refs.btnReplayWin?.addEventListener('click', () => stateManager.startLevel(stateManager.level, stateManager.targetCount || 2));
  refs.btnRetryLevel?.addEventListener('click', () => stateManager.startLevel(stateManager.level, stateManager.targetCount || 2));
  refs.btnMute?.addEventListener('click', () => stateManager.toggleMute());

  const zones = [
    new FloweringZone({ id: 'src', x: 150, y: 300, type: 'source', color: '#f2b705', label: 'Hive Bloom' }),
    new FloweringZone({ id: 'tgt-1', x: 480, y: 180, type: 'target', color: '#ff8a65', label: 'Sun Blossom' }),
    new FloweringZone({ id: 'tgt-2', x: 800, y: 380, type: 'target', color: '#ba68c8', label: 'Wild Aster' })
  ];

  const insect = new Insect({ x: 150, y: 300 });
  const input = new InputController(canvas, engine);
  const pollination = new PollinationSystem();
  const obstacles = [
    new StaticObstacle({ x: 310, y: 120, width: 36, height: 220, kind: 'bramble' }),
    new StaticObstacle({ x: 610, y: 260, width: 38, height: 220, kind: 'rock' })
  ];

  engine.start(
    (dt) => {
      stateManager.tick(dt);
      for (const zone of zones) {
        zone.update(dt);
      }

      if (stateManager.state === GAME_STATES.PLAYING) {
        const { dx, dy } = input.getMovementVector(insect);
        insect.vx = dx * insect.speed;
        insect.vy = dy * insect.speed;
        insect.x = Math.max(insect.radius, Math.min(CONFIG.LOGICAL_WIDTH - insect.radius, insect.x + insect.vx * dt));
        insect.y = Math.max(insect.radius, Math.min(CONFIG.LOGICAL_HEIGHT - insect.radius, insect.y + insect.vy * dt));

        if (checkObstacleCollisions(insect, obstacles)) {
          stateManager.lose();
        } else {
          pollination.update(dt, insect, zones, stateManager);
        }
      } else {
        insect.vx = 0;
        insect.vy = 0;
      }

      insect.update(dt);
    },
    (ctx, width, height) => {
      renderMeadowEnvironment(ctx, width, height, zones, stateManager.elapsedTime);
      for (const obstacle of obstacles) {
        obstacle.render(ctx);
      }
      pollination.renderTrail(ctx);
      insect.render(ctx);
    }
  );

  return { engine, stateManager };
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initGame);
  } else {
    initGame();
  }
}

export { initGame };
