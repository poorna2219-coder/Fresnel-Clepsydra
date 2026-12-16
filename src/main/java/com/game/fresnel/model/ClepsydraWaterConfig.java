package com.game.fresnel.model;

import java.util.List;

/**
 * Complete Clepsydra water vessel and siphon network configuration for a chamber level.
 */
public record ClepsydraWaterConfig(
        double tolerance,
        double gateWindowSeconds,
        boolean chainedGates,
        boolean singleGate,
        boolean seaFogEnabled,
        boolean underwaterEnabled,
        double initialPressurePsi,
        double minGatePressurePsi,
        double maxGatePressurePsi,
        boolean stormEnabled,
        boolean iceEnabled,
        double initialTempC,
        double minMeltTempC,
        boolean overgrownEnabled,
        boolean clockworkEnabled,
        boolean gravityEnabled,
        boolean phantomEnabled,
        boolean volcanoEnabled,
        boolean cosmicEnabled,
        boolean abyssalEnabled,
        boolean finalBeaconEnabled,
        List<VesselConfig> vessels,
        List<SiphonConfig> siphons
) {
    public ClepsydraWaterConfig(
            double tolerance,
            double gateWindowSeconds,
            boolean chainedGates,
            boolean singleGate,
            List<VesselConfig> vessels,
            List<SiphonConfig> siphons
    ) {
        this(tolerance, gateWindowSeconds, chainedGates, singleGate, false, false, 15.0, 0.0, 100.0, false, false, 15.0, 5.0, false, false, false, false, false, false, false, false, vessels, siphons);
    }

    public ClepsydraWaterConfig(
            double tolerance,
            double gateWindowSeconds,
            boolean chainedGates,
            boolean singleGate,
            boolean seaFogEnabled,
            List<VesselConfig> vessels,
            List<SiphonConfig> siphons
    ) {
        this(tolerance, gateWindowSeconds, chainedGates, singleGate, seaFogEnabled, false, 15.0, 0.0, 100.0, false, false, 15.0, 5.0, false, false, false, false, false, false, false, false, vessels, siphons);
    }

    public ClepsydraWaterConfig(
            double tolerance,
            double gateWindowSeconds,
            boolean chainedGates,
            boolean singleGate,
            boolean seaFogEnabled,
            boolean underwaterEnabled,
            double initialPressurePsi,
            double minGatePressurePsi,
            double maxGatePressurePsi,
            List<VesselConfig> vessels,
            List<SiphonConfig> siphons
    ) {
        this(tolerance, gateWindowSeconds, chainedGates, singleGate, seaFogEnabled, underwaterEnabled, initialPressurePsi, minGatePressurePsi, maxGatePressurePsi, false, false, 15.0, 5.0, false, false, false, false, false, false, false, false, vessels, siphons);
    }

    public ClepsydraWaterConfig(
            double tolerance,
            double gateWindowSeconds,
            boolean chainedGates,
            boolean singleGate,
            boolean seaFogEnabled,
            boolean underwaterEnabled,
            double initialPressurePsi,
            double minGatePressurePsi,
            double maxGatePressurePsi,
            boolean stormEnabled,
            List<VesselConfig> vessels,
            List<SiphonConfig> siphons
    ) {
        this(tolerance, gateWindowSeconds, chainedGates, singleGate, seaFogEnabled, underwaterEnabled, initialPressurePsi, minGatePressurePsi, maxGatePressurePsi, stormEnabled, false, 15.0, 5.0, false, false, false, false, false, false, false, false, vessels, siphons);
    }

    public ClepsydraWaterConfig(
            double tolerance,
            double gateWindowSeconds,
            boolean chainedGates,
            boolean singleGate,
            boolean seaFogEnabled,
            boolean underwaterEnabled,
            double initialPressurePsi,
            double minGatePressurePsi,
            double maxGatePressurePsi,
            boolean stormEnabled,
            boolean iceEnabled,
            double initialTempC,
            double minMeltTempC,
            List<VesselConfig> vessels,
            List<SiphonConfig> siphons
    ) {
        this(tolerance, gateWindowSeconds, chainedGates, singleGate, seaFogEnabled, underwaterEnabled, initialPressurePsi, minGatePressurePsi, maxGatePressurePsi, stormEnabled, iceEnabled, initialTempC, minMeltTempC, false, false, false, false, false, false, false, false, vessels, siphons);
    }

    public ClepsydraWaterConfig(
            double tolerance,
            double gateWindowSeconds,
            boolean chainedGates,
            boolean singleGate,
            boolean seaFogEnabled,
            boolean underwaterEnabled,
            double initialPressurePsi,
            double minGatePressurePsi,
            double maxGatePressurePsi,
            boolean stormEnabled,
            boolean iceEnabled,
            double initialTempC,
            double minMeltTempC,
            boolean overgrownEnabled,
            List<VesselConfig> vessels,
            List<SiphonConfig> siphons
    ) {
        this(tolerance, gateWindowSeconds, chainedGates, singleGate, seaFogEnabled, underwaterEnabled, initialPressurePsi, minGatePressurePsi, maxGatePressurePsi, stormEnabled, iceEnabled, initialTempC, minMeltTempC, overgrownEnabled, false, false, false, false, false, false, false, vessels, siphons);
    }

    public ClepsydraWaterConfig(
            double tolerance,
            double gateWindowSeconds,
            boolean chainedGates,
            boolean singleGate,
            boolean seaFogEnabled,
            boolean underwaterEnabled,
            double initialPressurePsi,
            double minGatePressurePsi,
            double maxGatePressurePsi,
            boolean stormEnabled,
            boolean iceEnabled,
            double initialTempC,
            double minMeltTempC,
            boolean overgrownEnabled,
            boolean clockworkEnabled,
            List<VesselConfig> vessels,
            List<SiphonConfig> siphons
    ) {
        this(tolerance, gateWindowSeconds, chainedGates, singleGate, seaFogEnabled, underwaterEnabled, initialPressurePsi, minGatePressurePsi, maxGatePressurePsi, stormEnabled, iceEnabled, initialTempC, minMeltTempC, overgrownEnabled, clockworkEnabled, false, false, false, false, false, false, vessels, siphons);
    }

    public ClepsydraWaterConfig(
            double tolerance,
            double gateWindowSeconds,
            boolean chainedGates,
            boolean singleGate,
            boolean seaFogEnabled,
            boolean underwaterEnabled,
            double initialPressurePsi,
            double minGatePressurePsi,
            double maxGatePressurePsi,
            boolean stormEnabled,
            boolean iceEnabled,
            double initialTempC,
            double minMeltTempC,
            boolean overgrownEnabled,
            boolean clockworkEnabled,
            boolean gravityEnabled,
            List<VesselConfig> vessels,
            List<SiphonConfig> siphons
    ) {
        this(tolerance, gateWindowSeconds, chainedGates, singleGate, seaFogEnabled, underwaterEnabled, initialPressurePsi, minGatePressurePsi, maxGatePressurePsi, stormEnabled, iceEnabled, initialTempC, minMeltTempC, overgrownEnabled, clockworkEnabled, gravityEnabled, false, false, false, false, false, vessels, siphons);
    }

    public ClepsydraWaterConfig(
            double tolerance,
            double gateWindowSeconds,
            boolean chainedGates,
            boolean singleGate,
            boolean seaFogEnabled,
            boolean underwaterEnabled,
            double initialPressurePsi,
            double minGatePressurePsi,
            double maxGatePressurePsi,
            boolean stormEnabled,
            boolean iceEnabled,
            double initialTempC,
            double minMeltTempC,
            boolean overgrownEnabled,
            boolean clockworkEnabled,
            boolean gravityEnabled,
            boolean phantomEnabled,
            List<VesselConfig> vessels,
            List<SiphonConfig> siphons
    ) {
        this(tolerance, gateWindowSeconds, chainedGates, singleGate, seaFogEnabled, underwaterEnabled, initialPressurePsi, minGatePressurePsi, maxGatePressurePsi, stormEnabled, iceEnabled, initialTempC, minMeltTempC, overgrownEnabled, clockworkEnabled, gravityEnabled, phantomEnabled, false, false, false, false, vessels, siphons);
    }

    public ClepsydraWaterConfig(
            double tolerance,
            double gateWindowSeconds,
            boolean chainedGates,
            boolean singleGate,
            boolean seaFogEnabled,
            boolean underwaterEnabled,
            double initialPressurePsi,
            double minGatePressurePsi,
            double maxGatePressurePsi,
            boolean stormEnabled,
            boolean iceEnabled,
            double initialTempC,
            double minMeltTempC,
            boolean overgrownEnabled,
            boolean clockworkEnabled,
            boolean gravityEnabled,
            boolean phantomEnabled,
            boolean volcanoEnabled,
            List<VesselConfig> vessels,
            List<SiphonConfig> siphons
    ) {
        this(tolerance, gateWindowSeconds, chainedGates, singleGate, seaFogEnabled, underwaterEnabled, initialPressurePsi, minGatePressurePsi, maxGatePressurePsi, stormEnabled, iceEnabled, initialTempC, minMeltTempC, overgrownEnabled, clockworkEnabled, gravityEnabled, phantomEnabled, volcanoEnabled, false, false, false, vessels, siphons);
    }

    public ClepsydraWaterConfig(
            double tolerance,
            double gateWindowSeconds,
            boolean chainedGates,
            boolean singleGate,
            boolean seaFogEnabled,
            boolean underwaterEnabled,
            double initialPressurePsi,
            double minGatePressurePsi,
            double maxGatePressurePsi,
            boolean stormEnabled,
            boolean iceEnabled,
            double initialTempC,
            double minMeltTempC,
            boolean overgrownEnabled,
            boolean clockworkEnabled,
            boolean gravityEnabled,
            boolean phantomEnabled,
            boolean volcanoEnabled,
            boolean cosmicEnabled,
            List<VesselConfig> vessels,
            List<SiphonConfig> siphons
    ) {
        this(tolerance, gateWindowSeconds, chainedGates, singleGate, seaFogEnabled, underwaterEnabled, initialPressurePsi, minGatePressurePsi, maxGatePressurePsi, stormEnabled, iceEnabled, initialTempC, minMeltTempC, overgrownEnabled, clockworkEnabled, gravityEnabled, phantomEnabled, volcanoEnabled, cosmicEnabled, false, false, vessels, siphons);
    }

    public ClepsydraWaterConfig(
            double tolerance,
            double gateWindowSeconds,
            boolean chainedGates,
            boolean singleGate,
            boolean seaFogEnabled,
            boolean underwaterEnabled,
            double initialPressurePsi,
            double minGatePressurePsi,
            double maxGatePressurePsi,
            boolean stormEnabled,
            boolean iceEnabled,
            double initialTempC,
            double minMeltTempC,
            boolean overgrownEnabled,
            boolean clockworkEnabled,
            boolean gravityEnabled,
            boolean phantomEnabled,
            boolean volcanoEnabled,
            boolean cosmicEnabled,
            boolean abyssalEnabled,
            List<VesselConfig> vessels,
            List<SiphonConfig> siphons
    ) {
        this(tolerance, gateWindowSeconds, chainedGates, singleGate, seaFogEnabled, underwaterEnabled, initialPressurePsi, minGatePressurePsi, maxGatePressurePsi, stormEnabled, iceEnabled, initialTempC, minMeltTempC, overgrownEnabled, clockworkEnabled, gravityEnabled, phantomEnabled, volcanoEnabled, cosmicEnabled, abyssalEnabled, false, vessels, siphons);
    }
}
