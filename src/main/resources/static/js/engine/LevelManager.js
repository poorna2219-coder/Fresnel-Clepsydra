import { GameApi } from '../api.js';
import { OpticalGameObject } from './GameObject.js';

const PROGRESS_STORAGE_KEY = 'fresnel-clepsydra-progress-v2';

/**
 * Manages level configurations, unlocking/completion progression across all 15 chambers,
 * and instantiation of optical GameObjects per level.
 */
export class LevelManager {
    constructor() {
        this.levels = [];
        this.currentLevelNumber = 1;
        this.playerName = 'Lighthouse Keeper';
        this.totalScore = 0;
        const local = this.loadProgress();
        this.completedLevels = local.completedLevels;
        this.unlockedLevels = local.unlockedLevels;
        this.bestScores = local.bestScores;
    }

    async loadAllLevels() {
        const fetched = await GameApi.fetchChambers();
        this.levels = Array.isArray(fetched)
            ? fetched.slice().sort((a, b) => a.number - b.number)
            : [];
        return this.levels;
    }

    hydrateFromServer(progress) {
        if (!progress) {
            return;
        }
        if (progress.playerName) {
            this.playerName = progress.playerName;
        }
        if (typeof progress.totalScore === 'number') {
            this.totalScore = progress.totalScore;
        }
        if (Array.isArray(progress.completedLevels)) {
            for (const lvl of progress.completedLevels) {
                this.completedLevels.add(lvl);
                this.unlockedLevels.add(lvl);
            }
        }
        if (Array.isArray(progress.unlockedLevels)) {
            for (const lvl of progress.unlockedLevels) {
                this.unlockedLevels.add(lvl);
            }
        }
        this.unlockedLevels.add(1);
        for (const lvl of this.completedLevels) {
            if (lvl < (this.getTotalLevels() || 15)) {
                this.unlockedLevels.add(lvl + 1);
            }
        }
        if (progress.bestScoresByLevel && typeof progress.bestScoresByLevel === 'object') {
            for (const [k, v] of Object.entries(progress.bestScoresByLevel)) {
                const lvlNum = Number(k);
                const val = Number(v);
                if (!Number.isNaN(lvlNum) && !Number.isNaN(val)) {
                    this.bestScores.set(lvlNum, Math.max(val, this.bestScores.get(lvlNum) || 0));
                }
            }
        }
        this.saveProgress();
    }

    getAllLevels() {
        return this.levels;
    }

    getTotalLevels() {
        return this.levels.length;
    }

    getLevel(number) {
        return this.levels.find(level => level.number === number) || this.levels[0] || null;
    }

    getCurrentLevel() {
        return this.getLevel(this.currentLevelNumber);
    }

    setCurrentLevelNumber(number) {
        if (this.getLevel(number)) {
            this.currentLevelNumber = number;
        }
    }

    getNextUncompletedLevelNumber() {
        const nextUnlocked = this.levels.find(
            level => this.isUnlocked(level.number) && !this.completedLevels.has(level.number)
        );
        if (nextUnlocked) {
            return nextUnlocked.number;
        }
        return this.levels.length > 0 ? this.getHighestUnlockedLevel() : 1;
    }

    getHighestUnlockedLevel() {
        let max = 1;
        for (const n of this.unlockedLevels) {
            if (n > max) {
                max = n;
            }
        }
        return max;
    }

    hasNextLevel(number) {
        return this.levels.some(level => level.number === number + 1);
    }

    isUnlocked(number) {
        return number === 1 || this.unlockedLevels.has(number) || this.completedLevels.has(number);
    }

    markCompleted(number, score = null) {
        this.completedLevels.add(number);
        this.unlockedLevels.add(number);
        const total = this.getTotalLevels() || 15;
        if (number < total) {
            this.unlockedLevels.add(number + 1);
        }
        if (typeof score === 'number' && Number.isFinite(score)) {
            this.bestScores.set(number, Math.max(score, this.bestScores.get(number) || 0));
            let sum = 0;
            for (const s of this.bestScores.values()) {
                sum += s;
            }
            this.totalScore = sum;
        }
        this.saveProgress();
    }

    isCompleted(number) {
        return this.completedLevels.has(number);
    }

    getBestScore(number) {
        return this.bestScores.get(number) || 0;
    }

    getCompletedCount() {
        return this.completedLevels.size;
    }

    createObjectsForLevel(level, cellW, cellH) {
        if (!level || !Array.isArray(level.elements)) {
            return [];
        }
        return level.elements.map(el => new OpticalGameObject(el, cellW, cellH));
    }

    loadProgress() {
        try {
            const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
            if (!raw) {
                return {
                    completedLevels: new Set(),
                    unlockedLevels: new Set([1]),
                    bestScores: new Map()
                };
            }
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
                const completed = new Set(parsed);
                const unlocked = new Set([1, ...parsed, ...parsed.map(n => Math.min(15, n + 1))]);
                return { completedLevels: completed, unlockedLevels: unlocked, bestScores: new Map() };
            }
            const completed = new Set(parsed.completedLevels || []);
            const unlocked = new Set([1, ...(parsed.unlockedLevels || [])]);
            for (const n of completed) {
                unlocked.add(n);
                if (n < 15) unlocked.add(n + 1);
            }
            const bestScores = new Map(
                Object.entries(parsed.bestScores || {}).map(([k, v]) => [Number(k), Number(v)])
            );
            return { completedLevels: completed, unlockedLevels: unlocked, bestScores };
        } catch {
            return {
                completedLevels: new Set(),
                unlockedLevels: new Set([1]),
                bestScores: new Map()
            };
        }
    }

    saveProgress() {
        try {
            const bestObj = {};
            for (const [k, v] of this.bestScores.entries()) {
                bestObj[k] = v;
            }
            localStorage.setItem(
                PROGRESS_STORAGE_KEY,
                JSON.stringify({
                    completedLevels: [...this.completedLevels],
                    unlockedLevels: [...this.unlockedLevels],
                    bestScores: bestObj
                })
            );
        } catch {
            // Local storage unavailable.
        }
    }
}
