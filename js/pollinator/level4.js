import { FloweringZone } from './environment.js';
import { StaticObstacle, MovingObstacle } from './collisionSystem.js';
import { DynamicHazard } from './hazards.js';
import { WindZone } from './windSystem.js';

export function createLevel4() {
  return {
    level: 4,
    name: "Nature's Fury",
    timeLimit: 65,
    theme: {
      tint: 'rgba(30, 58, 95, 0.28)',
      accent: '#64b5f6'
    },
    spawn: { x: 110, y: 300 },
    zones: [
      new FloweringZone({ id: 'l4-src', x: 110, y: 300, radius: 40, type: 'source', color: '#f2b705', label: 'Storm Hive' }),
      new FloweringZone({ id: 'l4-t1', x: 460, y: 110, radius: 36, type: 'target', color: '#64b5f6', label: 'Frost Bell' }),
      new FloweringZone({ id: 'l4-t2', x: 460, y: 490, radius: 36, type: 'target', color: '#4dd0e1', label: 'Sky Poppy' }),
      new FloweringZone({ id: 'l4-t3', x: 840, y: 300, radius: 36, type: 'target', color: '#ff8a65', label: 'Dusk Clover' })
    ],
    obstacles: [
      new StaticObstacle({ x: 260, y: 170, width: 34, height: 110, kind: 'rock' }),
      new StaticObstacle({ x: 260, y: 320, width: 34, height: 110, kind: 'rock' }),
      new StaticObstacle({ x: 640, y: 140, width: 34, height: 130, kind: 'bramble' }),
      new StaticObstacle({ x: 640, y: 330, width: 34, height: 130, kind: 'bramble' })
    ],
    movingObstacles: [
      new MovingObstacle({ x1: 440, y1: 230, x2: 440, y2: 330, width: 32, height: 70, speed: 90, phase: 0.3, kind: 'rock' })
    ],
    hazards: [
      new DynamicHazard({ x1: 740, y1: 120, x2: 740, y2: 480, speed: 155, phase: 0.1 }),
      new DynamicHazard({ x1: 200, y1: 110, x2: 200, y2: 490, speed: 135, phase: 0.7 })
    ],
    windZones: [
      new WindZone({ x: 320, y: 60, width: 280, height: 140, fx: 65, fy: 0 }),
      new WindZone({ x: 320, y: 400, width: 280, height: 140, fx: -65, fy: 0 })
    ]
  };
}
