package com.game.fresnel.model;

/**
 * Represents a single optical component, prism, or light receiver inside a puzzle chamber.
 */
public record OpticalElement(
        String id,
        ElementType type,
        int x,
        int y,
        int angle,
        boolean movable,
        boolean rotatable,
        String beamColor,
        String linkedGateId
) {
    public OpticalElement(
            String id,
            ElementType type,
            int x,
            int y,
            int angle,
            boolean movable,
            boolean rotatable
    ) {
        this(id, type, x, y, angle, movable, rotatable, "CYAN", null);
    }

    public OpticalElement(
            String id,
            ElementType type,
            int x,
            int y,
            int angle,
            boolean movable,
            boolean rotatable,
            String beamColor
    ) {
        this(id, type, x, y, angle, movable, rotatable, beamColor, null);
    }
}
