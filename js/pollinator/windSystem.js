export class WindZone {
  constructor({ x, y, width, height, fx = 0, fy = 0 }) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.fx = fx;
    this.fy = fy;
  }

  contains(px, py) {
    return (
      px >= this.x &&
      px <= this.x + this.width &&
      py >= this.y &&
      py <= this.y + this.height
    );
  }

  render(ctx, elapsedTime = 0) {
    ctx.save();
    ctx.fillStyle = 'rgba(100, 181, 246, 0.10)';
    ctx.strokeStyle = 'rgba(100, 181, 246, 0.28)';
    ctx.lineWidth = 1.5;
    ctx.fillRect(this.x, this.y, this.width, this.height);
    ctx.strokeRect(this.x, this.y, this.width, this.height);

    // Animated directional wind streaks
    const angle = Math.atan2(this.fy, this.fx);
    const speed = Math.hypot(this.fx, this.fy) || 40;
    const offset = (elapsedTime * speed * 0.6) % 40;

    ctx.strokeStyle = 'rgba(187, 222, 251, 0.45)';
    ctx.lineWidth = 2;
    for (let sx = this.x + 24; sx < this.x + this.width - 16; sx += 48) {
      for (let sy = this.y + 24; sy < this.y + this.height - 16; sy += 48) {
        const dx = Math.cos(angle) * offset * 0.4;
        const dy = Math.sin(angle) * offset * 0.4;
        ctx.beginPath();
        ctx.moveTo(sx + dx, sy + dy);
        ctx.lineTo(sx + dx + Math.cos(angle) * 16, sy + dy + Math.sin(angle) * 16);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
}

export function applyWindForces(insect, windZones = [], dt = 0) {
  for (const zone of windZones) {
    if (zone.contains(insect.x, insect.y)) {
      insect.x += zone.fx * dt;
      insect.y += zone.fy * dt;
    }
  }
}
