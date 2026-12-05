import assert from 'node:assert/strict';
import { CONFIG } from '../js/pollinator/config.js';
import { GAME_STATES, StateManager } from '../js/pollinator/stateManager.js';
import { Insect } from '../js/pollinator/insect.js';
import { PollinationSystem } from '../js/pollinator/pollinationSystem.js';
import { checkObstacleCollisions } from '../js/pollinator/collisionSystem.js';
import { checkHazardCollisions } from '../js/pollinator/hazards.js';
import { createLevel1 } from '../js/pollinator/level1.js';
import { createLevel2 } from '../js/pollinator/level2.js';
import { createLevel3 } from '../js/pollinator/level3.js';
import { createLevel4 } from '../js/pollinator/level4.js';
import { createLevel5 } from '../js/pollinator/level5.js';
import { applyWindForces } from '../js/pollinator/windSystem.js';
import { AudioVfxSystem } from '../js/pollinator/audioVfx.js';

// 1. Config invariants
assert.equal(Object.isFrozen(CONFIG), true);
assert.equal(CONFIG.LOGICAL_WIDTH, 960);
assert.equal(CONFIG.LOGICAL_HEIGHT, 600);

// 2. StateManager transitions
{
  const sm = new StateManager();
  assert.equal(sm.state, GAME_STATES.MENU);
  sm.startLevel(1, 2);
  assert.equal(sm.state, GAME_STATES.PLAYING);
  sm.tick(1.5);
  assert.equal(sm.elapsedTime, 1.5);
  sm.pause();
  assert.equal(sm.state, GAME_STATES.PAUSED);
  sm.tick(2.0);
  assert.equal(sm.elapsedTime, 1.5, 'Paused state must freeze timer');
  sm.resume();
  assert.equal(sm.state, GAME_STATES.PLAYING);
  sm.toggleMute();
  assert.equal(sm.muted, true);
  sm.win();
  assert.equal(sm.state, GAME_STATES.WIN);
}

// 3. Level 1 & Level 2 structural validation
{
  const l1 = createLevel1();
  assert.equal(l1.level, 1);
  assert.equal(l1.zones.filter((z) => z.type === 'source').length, 1);
  assert.equal(l1.zones.filter((z) => z.type === 'target').length, 2);
  assert.ok(l1.obstacles.length >= 2);

  const l2 = createLevel2();
  assert.equal(l2.level, 2);
  assert.equal(l2.zones.filter((z) => z.type === 'source').length, 1);
  assert.equal(l2.zones.filter((z) => z.type === 'target').length, 2);
  assert.ok(l2.hazards.length >= 2);
}

// 4. Insect movement & dash
{
  const insect = new Insect({ x: 100, y: 100 });
  insect.applyMovement(1, 0, 0.1, true);
  assert.ok(insect.vx > 0);
  assert.ok(insect.dashTimer > 0);
  assert.ok(insect.dashCooldown > 0);
}

// 5. PollinationSystem pickup & delivery
{
  const sm = new StateManager();
  sm.startLevel(1, 2);
  const l1 = createLevel1();
  const insect = new Insect({ x: l1.zones[0].x, y: l1.zones[0].y });
  const ps = new PollinationSystem();

  ps.update(0.05, insect, l1.zones, sm);
  assert.equal(insect.carryingPollen, true);

  insect.x = l1.zones[1].x;
  insect.y = l1.zones[1].y;
  const res = ps.update(0.05, insect, l1.zones, sm);
  assert.equal(res.delivered, true);
  assert.equal(insect.carryingPollen, false);
  assert.equal(sm.pollinatedCount, 1);
  assert.equal(sm.score, 150);
}

// 6. Obstacle & Hazard collision detection
{
  const l2 = createLevel2();
  const insect = new Insect({ x: l2.obstacles[0].x + 10, y: l2.obstacles[0].y + 10 });
  assert.ok(checkObstacleCollisions(insect, l2.obstacles));

  const hazard = l2.hazards[0];
  hazard.update(0.1);
  insect.x = hazard.x;
  insect.y = hazard.y;
  assert.ok(checkHazardCollisions(insect, l2.hazards));
}

// 7. AudioVfxSystem particle lifecycle
{
  const vfx = new AudioVfxSystem();
  vfx.spawnParticles(100, 100, '#f2b705', 10);
  assert.equal(vfx.particles.length, 10);
  vfx.updateParticles(1.0);
  assert.equal(vfx.particles.length, 0);
}

// 8. Levels 3-5, WindSystem, and 5-level sequential unlocking
{
  const l3 = createLevel3();
  assert.equal(l3.zones.filter((z) => z.type === 'target').length, 3);
  assert.ok(l3.movingObstacles.length >= 2);

  const l4 = createLevel4();
  assert.equal(l4.zones.filter((z) => z.type === 'target').length, 3);
  assert.ok(l4.windZones.length >= 2);

  const l5 = createLevel5();
  assert.equal(l5.zones.filter((z) => z.type === 'target').length, 4);
  assert.ok(l5.movingObstacles.length >= 2);
  assert.ok(l5.hazards.length >= 2);
  assert.ok(l5.windZones.length >= 2);

  const insect = new Insect({ x: l4.windZones[0].x + 20, y: l4.windZones[0].y + 20 });
  const startX = insect.x;
  applyWindForces(insect, l4.windZones, 0.5);
  assert.notEqual(insect.x, startX);

  const sm = new StateManager();
  assert.equal(sm.canPlayLevel(1), true);
  assert.equal(sm.canPlayLevel(2), false);
  sm.startLevel(1, 2);
  sm.win();
  assert.equal(sm.unlockedLevel, 2);
  assert.equal(sm.canPlayLevel(2), true);
  assert.equal(sm.canPlayLevel(3), false);
}

console.log('ALL 8 POLLINATOR PATH TEST SUITES PASSED');
