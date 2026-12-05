export class InputController {
  constructor(canvas, engine) {
    this.canvas = canvas;
    this.engine = engine;
    this.keys = new Set();
    this.pointerTarget = null;
    this.isPointerDown = false;

    this._onKeyDown = (e) => {
      const code = e.code;
      if (
        code === 'ArrowUp' || code === 'ArrowDown' ||
        code === 'ArrowLeft' || code === 'ArrowRight' ||
        code === 'KeyW' || code === 'KeyA' ||
        code === 'KeyS' || code === 'KeyD' ||
        code === 'ShiftLeft' || code === 'ShiftRight' ||
        code === 'Space'
      ) {
        this.keys.add(code);
        if (code !== 'ShiftLeft' && code !== 'ShiftRight' && code !== 'Space') {
          this.pointerTarget = null;
        }
      }
    };

    this._onKeyUp = (e) => {
      this.keys.delete(e.code);
    };

    this._onPointerDown = (e) => {
      this.isPointerDown = true;
      this.pointerTarget = this.engine.clientToLogical(e.clientX, e.clientY);
    };

    this._onPointerMove = (e) => {
      if (this.isPointerDown) {
        this.pointerTarget = this.engine.clientToLogical(e.clientX, e.clientY);
      }
    };

    this._onPointerUp = () => {
      this.isPointerDown = false;
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('keydown', this._onKeyDown);
      window.addEventListener('keyup', this._onKeyUp);
    }
    if (this.canvas) {
      this.canvas.addEventListener('pointerdown', this._onPointerDown);
      window.addEventListener('pointermove', this._onPointerMove);
      window.addEventListener('pointerup', this._onPointerUp);
    }
  }

  getMovementVector(insect) {
    let dx = 0;
    let dy = 0;

    if (this.keys.has('ArrowLeft') || this.keys.has('KeyA')) dx -= 1;
    if (this.keys.has('ArrowRight') || this.keys.has('KeyD')) dx += 1;
    if (this.keys.has('ArrowUp') || this.keys.has('KeyW')) dy -= 1;
    if (this.keys.has('ArrowDown') || this.keys.has('KeyS')) dy += 1;

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      return { dx: dx / len, dy: dy / len };
    }

    if (this.pointerTarget && insect) {
      const tx = this.pointerTarget.x - insect.x;
      const ty = this.pointerTarget.y - insect.y;
      const dist = Math.hypot(tx, ty);
      if (dist > 6) {
        return { dx: tx / dist, dy: ty / dist };
      }
      this.pointerTarget = null;
    }

    return { dx: 0, dy: 0 };
  }

  isDashPressed() {
    return this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || this.keys.has('Space');
  }

  clear() {
    this.keys.clear();
    this.pointerTarget = null;
    this.isPointerDown = false;
  }

  destroy() {
    if (typeof window !== 'undefined') {
      window.removeEventListener('keydown', this._onKeyDown);
      window.removeEventListener('keyup', this._onKeyUp);
      window.removeEventListener('pointermove', this._onPointerMove);
      window.removeEventListener('pointerup', this._onPointerUp);
    }
    if (this.canvas) {
      this.canvas.removeEventListener('pointerdown', this._onPointerDown);
    }
  }
}
