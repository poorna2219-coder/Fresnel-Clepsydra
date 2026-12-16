const ACHIEVEMENTS_STORAGE_KEY = 'fresnel-clepsydra-achievements-v1';

const ACHIEVEMENT_CATALOG = [
    {
        id: 'first-spark',
        title: 'First Spark',
        description: 'Energize every light receiver in a chamber.'
    },
    {
        id: 'hydro-alchemist',
        title: 'Hydro-Alchemist',
        description: 'Synchronize all Clepsydra water gates at once.'
    },
    {
        id: 'prismatic-precision',
        title: 'Prismatic Precision',
        description: 'Complete a chamber at or under Par Moves.'
    },
    {
        id: 'speed-chronometer',
        title: 'Speed Chronometer',
        description: 'Finish a chamber with over 70% water remaining.'
    },
    {
        id: 'chained-resonance',
        title: 'Chained Resonance',
        description: 'Synchronize a linked multi-gate sequence (Chamber 6+).'
    },
    {
        id: 'master-beacon',
        title: 'Master of the Beacon',
        description: 'Calibrate all 15 Fresnel Clepsydra chambers.'
    }
];

/**
 * Tracks and persists horologist achievements and fires non-blocking unlock notifications.
 */
export class AchievementManager {
    constructor(onUnlock = null, onSync = null) {
        this.onUnlock = onUnlock;
        this.onSync = onSync;
        this.unlocked = this.load();
    }

    hydrateFromServer(achievementIds = []) {
        if (!Array.isArray(achievementIds) || !achievementIds.length) {
            return;
        }
        let changed = false;
        for (const id of achievementIds) {
            if (!this.unlocked.has(id) && ACHIEVEMENT_CATALOG.some(item => item.id === id)) {
                this.unlocked.add(id);
                changed = true;
            }
        }
        if (changed) {
            this.save();
        }
    }

    load() {
        try {
            const raw = localStorage.getItem(ACHIEVEMENTS_STORAGE_KEY);
            return raw ? new Set(JSON.parse(raw)) : new Set();
        } catch {
            return new Set();
        }
    }

    save() {
        try {
            localStorage.setItem(ACHIEVEMENTS_STORAGE_KEY, JSON.stringify([...this.unlocked]));
        } catch {
            // Storage unavailable.
        }
    }

    unlock(id) {
        if (this.unlocked.has(id)) {
            return false;
        }
        const entry = ACHIEVEMENT_CATALOG.find(item => item.id === id);
        if (!entry) {
            return false;
        }
        this.unlocked.add(id);
        this.save();
        this.onUnlock?.(entry);
        this.onSync?.([...this.unlocked]);
        return true;
    }

    evaluateOpticalState({ receiverLit }) {
        if (receiverLit) {
            this.unlock('first-spark');
        }
    }

    evaluateGatesSynced({ allGatesOpen, chained }) {
        if (allGatesOpen) {
            this.unlock('hydro-alchemist');
            if (chained) {
                this.unlock('chained-resonance');
            }
        }
    }

    evaluateLevelCompletion({ level, moves, remainingSec, completedCount, totalLevels }) {
        if (moves <= level.parMoves) {
            this.unlock('prismatic-precision');
        }
        if (remainingSec / level.waterCapacitySeconds >= 0.7) {
            this.unlock('speed-chronometer');
        }
        if (completedCount >= totalLevels) {
            this.unlock('master-beacon');
        }
    }

    getUnlockedCount() {
        return this.unlocked.size;
    }

    getTotalCount() {
        return ACHIEVEMENT_CATALOG.length;
    }
}
