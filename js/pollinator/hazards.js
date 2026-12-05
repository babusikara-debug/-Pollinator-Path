export class DynamicHazard {
  constructor({ x1, y1, x2, y2, speed = 130, radius = 18, phase = 0 }) {
    this.x1 = x1;
    this.y1 = y1;
    this.x2 = x2;
    this.y2 = y2;
    this.speed = speed;
    this.radius = radius;
    this.progress = phase;
    this.direction = 1;
    this.x = x1;
    this.y = y1;
    this.angle = Math.atan2(y2 - y1, x2 - x1);
  }

  update(dt) {
    const dist = Math.hypot(this.x2 - this.x1, this.y2 - this.y1) || 1;
    this.progress += (this.speed * dt * this.direction) / dist;

    if (this.progress >= 1) {
      this.progress = 1;
      this.direction = -1;
    } else if (this.progress <= 0) {
      this.progress = 0;
      this.direction = 1;
    }

    this.x = this.x1 + (this.x2 - this.x1) * this.progress;
    this.y = this.y1 + (this.y2 - this.y1) * this.progress;
    this.angle = Math.atan2(
      (this.y2 - this.y1) * this.direction,
      (this.x2 - this.x1) * this.direction
    );
  }

  render(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    // Warning aura
    ctx.beginPath();
    ctx.arc(0, 0, this.radius + 5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(224, 90, 71, 0.22)';
    ctx.fill();

    // Wasp-like hazard body
    ctx.beginPath();
    ctx.ellipse(0, 0, this.radius, this.radius * 0.55, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#e05a47';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#ffd166';
    ctx.stroke();

    // Stinger
    ctx.beginPath();
    ctx.moveTo(-this.radius, 0);
    ctx.lineTo(-this.radius - 7, -3);
    ctx.lineTo(-this.radius - 7, 3);
    ctx.closePath();
    ctx.fillStyle = '#1c1c1c';
    ctx.fill();

    ctx.restore();
  }
}

export function checkHazardCollisions(insect, hazards) {
  for (const hazard of hazards) {
    const dist = Math.hypot(insect.x - hazard.x, insect.y - hazard.y);
    if (dist <= insect.radius * 0.8 + hazard.radius * 0.85) {
      return hazard;
    }
  }
  return null;
}
