package com.game.fresnel.model;

import java.time.Instant;

/**
 * Recorded completion score for a chamber.
 */
public record ScoreEntry(
        String id,
        String playerName,
        int chamberNumber,
        int score,
        int timeRemainingSeconds,
        int movesUsed,
        Instant recordedAt
) {
}
