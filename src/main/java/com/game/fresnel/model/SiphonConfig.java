package com.game.fresnel.model;

/**
 * Defines a controllable water-drip siphon connecting two Clepsydra vessels.
 */
public record SiphonConfig(
        String id,
        String label,
        String fromVesselId,
        String toVesselId,
        double defaultFlowRate,
        boolean initiallyActive
) {
}
