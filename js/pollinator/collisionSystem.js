export class StaticObstacle {
  constructor({ x, y, width, height, kind = 'rock' }) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.kind = kind;
  }

  render(ctx) {
    ctx.save();
    if (this.kind === 'bramble') {
      ctx.fillStyle = '#4a2c2a';
      ctx.strokeStyle = '#8d493a';
    } else {
      ctx.fillStyle = '#495850';
      ctx.strokeStyle = '#73877b';
    }

    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.rect(this.x, this.y, this.width, this.height);
    ctx.fill();
    ctx.stroke();

    if (this.kind === 'bramble') {
      ctx.strokeStyle = '#c86450';
      ctx.lineWidth = 1.5;
      for (let bx = this.x + 12; bx < this.x + this.width - 8; bx += 22) {
        ctx.beginPath();
        ctx.moveTo(bx, this.y + 6);
        ctx.lineTo(bx + 6, this.y + this.height - 6);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
}

export function circleIntersectsRect(cx, cy, radius, rect) {
  const closestX = Math.max(rect.x, Math.min(cx, rect.x + rect.width));
  const closestY = Math.max(rect.y, Math.min(cy, rect.y + rect.height));
  const dx = cx - closestX;
  const dy = cy - closestY;
  return dx * dx + dy * dy <= radius * radius;
}

export function checkObstacleCollisions(insect, obstacles) {
  for (const obstacle of obstacles) {
    if (circleIntersectsRect(insect.x, insect.y, insect.radius * 0.85, obstacle)) {
      return obstacle;
    }
  }
  return null;
}
