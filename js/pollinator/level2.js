import { FloweringZone } from './environment.js';
import { StaticObstacle } from './collisionSystem.js';
import { DynamicHazard } from './hazards.js';

export function createLevel2() {
  return {
    level: 2,
    name: 'Twin Canopy',
    timeLimit: 55,
    spawn: { x: 130, y: 300 },
    zones: [
      new FloweringZone({ id: 'l2-src', x: 130, y: 300, radius: 42, type: 'source', color: '#f2b705', label: 'Golden Hive' }),
      new FloweringZone({ id: 'l2-t1', x: 810, y: 140, radius: 38, type: 'target', color: '#ff8a65', label: 'North Orchid' }),
      new FloweringZone({ id: 'l2-t2', x: 810, y: 460, radius: 38, type: 'target', color: '#ba68c8', label: 'South Lotus' })
    ],
    obstacles: [
      new StaticObstacle({ x: 350, y: 245, width: 180, height: 34, kind: 'rock' }),
      new StaticObstacle({ x: 350, y: 325, width: 180, height: 34, kind: 'rock' }),
      new StaticObstacle({ x: 640, y: 210, width: 34, height: 180, kind: 'bramble' })
    ],
    hazards: [
      new DynamicHazard({ x1: 280, y1: 120, x2: 280, y2: 480, speed: 140, phase: 0.2 }),
      new DynamicHazard({ x1: 720, y1: 110, x2: 720, y2: 490, speed: 165, phase: 0.8 })
    ]
  };
}
