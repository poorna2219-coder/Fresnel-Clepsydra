import { level1 } from '../levels/level1.js';
import { level2 } from '../levels/level2.js';
import { level3 } from '../levels/level3.js';
import { level4 } from '../levels/level4.js';
import { level5 } from '../levels/level5.js';

const LEVELS = [level1, level2, level3, level4, level5];
const PROGRESS_KEY = 'fresnel_clepsydra_progress';

export const LEVEL_META = [
  { difficulty: 'EASY', description: 'Learn siphon transfers and align your first Fresnel prism.' },
  { difficulty: 'EASY–MEDIUM', description: 'Balance three connected vessels and unlock sequential gates.' },
  { difficulty: 'MEDIUM', description: 'Synchronize water levels through drifting sea fog.' },
  { difficulty: 'HARD', description: 'Master two independent water networks and 3-prism routing.' },
  { difficulty: 'EXPERT', description: 'Restore the Eternal Beacon across three escalating stages.' },
];

export class LevelManager {
  constructor() {
    this.levels = LEVELS;
    this.currentIndex = 0;
    this.progress = this.loadProgress();
  }

  loadProgress() {
    try {
      const raw = localStorage.getItem(PROGRESS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          unlocked: Array.isArray(parsed.unlocked) ? parsed.unlocked : [0],
          completed: parsed.completed && typeof parsed.completed === 'object' ? parsed.completed : {},
        };
      }
    } catch {
      // Ignore storage errors
    }
    return { unlocked: [0], completed: {} };
  }

  saveProgress() {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(this.progress));
    } catch {
      // Ignore storage errors
    }
  }

  resetProgress() {
    this.progress = { unlocked: [0], completed: {} };
    this.currentIndex = 0;
    this.saveProgress();
  }

  isUnlocked(index) {
    return this.progress.unlocked.includes(index);
  }

  isCompleted(index) {
    return Boolean(this.progress.completed[index]);
  }

  getStars(index) {
    return this.progress.completed[index] ?? 0;
  }

  completeLevel(index, stars = 3) {
    const prev = this.progress.completed[index] ?? 0;
    this.progress.completed[index] = Math.max(prev, stars);
    const next = index + 1;
    if (next < this.levels.length && !this.progress.unlocked.includes(next)) {
      this.progress.unlocked.push(next);
    }
    this.saveProgress();
  }

  getLevelCount() {
    return this.levels.length;
  }

  getCurrentLevel() {
    return this.levels[this.currentIndex] ?? null;
  }

  async loadLevel(index) {
    if (index < 0 || index >= this.levels.length || !this.isUnlocked(index)) {
      return null;
    }
    this.currentIndex = index;
    return this.levels[this.currentIndex];
  }
}
