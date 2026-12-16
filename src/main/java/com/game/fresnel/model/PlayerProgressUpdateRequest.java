package com.game.fresnel.model;

import java.util.List;

/**
 * Request body for synchronizing player progress, unlocked levels, and achievements.
 */
public record PlayerProgressUpdateRequest(
        String playerName,
        Integer currentLevelNumber,
        List<Integer> unlockedLevels,
        List<Integer> completedLevels,
        List<String> achievements
) {
}
