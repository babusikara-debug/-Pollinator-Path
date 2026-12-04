import { CONFIG } from './config.js';
import { CanvasEngine } from './canvasEngine.js';
import { GAME_STATES, StateManager } from './stateManager.js';
import { FloweringZone, renderMeadowEnvironment } from './environment.js';
import { Insect } from './insect.js';
import { InputController } from './inputController.js';
import { PollinationSystem } from './pollinationSystem.js';
import { checkObstacleCollisions } from './collisionSystem.js';
import { checkHazardCollisions } from './hazards.js';
import { createLevel1 } from './level1.js';
import { createLevel2 } from './level2.js';
import { createLevel3 } from './level3.js';
import { createLevel4 } from './level4.js';
import { createLevel5 } from './level5.js';
import { applyWindForces } from './windSystem.js';
import { AudioVfxSystem } from './audioVfx.js';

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

const LEVEL_META = [
  { level: 1, name: 'Meadow Awakening' },
  { level: 2, name: 'Twin Canopy' },
  { level: 3, name: 'Garden Maze' },
  { level: 4, name: "Nature's Fury" },
  { level: 5, name: 'Ultimate Challenge' }
];

function renderLevelSelect(container, snapshot, onSelect) {
  if (!container) return;
  container.innerHTML = '';
  const completedSet = new Set(snapshot.completedLevels || []);

  for (const meta of LEVEL_META) {
    const unlocked = meta.level <= snapshot.unlockedLevel;
    const completed = completedSet.has(meta.level);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `level-card${completed ? ' completed' : ''}`;
    btn.disabled = !unlocked;

    const numEl = document.createElement('span');
    numEl.className = 'level-card-num';
    numEl.textContent = `Level ${meta.level}`;

    const nameEl = document.createElement('span');
    nameEl.className = 'level-card-name';
    nameEl.textContent = meta.name;

    const statusEl = document.createElement('span');
    statusEl.className = 'level-card-status';
    statusEl.textContent = completed ? 'Completed' : unlocked ? 'Unlocked' : 'Locked';

    btn.append(numEl, nameEl, statusEl);
    if (unlocked) {
      btn.addEventListener('click', () => onSelect(meta.level));
    }
    container.appendChild(btn);
  }
}

function formatTime(seconds) {
  const clamped = Math.max(0, Math.ceil(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function setOverlayVisibility(el, visible) {
  if (!el) return;
  el.classList.toggle('hidden', !visible);
  el.setAttribute('aria-hidden', String(!visible));
}

function syncHUD(snapshot, timeLimit, refs) {
  if (refs.hudLevel) refs.hudLevel.textContent = String(snapshot.level);
  if (refs.hudScore) refs.hudScore.textContent = String(snapshot.score);
  if (refs.hudTimer) refs.hudTimer.textContent = formatTime(timeLimit - snapshot.elapsedTime);
  if (refs.hudPollinated) refs.hudPollinated.textContent = `${snapshot.pollinatedCount} / ${snapshot.targetCount}`;
}

function syncUI(snapshot, refs, timeLimit = 45) {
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
  if (refs.winTitle && snapshot.state === GAME_STATES.WIN) {
    refs.winTitle.textContent = snapshot.level >= 5
      ? 'Master Pollinator!'
      : 'Level Complete!';
  }
  if (refs.winSummary && snapshot.state === GAME_STATES.WIN) {
    refs.winSummary.textContent = snapshot.level >= 5
      ? `Congratulations! You completed all 5 levels! Final Score: ${snapshot.score}`
      : `Level ${snapshot.level} complete! Score: ${snapshot.score}`;
  }
  if (refs.btnNextLevel) {
    refs.btnNextLevel.textContent = snapshot.level >= 5 ? 'Play Level 1 Again' : 'Next Level';
  }
  syncHUD(snapshot, timeLimit, refs);
}

function initGame() {
  const canvas = document.getElementById('gameCanvas');
  if (!canvas) {
    return null;
  }

  const stateManager = new StateManager();
  const engine = new CanvasEngine(canvas);

  const refs = {
    hudLevel: document.getElementById('hudLevel'),
    hudScore: document.getElementById('hudScore'),
    hudTimer: document.getElementById('hudTimer'),
    hudPollinated: document.getElementById('hudPollinated'),
    overlayStart: document.getElementById('overlayStart'),
    levelSelectGrid: document.getElementById('levelSelectGrid'),
    overlayPause: document.getElementById('overlayPause'),
    overlayWin: document.getElementById('overlayWin'),
    winTitle: document.getElementById('winTitle'),
    winSummary: document.getElementById('winSummary'),
    overlayLose: document.getElementById('overlayLose'),
    loseSummary: document.getElementById('loseSummary'),
    btnStartGame: document.getElementById('btnStartGame'),
    btnPause: document.getElementById('btnPause'),
    btnResumeGame: document.getElementById('btnResumeGame'),
    btnRestart: document.getElementById('btnRestart'),
    btnNextLevel: document.getElementById('btnNextLevel'),
    btnReplayWin: document.getElementById('btnReplayWin'),
    btnRetryLevel: document.getElementById('btnRetryLevel'),
    btnMute: document.getElementById('btnMute')
  };

  const insect = new Insect({ x: 140, y: 300 });
  const input = new InputController(canvas, engine);
  const pollination = new PollinationSystem();
  const audioVfx = new AudioVfxSystem();
  let currentLevelData = createLevel1();

  function loadLevel(levelNum) {
    if (!stateManager.canPlayLevel(levelNum)) {
      return;
    }
    if (levelNum === 5) {
      currentLevelData = createLevel5();
    } else if (levelNum === 4) {
      currentLevelData = createLevel4();
    } else if (levelNum === 3) {
      currentLevelData = createLevel3();
    } else if (levelNum === 2) {
      currentLevelData = createLevel2();
    } else {
      currentLevelData = createLevel1();
    }
    const targetCount = currentLevelData.zones.filter((z) => z.type === 'target').length;
    insect.x = currentLevelData.spawn.x;
    insect.y = currentLevelData.spawn.y;
    insect.vx = 0;
    insect.vy = 0;
    insect.carryingPollen = false;
    input.clear();
    pollination.reset();
    stateManager.startLevel(levelNum, targetCount);
  }

  stateManager.subscribe((snapshot) => {
    syncUI(snapshot, refs, currentLevelData.timeLimit);
    renderLevelSelect(refs.levelSelectGrid, snapshot, loadLevel);
  });
  syncUI(stateManager.getSnapshot(), refs, currentLevelData.timeLimit);
  renderLevelSelect(refs.levelSelectGrid, stateManager.getSnapshot(), loadLevel);

  refs.btnStartGame?.addEventListener('click', () => loadLevel(1));
  refs.btnResumeGame?.addEventListener('click', () => stateManager.resume());
  refs.btnPause?.addEventListener('click', () => {
    if (stateManager.state === GAME_STATES.PLAYING) {
      stateManager.pause();
    } else if (stateManager.state === GAME_STATES.PAUSED) {
      stateManager.resume();
    }
  });
  refs.btnRestart?.addEventListener('click', () => loadLevel(stateManager.level));
  refs.btnNextLevel?.addEventListener('click', () => {
    if (stateManager.level >= 5) {
      stateManager.score = 0;
      loadLevel(1);
    } else {
      loadLevel(stateManager.level + 1);
    }
  });
  refs.btnReplayWin?.addEventListener('click', () => loadLevel(stateManager.level));
  refs.btnRetryLevel?.addEventListener('click', () => loadLevel(stateManager.level));
  refs.btnMute?.addEventListener('click', () => stateManager.toggleMute());

  engine.start(
    (dt) => {
      stateManager.tick(dt);
      for (const zone of currentLevelData.zones) {
        zone.update(dt);
      }

      if (stateManager.state === GAME_STATES.PLAYING) {
        syncHUD(stateManager.getSnapshot(), currentLevelData.timeLimit, refs);
        for (const hazard of currentLevelData.hazards) {
          hazard.update(dt);
        }
        for (const moving of currentLevelData.movingObstacles || []) {
          moving.update(dt);
        }

        const { dx, dy } = input.getMovementVector(insect);
        insect.applyMovement(dx, dy, dt, input.isDashPressed());
        insect.x += insect.vx * dt;
        insect.y += insect.vy * dt;
        applyWindForces(insect, currentLevelData.windZones || [], dt);
        insect.x = Math.max(insect.radius, Math.min(CONFIG.LOGICAL_WIDTH - insect.radius, insect.x));
        insect.y = Math.max(insect.radius, Math.min(CONFIG.LOGICAL_HEIGHT - insect.radius, insect.y));

        if (stateManager.elapsedTime >= currentLevelData.timeLimit) {
          if (refs.loseSummary) refs.loseSummary.textContent = 'Time ran out before all flowers were pollinated!';
          audioVfx.playLose(stateManager.muted);
          stateManager.lose();
        } else if (
          checkObstacleCollisions(insect, currentLevelData.obstacles) ||
          checkObstacleCollisions(insect, currentLevelData.movingObstacles || []) ||
          checkHazardCollisions(insect, currentLevelData.hazards)
        ) {
          if (refs.loseSummary) refs.loseSummary.textContent = 'A pollinator collided with an obstacle or hazard!';
          audioVfx.spawnParticles(insect.x, insect.y, '#e05a47', 16);
          audioVfx.playLose(stateManager.muted);
          stateManager.lose();
        } else {
          const wasCarrying = insect.carryingPollen;
          const result = pollination.update(dt, insect, currentLevelData.zones, stateManager);
          if (!wasCarrying && insect.carryingPollen) {
            audioVfx.spawnParticles(insect.x, insect.y, '#f2b705', 12);
            audioVfx.playPickup(stateManager.muted);
          }
          if (result.delivered) {
            audioVfx.spawnParticles(insect.x, insect.y, '#7ed996', 18);
            if (stateManager.pollinatedCount >= stateManager.targetCount) {
              const timeBonus = Math.max(0, Math.round((currentLevelData.timeLimit - stateManager.elapsedTime) * 10));
              stateManager.addScore(timeBonus);
              audioVfx.playWin(stateManager.muted);
              stateManager.win();
            } else {
              audioVfx.playPollinate(stateManager.muted);
            }
          }
        }
      } else {
        insect.vx = 0;
        insect.vy = 0;
      }

      audioVfx.updateParticles(dt);
      insect.update(dt);
    },
    (ctx, width, height) => {
      renderMeadowEnvironment(ctx, width, height, currentLevelData.zones, stateManager.elapsedTime, currentLevelData.theme);
      for (const wind of currentLevelData.windZones || []) {
        wind.render(ctx, stateManager.elapsedTime);
      }
      for (const obstacle of currentLevelData.obstacles) {
        obstacle.render(ctx);
      }
      for (const moving of currentLevelData.movingObstacles || []) {
        moving.render(ctx);
      }
      for (const hazard of currentLevelData.hazards) {
        hazard.render(ctx);
      }
      pollination.renderTrail(ctx);
      audioVfx.renderParticles(ctx);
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
