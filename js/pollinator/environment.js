import { CONFIG } from './config.js';

export class FloweringZone {
  constructor({ id, x, y, radius = 42, type = 'target', color = '#f2b705', label = '' }) {
    this.id = id;
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.type = type; // 'source' | 'target'
    this.color = color;
    this.label = label;
    this.pollinated = type === 'source';
    this.pulsePhase = Math.random() * Math.PI * 2;
  }

  update(dt) {
    this.pulsePhase += dt * 2.2;
  }

  render(ctx) {
    const pulse = Math.sin(this.pulsePhase) * 3;
    const outerRadius = this.radius + pulse;

    ctx.save();
    ctx.translate(this.x, this.y);

    // Outer aura ring
    ctx.beginPath();
    ctx.arc(0, 0, outerRadius + 8, 0, Math.PI * 2);
    ctx.fillStyle = this.pollinated
      ? 'rgba(95, 184, 120, 0.18)'
      : 'rgba(242, 183, 5, 0.14)';
    ctx.fill();

    // Flower petals
    const petalCount = 8;
    const petalDist = this.radius * 0.55;
    const petalRadius = this.radius * 0.34;
    ctx.fillStyle = this.pollinated ? '#7ed996' : this.color;
    for (let i = 0; i < petalCount; i += 1) {
      const angle = (i / petalCount) * Math.PI * 2 + this.pulsePhase * 0.12;
      const px = Math.cos(angle) * petalDist;
      const py = Math.sin(angle) * petalDist;
      ctx.beginPath();
      ctx.arc(px, py, petalRadius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Center stamen
    ctx.beginPath();
    ctx.arc(0, 0, this.radius * 0.38, 0, Math.PI * 2);
    ctx.fillStyle = this.type === 'source' ? '#ffe082' : '#5e3a16';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();

    if (this.type === 'target' && this.pollinated) {
      ctx.strokeStyle = '#142419';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-6, 0);
      ctx.lineTo(-1, 5);
      ctx.lineTo(7, -5);
      ctx.stroke();
    }

    if (this.label) {
      ctx.fillStyle = '#f4f7f0';
      ctx.font = '600 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(this.label, 0, this.radius + 22);
    }

    ctx.restore();
  }
}

export function renderMeadowEnvironment(ctx, width, height, zones = [], elapsedTime = 0, theme = null) {
  // Subtle sunlit meadow patches
  ctx.save();
  if (theme && theme.tint) {
    ctx.fillStyle = theme.tint;
    ctx.fillRect(0, 0, width, height);
  }
  const sunGrad = ctx.createRadialGradient(width * 0.15, height * 0.15, 20, width * 0.15, height * 0.15, 360);
  sunGrad.addColorStop(0, 'rgba(242, 183, 5, 0.12)');
  sunGrad.addColorStop(1, 'rgba(242, 183, 5, 0)');
  ctx.fillStyle = sunGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle grid
  ctx.strokeStyle = CONFIG.COLORS.GRID_LINE;
  ctx.lineWidth = 1;
  const step = 40;
  for (let x = step; x < width; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = step; y < height; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Decorative swaying grass tufts
  ctx.strokeStyle = 'rgba(95, 184, 120, 0.22)';
  ctx.lineWidth = 2;
  const sway = Math.sin(elapsedTime * 1.5) * 4;
  for (let gx = 60; gx < width; gx += 140) {
    for (let gy = 80; gy < height; gy += 160) {
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.quadraticCurveTo(gx + sway, gy - 10, gx + sway * 1.3, gy - 16);
      ctx.stroke();
    }
  }
  ctx.restore();

  for (const zone of zones) {
    zone.render(ctx);
  }
}
