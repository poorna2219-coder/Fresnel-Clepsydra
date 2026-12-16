package com.game.fresnel.model;

import java.time.Instant;
import java.util.List;
import java.util.Map;

/**
 * Serialized player progress snapshot returned by /api/progress endpoints.
 */
public record PlayerProgressResponse(
        String playerId,
        String playerName,
        int highestUnlockedLevel,
        int currentLevelNumber,
        int totalScore,
        List<Integer> unlockedLevels,
        List<Integer> completedLevels,
        List<String> achievements,
        Map<Integer, Integer> bestScoresByLevel,
        Instant updatedAt
) {
}
