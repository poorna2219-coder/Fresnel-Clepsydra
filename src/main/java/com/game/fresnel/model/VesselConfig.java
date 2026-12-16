package com.game.fresnel.model;

/**
 * Defines a single glass Clepsydra water vessel with capacity, starting level,
 * gate target level, and optional per-gate timing window.
 */
public record VesselConfig(
        String id,
        String label,
        int capacity,
        int initialLevel,
        int targetLevel,
        Double gateWindowSeconds
) {
    public VesselConfig(
            String id,
            String label,
            int capacity,
            int initialLevel,
            int targetLevel
    ) {
        this(id, label, capacity, initialLevel, targetLevel, null);
    }
}
