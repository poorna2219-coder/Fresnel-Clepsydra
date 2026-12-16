package com.game.fresnel.model;

import java.util.List;

/**
 * Immutable definition of a Fresnel Clepsydra optical puzzle chamber.
 */
public record ChamberLevel(
        int number,
        String title,
        String subtitle,
        int gridCols,
        int gridRows,
        int waterCapacitySeconds,
        int parMoves,
        String hint,
        List<OpticalElement> elements,
        ClepsydraWaterConfig waterSystem
) {
}
