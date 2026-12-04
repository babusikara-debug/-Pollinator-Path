export const GAME_STATES = Object.freeze({
  MENU: 'MENU',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  WIN: 'WIN',
  LOSE: 'LOSE'
});

const STORAGE_KEY = 'pollinator_path_progress_v1';

export class StateManager {
  constructor() {
    this.state = GAME_STATES.MENU;
    this.level = 1;
    this.score = 0;
    this.elapsedTime = 0;
    this.pollinatedCount = 0;
    this.targetCount = 0;
    this.muted = false;
    this.unlockedLevel = 1;
    this.completedLevels = new Set();
    this._listeners = new Set();
    this._loadProgress();
  }

  _loadProgress() {
    try {
      if (typeof localStorage !== 'undefined') {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (typeof parsed.unlockedLevel === 'number') {
            this.unlockedLevel = Math.max(1, Math.min(5, parsed.unlockedLevel));
          }
          if (Array.isArray(parsed.completedLevels)) {
            this.completedLevels = new Set(parsed.completedLevels);
          }
        }
      }
    } catch {
      // Ignore storage errors in restricted environments
    }
  }

  _saveProgress() {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            unlockedLevel: this.unlockedLevel,
            completedLevels: Array.from(this.completedLevels)
          })
        );
      }
    } catch {
      // Ignore storage errors
    }
  }

  canPlayLevel(levelNum) {
    return levelNum >= 1 && levelNum <= this.unlockedLevel;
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
      muted: this.muted,
      unlockedLevel: this.unlockedLevel,
      completedLevels: Array.from(this.completedLevels)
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
      this.completedLevels.add(this.level);
      if (this.level >= this.unlockedLevel && this.unlockedLevel < 5) {
        this.unlockedLevel = this.level + 1;
      }
      this._saveProgress();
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
