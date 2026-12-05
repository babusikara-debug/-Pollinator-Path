import { FloweringZone } from './environment.js';
import { StaticObstacle } from './collisionSystem.js';

export function createLevel1() {
  return {
    level: 1,
    name: 'Meadow Awakening',
    timeLimit: 45,
    spawn: { x: 140, y: 300 },
    zones: [
      new FloweringZone({ id: 'l1-src', x: 140, y: 300, radius: 42, type: 'source', color: '#f2b705', label: 'Hive Bloom' }),
      new FloweringZone({ id: 'l1-t1', x: 480, y: 170, radius: 40, type: 'target', color: '#ff8a65', label: 'Sun Blossom' }),
      new FloweringZone({ id: 'l1-t2', x: 810, y: 380, radius: 40, type: 'target', color: '#ba68c8', label: 'Wild Aster' })
    ],
    obstacles: [
      new StaticObstacle({ x: 300, y: 110, width: 36, height: 210, kind: 'bramble' }),
      new StaticObstacle({ x: 630, y: 250, width: 38, height: 220, kind: 'rock' })
    ],
    hazards: []
  };
}
