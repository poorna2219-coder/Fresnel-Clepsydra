import { level1 } from '../levels/level1.js';
import { level2 } from '../levels/level2.js';
import { level3 } from '../levels/level3.js';
import { level4 } from '../levels/level4.js';
import { level5 } from '../levels/level5.js';

const LEVELS = [level1, level2, level3, level4, level5];

export class LevelManager {
  constructor() {
    this.levels = LEVELS;
    this.currentIndex = 0;
  }

  getLevelCount() {
    return this.levels.length;
  }

  getCurrentLevel() {
    return this.levels[this.currentIndex] ?? null;
  }

  async loadLevel(index) {
    if (index < 0 || index >= this.levels.length) {
      return null;
    }
    this.currentIndex = index;
    return this.levels[this.currentIndex];
  }
}
