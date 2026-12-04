export class Insect {
  constructor({ x = 150, y = 300, radius = 16, speed = 220 } = {}) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.radius = radius;
    this.speed = speed;
    this.angle = 0;
    this.wingPhase = 0;
    this.bobPhase = 0;
    this.carryingPollen = false;
    this.dashTimer = 0;
    this.dashCooldown = 0;
  }

  applyMovement(dx, dy, dt, dashRequested = false) {
    if (this.dashCooldown > 0) {
      this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    }
    if (this.dashTimer > 0) {
      this.dashTimer = Math.max(0, this.dashTimer - dt);
    }

    if (dashRequested && this.dashCooldown <= 0 && (dx !== 0 || dy !== 0)) {
      this.dashTimer = 0.22;
      this.dashCooldown = 1.4;
    }

    const activeSpeed = this.dashTimer > 0 ? this.speed * 1.85 : this.speed;
    const targetVx = dx * activeSpeed;
    const targetVy = dy * activeSpeed;
    const accel = Math.min(1, dt * 14);

    this.vx += (targetVx - this.vx) * accel;
    this.vy += (targetVy - this.vy) * accel;
  }

  update(dt) {
    this.wingPhase += dt * 28;
    this.bobPhase += dt * 4.5;

    if (Math.hypot(this.vx, this.vy) > 5) {
      this.angle = Math.atan2(this.vy, this.vx);
    }
  }

  render(ctx) {
    const wingFlutter = Math.sin(this.wingPhase) * 0.45;
    const hoverY = Math.sin(this.bobPhase) * 2.5;

    ctx.save();
    ctx.translate(this.x, this.y + hoverY);
    ctx.rotate(this.angle);

    // Pollen glow when carrying pollen
    if (this.carryingPollen) {
      ctx.beginPath();
      ctx.arc(0, 0, this.radius + 9, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(242, 183, 5, 0.25)';
      ctx.fill();
    }

    // Translucent fluttering wings
    ctx.fillStyle = 'rgba(230, 245, 255, 0.72)';
    ctx.save();
    ctx.rotate(-0.55 + wingFlutter);
    ctx.beginPath();
    ctx.ellipse(-2, -11, 11, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.rotate(0.55 - wingFlutter);
    ctx.beginPath();
    ctx.ellipse(-2, 11, 11, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Striped body
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 9, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#f2b705';
    ctx.fill();

    ctx.fillStyle = '#1c1c1c';
    ctx.fillRect(-7, -8, 4, 16);
    ctx.fillRect(0, -8.5, 4, 17);

    // Head
    ctx.beginPath();
    ctx.arc(13, 0, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#262626';
    ctx.fill();

    // Antennae
    ctx.strokeStyle = '#262626';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(16, -3);
    ctx.lineTo(22, -7);
    ctx.moveTo(16, 3);
    ctx.lineTo(22, 7);
    ctx.stroke();

    ctx.restore();
  }
}
