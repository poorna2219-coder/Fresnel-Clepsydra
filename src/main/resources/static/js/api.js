const PLAYER_ID_STORAGE_KEY = 'fresnel-clepsydra-player-id-v1';

export function getOrCreatePlayerId() {
    try {
        let id = localStorage.getItem(PLAYER_ID_STORAGE_KEY);
        if (!id) {
            id = `keeper-${Math.random().toString(36).slice(2, 10)}`;
            localStorage.setItem(PLAYER_ID_STORAGE_KEY, id);
        }
        return id;
    } catch {
        return 'default-keeper';
    }
}

/**
 * Fetch wrapper for Fresnel Clepsydra Spring Boot REST & H2 persistence endpoints.
 */
export const GameApi = {
    async fetchChambers() {
        const response = await fetch('/api/chambers');
        if (!response.ok) {
            throw new Error(`Failed to fetch chambers (${response.status})`);
        }
        return response.json();
    },

    async fetchScores(chamberNumber = null) {
        const url = chamberNumber ? `/api/scores?chamber=${encodeURIComponent(chamberNumber)}` : '/api/scores';
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Failed to fetch leaderboard (${response.status})`);
        }
        return response.json();
    },

    async submitScore(payload) {
        const response = await fetch('/api/scores', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        if (!response.ok) {
            const text = await response.text();
            throw new Error(text || `Score submission failed (${response.status})`);
        }
        return response.json();
    },

    async fetchProgress(playerId = getOrCreatePlayerId()) {
        const response = await fetch(`/api/progress?playerId=${encodeURIComponent(playerId)}`);
        if (!response.ok) {
            throw new Error(`Failed to load progress (${response.status})`);
        }
        return response.json();
    },

    async saveProgress(payload, playerId = getOrCreatePlayerId()) {
        const response = await fetch(`/api/progress?playerId=${encodeURIComponent(playerId)}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        if (!response.ok) {
            throw new Error(`Failed to save progress (${response.status})`);
        }
        return response.json();
    },

    async completeChamber(payload) {
        const body = { playerId: getOrCreatePlayerId(), ...payload };
        const response = await fetch('/api/progress/complete', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });
        if (!response.ok) {
            throw new Error(`Failed to persist chamber completion (${response.status})`);
        }
        return response.json();
    }
};
