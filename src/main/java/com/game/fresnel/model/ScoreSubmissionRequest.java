package com.game.fresnel.model;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Payload submitted by the browser client when a player completes a chamber.
 */
public record ScoreSubmissionRequest(
        @NotBlank(message = "Player name is required")
        @Size(max = 24, message = "Player name must be at most 24 characters")
        String playerName,

        @Min(value = 1, message = "Chamber number must be at least 1")
        @Max(value = 50, message = "Chamber number is out of range")
        int chamberNumber,

        @Min(value = 0, message = "Remaining time cannot be negative")
        int timeRemainingSeconds,

        @Min(value = 0, message = "Moves used cannot be negative")
        int movesUsed
) {
}
