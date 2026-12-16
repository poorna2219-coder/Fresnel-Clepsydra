package com.game.fresnel.model;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

import java.util.List;

/**
 * Request payload sent when a chamber is completed to unlock the next chamber,
 * record best score, and persist achievements in H2.
 */
public record ChamberCompletionRequest(
        String playerId,
        String playerName,
        @Min(1) @Max(15) int chamberNumber,
        @Min(0) int timeRemainingSeconds,
        @Min(0) int movesUsed,
        List<String> achievements
) {
}
