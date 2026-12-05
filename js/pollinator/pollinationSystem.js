export class PollinationSystem {
  constructor({ maxTrailPoints = 45 } = {}) {
    this.maxTrailPoints = maxTrailPoints;
    this.trail = [];
    this._trailTimer = 0;
  }

  reset() {
    this.trail = [];
    this._trailTimer = 0;
  }

  update(dt, insect, zones, stateManager) {
    this._trailTimer += dt;
    if (this._trailTimer >= 0.04 && Math.hypot(insect.vx, insect.vy) > 10) {
      this._trailTimer = 0;
      this.trail.push({
        x: insect.x,
        y: insect.y,
        carrying: insect.carryingPollen
      });
      if (this.trail.length > this.maxTrailPoints) {
        this.trail.shift();
      }
    }

    for (const zone of zones) {
      const dist = Math.hypot(insect.x - zone.x, insect.y - zone.y);
      if (dist <= zone.radius + insect.radius * 0.4) {
        if (zone.type === 'source' && !insect.carryingPollen) {
          insect.carryingPollen = true;
        } else if (zone.type === 'target' && !zone.pollinated && insect.carryingPollen) {
          zone.pollinated = true;
          insect.carryingPollen = false;
          stateManager.incrementPollinated();
          stateManager.addScore(150);
          return { delivered: true, zoneId: zone.id };
        }
      }
    }

    return { delivered: false, zoneId: null };
  }

  renderTrail(ctx) {
    if (this.trail.length < 2) return;

    ctx.save();
    for (let i = 1; i < this.trail.length; i += 1) {
      const prev = this.trail[i - 1];
      const curr = this.trail[i];
      const alpha = (i / this.trail.length) * 0.55;
      ctx.strokeStyle = curr.carrying
        ? `rgba(242, 183, 5, ${alpha})`
        : `rgba(126, 217, 150, ${alpha * 0.7})`;
      ctx.lineWidth = curr.carrying ? 4 : 2.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(curr.x, curr.y);
      ctx.stroke();
    }
    ctx.restore();
  }
}
