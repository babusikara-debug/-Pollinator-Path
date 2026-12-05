import { FloweringZone } from './environment.js';
import { StaticObstacle, MovingObstacle } from './collisionSystem.js';

export function createLevel3() {
  return {
    level: 3,
    name: 'Advanced Garden Maze',
    timeLimit: 65,
    theme: {
      tint: 'rgba(46, 125, 92, 0.16)',
      accent: '#80cbc4'
    },
    spawn: { x: 95, y: 500 },
    zones: [
      new FloweringZone({ id: 'l3-src', x: 95, y: 500, radius: 40, type: 'source', color: '#f2b705', label: 'Emerald Hive' }),
      new FloweringZone({ id: 'l3-t1', x: 140, y: 110, radius: 36, type: 'target', color: '#80cbc4', label: 'Jade Fern' }),
      new FloweringZone({ id: 'l3-t2', x: 480, y: 300, radius: 36, type: 'target', color: '#ffb74d', label: 'Amber Lily' }),
      new FloweringZone({ id: 'l3-t3', x: 840, y: 120, radius: 36, type: 'target', color: '#ce93d8', label: 'Violet Iris' })
    ],
    obstacles: [
      new StaticObstacle({ x: 210, y: 180, width: 32, height: 320, kind: 'bramble' }),
      new StaticObstacle({ x: 360, y: 90, width: 32, height: 310, kind: 'rock' }),
      new StaticObstacle({ x: 560, y: 200, width: 32, height: 310, kind: 'bramble' }),
      new StaticObstacle({ x: 710, y: 80, width: 32, height: 330, kind: 'rock' })
    ],
    movingObstacles: [
      new MovingObstacle({ x1: 270, y1: 110, x2: 270, y2: 390, width: 30, height: 90, speed: 95, phase: 0.1, kind: 'bramble' }),
      new MovingObstacle({ x1: 620, y1: 100, x2: 620, y2: 390, width: 30, height: 90, speed: 110, phase: 0.7, kind: 'rock' })
    ],
    hazards: []
  };
}
