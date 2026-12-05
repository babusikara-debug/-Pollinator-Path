import { FloweringZone } from './environment.js';
import { StaticObstacle, MovingObstacle } from './collisionSystem.js';
import { DynamicHazard } from './hazards.js';
import { WindZone } from './windSystem.js';

export function createLevel5() {
  return {
    level: 5,
    name: 'Ultimate Pollinator Challenge',
    timeLimit: 75,
    theme: {
      tint: 'rgba(74, 35, 90, 0.24)',
      accent: '#ffd54f'
    },
    spawn: { x: 480, y: 300 },
    zones: [
      new FloweringZone({ id: 'l5-src', x: 480, y: 300, radius: 42, type: 'source', color: '#f2b705', label: 'Royal Hive' }),
      new FloweringZone({ id: 'l5-t1', x: 120, y: 110, radius: 36, type: 'target', color: '#ff8a65', label: 'Crown Lotus' }),
      new FloweringZone({ id: 'l5-t2', x: 840, y: 110, radius: 36, type: 'target', color: '#80cbc4', label: 'Starlight Bloom' }),
      new FloweringZone({ id: 'l5-t3', x: 120, y: 490, radius: 36, type: 'target', color: '#ce93d8', label: 'Dawn Orchid' }),
      new FloweringZone({ id: 'l5-t4', x: 840, y: 490, radius: 36, type: 'target', color: '#64b5f6', label: 'Moon Aster' })
    ],
    obstacles: [
      new StaticObstacle({ x: 310, y: 150, width: 32, height: 110, kind: 'bramble' }),
      new StaticObstacle({ x: 310, y: 340, width: 32, height: 110, kind: 'bramble' }),
      new StaticObstacle({ x: 618, y: 150, width: 32, height: 110, kind: 'rock' }),
      new StaticObstacle({ x: 618, y: 340, width: 32, height: 110, kind: 'rock' })
    ],
    movingObstacles: [
      new MovingObstacle({ x1: 390, y1: 110, x2: 540, y2: 110, width: 70, height: 28, speed: 105, phase: 0.2, kind: 'rock' }),
      new MovingObstacle({ x1: 390, y1: 460, x2: 540, y2: 460, width: 70, height: 28, speed: 105, phase: 0.8, kind: 'bramble' })
    ],
    hazards: [
      new DynamicHazard({ x1: 215, y1: 100, x2: 215, y2: 500, speed: 165, phase: 0.15 }),
      new DynamicHazard({ x1: 745, y1: 100, x2: 745, y2: 500, speed: 165, phase: 0.85 })
    ],
    windZones: [
      new WindZone({ x: 80, y: 210, width: 170, height: 180, fx: 0, fy: -55 }),
      new WindZone({ x: 710, y: 210, width: 170, height: 180, fx: 0, fy: 55 })
    ]
  };
}
