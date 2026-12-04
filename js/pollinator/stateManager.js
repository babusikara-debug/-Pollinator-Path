export const GAME_STATES = Object.freeze({
  MENU: 'MENU',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  WIN: 'WIN',
  LOSE: 'LOSE'
});

export class StateManager {
  constructor() {
    this.state = GAME_STATES.MENU;
    this.level = 1;
    this.score = 0;
    this.elapsedTime = 0;
    this.pollinatedCount = 0;
    this.targetCount = 0;
    this.muted = false;
    this._listeners = new Set();
  }

  subscribe(listener) {
    this._listeners.add(listener);
    return () => this._listeners.delete(listener);
  }

  _notify() {
    for (const listener of this._listeners) {
      listener(this.getSnapshot());
    }
  }

  getSnapshot() {
    return {
      state: this.state,
      level: this.level,
      score: this.score,
      elapsedTime: this.elapsedTime,
      pollinatedCount: this.pollinatedCount,
      targetCount: this.targetCount,
      muted: this.muted
    };
  }

  startLevel(level = 1, targetCount = 2) {
    this.level = level;
    this.elapsedTime = 0;
    this.pollinatedCount = 0;
    this.targetCount = targetCount;
    this.state = GAME_STATES.PLAYING;
    this._notify();
  }

  pause() {
    if (this.state === GAME_STATES.PLAYING) {
      this.state = GAME_STATES.PAUSED;
      this._notify();
    }
  }

  resume() {
    if (this.state === GAME_STATES.PAUSED) {
      this.state = GAME_STATES.PLAYING;
      this._notify();
    }
  }

  win() {
    if (this.state === GAME_STATES.PLAYING) {
      this.state = GAME_STATES.WIN;
      this._notify();
    }
  }

  lose() {
    if (this.state === GAME_STATES.PLAYING) {
      this.state = GAME_STATES.LOSE;
      this._notify();
    }
  }

  reset() {
    this.score = 0;
    this.startLevel(1, 2);
  }

  toggleMute() {
    this.muted = !this.muted;
    this._notify();
  }

  addScore(points) {
    this.score = Math.max(0, this.score + points);
    this._notify();
  }

  incrementPollinated() {
    this.pollinatedCount += 1;
    this._notify();
  }

  tick(dt) {
    if (this.state === GAME_STATES.PLAYING) {
      this.elapsedTime += dt;
    }
  }
}
