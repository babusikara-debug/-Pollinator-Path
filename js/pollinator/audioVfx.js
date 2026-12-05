export class AudioVfxSystem {
  constructor() {
    this.ctx = null;
    this.particles = [];
  }

  _ensureContext() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _playTone(freq, duration, type = 'sine', gainValue = 0.08, delay = 0) {
    const ctx = this._ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainValue, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playPickup(muted) {
    if (muted) return;
    this._playTone(523.25, 0.14, 'triangle', 0.07, 0);
    this._playTone(659.25, 0.16, 'triangle', 0.07, 0.07);
  }

  playPollinate(muted) {
    if (muted) return;
    this._playTone(587.33, 0.18, 'sine', 0.08, 0);
    this._playTone(880.0, 0.24, 'sine', 0.08, 0.08);
  }

  playWin(muted) {
    if (muted) return;
    this._playTone(523.25, 0.16, 'triangle', 0.08, 0);
    this._playTone(659.25, 0.16, 'triangle', 0.08, 0.1);
    this._playTone(783.99, 0.28, 'triangle', 0.09, 0.2);
  }

  playLose(muted) {
    if (muted) return;
    this._playTone(311.13, 0.2, 'sawtooth', 0.05, 0);
    this._playTone(233.08, 0.28, 'sawtooth', 0.05, 0.14);
  }

  spawnParticles(x, y, color = '#f2b705', count = 14) {
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = 45 + Math.random() * 90;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7,
        radius: 2.5 + Math.random() * 2.5,
        color
      });
    }
  }

  updateParticles(dt) {
    for (let i = this.particles.length - 1; i >= 0; i -= 1) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  renderParticles(ctx) {
    ctx.save();
    for (const p of this.particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
