import { CONFIG } from './config.js';

export class CanvasEngine {
  constructor(canvasElement) {
    if (!canvasElement) {
      throw new Error('CanvasEngine requires a valid <canvas> element.');
    }
    this.canvas = canvasElement;
    this.ctx = canvasElement.getContext('2d');
    this.logicalWidth = CONFIG.LOGICAL_WIDTH;
    this.logicalHeight = CONFIG.LOGICAL_HEIGHT;
    this.dpr = 1;
    this._rafId = null;
    this._lastTime = 0;
    this._onUpdate = null;
    this._onRender = null;

    this._handleResize = this.resize.bind(this);
    this.resize();
    if (typeof window !== 'undefined') {
      window.addEventListener('resize', this._handleResize);
    }
  }

  resize() {
    const rawDpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    this.dpr = Math.min(rawDpr, CONFIG.MAX_DPR);

    this.canvas.width = Math.round(this.logicalWidth * this.dpr);
    this.canvas.height = Math.round(this.logicalHeight * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  clientToLogical(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) {
      return { x: 0, y: 0 };
    }
    return {
      x: ((clientX - rect.left) / rect.width) * this.logicalWidth,
      y: ((clientY - rect.top) / rect.height) * this.logicalHeight
    };
  }

  clear() {
    const { ctx, logicalWidth, logicalHeight } = this;
    const grad = ctx.createLinearGradient(0, 0, 0, logicalHeight);
    grad.addColorStop(0, CONFIG.COLORS.MEADOW_TOP);
    grad.addColorStop(1, CONFIG.COLORS.MEADOW_BOTTOM);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, logicalWidth, logicalHeight);
  }

  start(onUpdate, onRender) {
    this._onUpdate = onUpdate;
    this._onRender = onRender;
    this._lastTime = performance.now();

    const tick = (now) => {
      const dt = Math.min((now - this._lastTime) / 1000, 0.05);
      this._lastTime = now;

      if (this._onUpdate) {
        this._onUpdate(dt);
      }
      this.clear();
      if (this._onRender) {
        this._onRender(this.ctx, this.logicalWidth, this.logicalHeight);
      }
      this._rafId = requestAnimationFrame(tick);
    };

    this._rafId = requestAnimationFrame(tick);
  }

  stop() {
    if (this._rafId !== null) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  }

  destroy() {
    this.stop();
    if (typeof window !== 'undefined') {
      window.removeEventListener('resize', this._handleResize);
    }
  }
}
