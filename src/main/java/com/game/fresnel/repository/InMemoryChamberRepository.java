package com.game.fresnel.repository;

import com.game.fresnel.model.ChamberLevel;
import com.game.fresnel.model.ClepsydraWaterConfig;
import com.game.fresnel.model.ElementType;
import com.game.fresnel.model.OpticalElement;
import com.game.fresnel.model.SiphonConfig;
import com.game.fresnel.model.VesselConfig;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * In-memory catalog of handcrafted optical puzzle chambers.
 */
@Repository
public class InMemoryChamberRepository implements ChamberRepository {

    private static final int DEFAULT_COLS = 8;
    private static final int DEFAULT_ROWS = 6;

    private final List<ChamberLevel> chambers;

    public InMemoryChamberRepository() {
        this.chambers = List.of(
                buildChamberOne(),
                buildChamberTwo(),
                buildChamberThree(),
                buildChamberFour(),
                buildChamberFive(),
                buildChamberSix(),
                buildChamberSeven(),
                buildChamberEight(),
                buildChamberNine(),
                buildChamberTen(),
                buildChamberEleven(),
                buildChamberTwelve(),
                buildChamberThirteen(),
                buildChamberFourteen(),
                buildChamberFifteen()
        );
    }

    @Override
    public List<ChamberLevel> findAll() {
        return chambers;
    }

    @Override
    public Optional<ChamberLevel> findByNumber(int number) {
        return chambers.stream()
                .filter(chamber -> chamber.number() == number)
                .findFirst();
    }

    private ClepsydraWaterConfig twoVesselSystem(
            int capA, int initA, int targetA,
            int capB, int initB, int targetB,
            double flowRate,
            double gateWindowSeconds,
            boolean singleGate
    ) {
        return new ClepsydraWaterConfig(
                2.0,
                gateWindowSeconds,
                false,
                singleGate,
                List.of(
                        new VesselConfig("A", "Vessel A", capA, initA, targetA),
                        new VesselConfig("B", "Vessel B", capB, initB, targetB)
                ),
                List.of(
                        new SiphonConfig("s-ab", "A \u2192 B", "A", "B", flowRate, false),
                        new SiphonConfig("s-ba", "B \u2192 A", "B", "A", flowRate, false)
                )
        );
    }

    private ClepsydraWaterConfig threeVesselSystem(
            int capA, int initA, int targetA,
            int capB, int initB, int targetB,
            int capC, int initC, int targetC,
            double flowRate,
            double gateWindowSeconds,
            boolean chainedGates
    ) {
        return new ClepsydraWaterConfig(
                2.0,
                gateWindowSeconds,
                chainedGates,
                false,
                List.of(
                        new VesselConfig("A", "Vessel A", capA, initA, targetA),
                        new VesselConfig("B", "Vessel B", capB, initB, targetB),
                        new VesselConfig("C", "Vessel C", capC, initC, targetC)
                ),
                List.of(
                        new SiphonConfig("s-ab", "A \u2192 B", "A", "B", flowRate, false),
                        new SiphonConfig("s-bc", "B \u2192 C", "B", "C", flowRate, false),
                        new SiphonConfig("s-ca", "C \u2192 A", "C", "A", flowRate, false)
                )
        );
    }

    private ClepsydraWaterConfig fourVesselSystem(
            int capA, int initA, int targetA,
            int capB, int initB, int targetB,
            int capC, int initC, int targetC,
            int capD, int initD, int targetD,
            double flowRate,
            double gateWindowSeconds,
            boolean chainedGates
    ) {
        return new ClepsydraWaterConfig(
                2.0,
                gateWindowSeconds,
                chainedGates,
                false,
                List.of(
                        new VesselConfig("A", "Vessel A", capA, initA, targetA),
                        new VesselConfig("B", "Vessel B", capB, initB, targetB),
                        new VesselConfig("C", "Vessel C", capC, initC, targetC),
                        new VesselConfig("D", "Vessel D", capD, initD, targetD)
                ),
                List.of(
                        new SiphonConfig("s-ab", "A \u2192 B", "A", "B", flowRate, false),
                        new SiphonConfig("s-bc", "B \u2192 C", "B", "C", flowRate, false),
                        new SiphonConfig("s-cd", "C \u2192 D", "C", "D", flowRate, false),
                        new SiphonConfig("s-da", "D \u2192 A", "D", "A", flowRate, false),
                        new SiphonConfig("s-bd", "B \u2192 D", "B", "D", flowRate, false)
                )
        );
    }

    private ChamberLevel buildChamberOne() {
        return new ChamberLevel(
                1,
                "Lighthouse Awakening",
                "Transfer water between both vessels and angle the brass mirror to reach the Finish Core.",
                DEFAULT_COLS,
                DEFAULT_ROWS,
                120,
                1,
                "Select the brass mirror at (5, 2) and press Space/E to aim downward, then open Siphon A \u2192 B until both vessels reach 50/100.",
                List.of(
                        new OpticalElement("c1-emit", ElementType.EMITTER, 0, 2, 0, false, false, "CYAN"),
                        new OpticalElement("c1-node-1", ElementType.RESONANCE_NODE, 3, 2, 0, false, false),
                        new OpticalElement("c1-mirror-1", ElementType.MIRROR, 5, 2, 45, false, true),
                        new OpticalElement("c1-node-2", ElementType.RESONANCE_NODE, 5, 4, 0, false, false),
                        new OpticalElement("c1-recv", ElementType.RECEIVER, 5, 5, 0, false, false, "CYAN")
                ),
                twoVesselSystem(100, 80, 50, 100, 20, 50, 8.0, 45.0, true)
        );
    }

    private ChamberLevel buildChamberTwo() {
        return new ChamberLevel(
                2,
                "Sea Fog Challenge",
                "Balance three vessels across shifting sea fog before target markers vanish into the mist.",
                DEFAULT_COLS,
                DEFAULT_ROWS,
                100,
                3,
                "Align the splitter, mirror, and AMBER prism for Gate A, then rapidly transfer water across Siphons A\u2192B, B\u2192C, and A\u2192C before sea fog hides targets.",
                List.of(
                        new OpticalElement("c2-emit", ElementType.EMITTER, 0, 1, 0, false, false, "CYAN"),
                        new OpticalElement("c2-split-1", ElementType.SPLITTER, 3, 1, 45, false, true),
                        new OpticalElement("c2-prism-1", ElementType.PRISM, 5, 1, 90, false, true, "AMBER"),
                        new OpticalElement("c2-node-1", ElementType.RESONANCE_NODE, 6, 1, 0, false, false),
                        new OpticalElement("c2-recv-gate", ElementType.RECEIVER, 7, 1, 0, false, false, "AMBER", "gate-A"),
                        new OpticalElement("c2-mirror-1", ElementType.MIRROR, 3, 4, 45, false, true),
                        new OpticalElement("c2-node-2", ElementType.RESONANCE_NODE, 5, 4, 0, false, false),
                        new OpticalElement("c2-recv", ElementType.RECEIVER, 7, 4, 0, false, false, "CYAN"),
                        new OpticalElement("c2-obs-1", ElementType.OBSTACLE, 4, 3, 0, false, false),
                        new OpticalElement("c2-obs-2", ElementType.OBSTACLE, 2, 4, 0, false, false)
                ),
                new ClepsydraWaterConfig(
                        2.0,
                        20.0,
                        false,
                        false,
                        true,
                        List.of(
                                new VesselConfig("A", "Vessel A", 120, 100, 35, 22.0),
                                new VesselConfig("B", "Vessel B", 100, 10, 55, 17.0),
                                new VesselConfig("C", "Vessel C", 100, 30, 50, 14.0)
                        ),
                        List.of(
                                new SiphonConfig("s-ab", "A \u2192 B", "A", "B", 13.0, false),
                                new SiphonConfig("s-bc", "B \u2192 C", "B", "C", 11.0, false),
                                new SiphonConfig("s-ca", "C \u2192 A", "C", "A", 13.0, false),
                                new SiphonConfig("s-ac", "A \u2192 C", "A", "C", 12.0, false)
                        )
                )
        );
    }

    private ChamberLevel buildChamberThree() {
        return new ChamberLevel(
                3,
                "Prism Chamber",
                "Refract the overhead beacon through three rotating prisms and balance three vessels to unlock every dual-condition gate.",
                9,
                DEFAULT_ROWS,
                135,
                5,
                "Rotate Splitter (4, 2) to 45\u00b0, aim the AMBER prism at (1, 2) down into G-A, flip Splitter (4, 4) to 135\u00b0, aim CYAN (4, 5) right to G-B, aim EMERALD (7, 4) up to G-C, then balance Vessels A/B/C to 45/50/45.",
                List.of(
                        new OpticalElement("c3-emit", ElementType.EMITTER, 4, 0, 90, false, false, "WHITE"),
                        new OpticalElement("c3-node-1", ElementType.RESONANCE_NODE, 4, 1, 0, false, false),
                        new OpticalElement("c3-split-1", ElementType.SPLITTER, 4, 2, 135, false, true),
                        new OpticalElement("c3-prism-amber", ElementType.PRISM, 1, 2, 270, false, true, "AMBER"),
                        new OpticalElement("c3-node-2", ElementType.RESONANCE_NODE, 1, 4, 0, false, false),
                        new OpticalElement("c3-recv-gate-a", ElementType.RECEIVER, 1, 5, 0, false, false, "AMBER", "gate-A"),
                        new OpticalElement("c3-split-2", ElementType.SPLITTER, 4, 4, 45, false, true),
                        new OpticalElement("c3-prism-cyan", ElementType.PRISM, 4, 5, 180, false, true, "CYAN"),
                        new OpticalElement("c3-node-3", ElementType.RESONANCE_NODE, 6, 5, 0, false, false),
                        new OpticalElement("c3-recv-gate-b", ElementType.RECEIVER, 8, 5, 0, false, false, "CYAN", "gate-B"),
                        new OpticalElement("c3-prism-emerald", ElementType.PRISM, 7, 4, 0, false, true, "EMERALD"),
                        new OpticalElement("c3-node-4", ElementType.RESONANCE_NODE, 7, 2, 0, false, false),
                        new OpticalElement("c3-recv-gate-c", ElementType.RECEIVER, 7, 0, 0, false, false, "EMERALD", "gate-C"),
                        new OpticalElement("c3-obs-1", ElementType.OBSTACLE, 6, 2, 0, false, false),
                        new OpticalElement("c3-obs-2", ElementType.OBSTACLE, 3, 4, 0, false, false),
                        new OpticalElement("c3-obs-3", ElementType.OBSTACLE, 2, 5, 0, false, false),
                        new OpticalElement("c3-obs-4", ElementType.OBSTACLE, 0, 3, 0, false, false)
                ),
                new ClepsydraWaterConfig(
                        2.0,
                        24.0,
                        false,
                        false,
                        false,
                        List.of(
                                new VesselConfig("A", "Vessel A", 120, 95, 45, 28.0),
                                new VesselConfig("B", "Vessel B", 100, 15, 50, 24.0),
                                new VesselConfig("C", "Vessel C", 100, 30, 45, 22.0)
                        ),
                        List.of(
                                new SiphonConfig("s-ab", "A \u2192 B", "A", "B", 10.0, false),
                                new SiphonConfig("s-bc", "B \u2192 C", "B", "C", 11.0, false),
                                new SiphonConfig("s-ca", "C \u2192 A", "C", "A", 10.0, false),
                                new SiphonConfig("s-ac", "A \u2192 C", "A", "C", 9.0, false)
                        )
                )
        );
    }

    private ChamberLevel buildChamberFour() {
        return new ChamberLevel(
                4,
                "Sunken Observatory",
                "Navigate low-visibility flooded domes using underwater switches, floating platforms, and chamber water pressure.",
                9,
                DEFAULT_ROWS,
                150,
                7,
                "Toggle switches at (1, 4) and (4, 4) to seal bubble vents, raise Pressure to 25-30 PSI to compress bubble barrier (5, 1), move Floating Platforms to (0, 1) [45\u00b0] and (3, 5) [135\u00b0], align Splitter (3, 1) [135\u00b0] & AMBER Prism (6, 1) [90\u00b0], and match Vessels 40/55/45.",
                List.of(
                        new OpticalElement("c4-emit", ElementType.EMITTER, 0, 5, 270, false, false, "CYAN"),
                        new OpticalElement("c4-bubble-1", ElementType.BUBBLE_OBSTACLE, 0, 3, 0, false, false, "CYAN", "vent-alpha"),
                        new OpticalElement("c4-switch-1", ElementType.UNDERWATER_SWITCH, 1, 4, 0, false, false, "CYAN", "vent-alpha"),
                        new OpticalElement("c4-plat-1", ElementType.FLOATING_PLATFORM, 2, 1, 45, true, true),
                        new OpticalElement("c4-split-1", ElementType.SPLITTER, 3, 1, 45, false, true),
                        new OpticalElement("c4-bubble-2", ElementType.BUBBLE_OBSTACLE, 5, 1, 0, false, false, "CYAN", "pressure-25"),
                        new OpticalElement("c4-prism-1", ElementType.PRISM, 6, 1, 270, false, true, "AMBER"),
                        new OpticalElement("c4-node-1", ElementType.RESONANCE_NODE, 6, 2, 0, false, false),
                        new OpticalElement("c4-recv-gate", ElementType.RECEIVER, 6, 3, 0, false, false, "AMBER", "gate-A"),
                        new OpticalElement("c4-node-2", ElementType.RESONANCE_NODE, 3, 3, 0, false, false),
                        new OpticalElement("c4-plat-2", ElementType.FLOATING_PLATFORM, 5, 4, 45, true, true),
                        new OpticalElement("c4-switch-2", ElementType.UNDERWATER_SWITCH, 4, 4, 0, false, false, "EMERALD", "vent-beta"),
                        new OpticalElement("c4-bubble-3", ElementType.BUBBLE_OBSTACLE, 5, 5, 0, false, false, "CYAN", "vent-beta"),
                        new OpticalElement("c4-node-3", ElementType.RESONANCE_NODE, 6, 5, 0, false, false),
                        new OpticalElement("c4-recv", ElementType.RECEIVER, 8, 5, 0, false, false, "CYAN", "gate-C"),
                        new OpticalElement("c4-obs-1", ElementType.OBSTACLE, 1, 0, 0, false, false),
                        new OpticalElement("c4-obs-2", ElementType.OBSTACLE, 2, 5, 0, false, false),
                        new OpticalElement("c4-obs-3", ElementType.OBSTACLE, 8, 2, 0, false, false)
                ),
                new ClepsydraWaterConfig(
                        2.0,
                        24.0,
                        false,
                        false,
                        false,
                        true,
                        10.0,
                        25.0,
                        30.0,
                        List.of(
                                new VesselConfig("A", "Chamber A", 120, 90, 40, 26.0),
                                new VesselConfig("B", "Chamber B", 100, 20, 55, 24.0),
                                new VesselConfig("C", "Chamber C", 100, 30, 45, 22.0)
                        ),
                        List.of(
                                new SiphonConfig("s-ab", "A \u2192 B", "A", "B", 10.0, false),
                                new SiphonConfig("s-bc", "B \u2192 C", "B", "C", 11.0, false),
                                new SiphonConfig("s-ca", "C \u2192 A", "C", "A", 10.0, false),
                                new SiphonConfig("s-ac", "A \u2192 C", "A", "C", 9.0, false)
                        )
                )
        );
    }

    private ChamberLevel buildChamberFive() {
        return new ChamberLevel(
                5,
                "Thunder Coast",
                "Synchronize unstable storm siphons, avoid crackling hazard zones, and restore timed breakers to unlock the lightning gates.",
                9,
                DEFAULT_ROWS,
                165,
                8,
                "Rotate Mirror (2,1) [135\u00b0], Splitters (2,3) [135\u00b0] & (4,3) [45\u00b0], AMBER (4,1) [0\u00b0], EMERALD (6,3) [0\u00b0], drag Lens from (0,5) AROUND hazard (1,5) to (2,5) [0\u00b0] & CYAN (4,5) [0\u00b0]; energize Timed Switches (0,3) & (8,1) and balance 50/55/40.",
                List.of(
                        new OpticalElement("c5-emit", ElementType.EMITTER, 0, 1, 0, false, false, "WHITE"),
                        new OpticalElement("c5-mirror-1", ElementType.MIRROR, 2, 1, 45, false, true),
                        new OpticalElement("c5-split-1", ElementType.SPLITTER, 2, 3, 45, false, true),
                        new OpticalElement("c5-lens-1", ElementType.FRESNEL_LENS, 0, 5, 180, true, true),
                        new OpticalElement("c5-prism-cyan", ElementType.PRISM, 4, 5, 90, false, true, "CYAN"),
                        new OpticalElement("c5-node-1", ElementType.RESONANCE_NODE, 5, 5, 0, false, false),
                        new OpticalElement("c5-recv-exit", ElementType.RECEIVER, 8, 5, 0, false, false, "CYAN", "gate-C"),
                        new OpticalElement("c5-node-2", ElementType.RESONANCE_NODE, 3, 3, 0, false, false),
                        new OpticalElement("c5-split-2", ElementType.SPLITTER, 4, 3, 135, false, true),
                        new OpticalElement("c5-prism-amber", ElementType.PRISM, 4, 1, 180, false, true, "AMBER"),
                        new OpticalElement("c5-node-3", ElementType.RESONANCE_NODE, 6, 1, 0, false, false),
                        new OpticalElement("c5-recv-gate-a", ElementType.RECEIVER, 7, 1, 0, false, false, "AMBER", "gate-A"),
                        new OpticalElement("c5-prism-emerald", ElementType.PRISM, 6, 3, 90, false, true, "EMERALD"),
                        new OpticalElement("c5-node-4", ElementType.RESONANCE_NODE, 7, 3, 0, false, false),
                        new OpticalElement("c5-recv-gate-b", ElementType.RECEIVER, 8, 3, 0, false, false, "EMERALD", "gate-B"),
                        new OpticalElement("c5-tswitch-1", ElementType.TIMED_SWITCH, 0, 3, 0, false, false, "CYAN", "circuit-alpha"),
                        new OpticalElement("c5-tswitch-2", ElementType.TIMED_SWITCH, 8, 1, 0, false, false, "AMBER", "circuit-beta"),
                        new OpticalElement("c5-hazard-1", ElementType.HAZARD_ZONE, 1, 3, 0, false, false),
                        new OpticalElement("c5-hazard-2", ElementType.HAZARD_ZONE, 1, 5, 0, false, false),
                        new OpticalElement("c5-hazard-3", ElementType.HAZARD_ZONE, 4, 4, 0, false, false),
                        new OpticalElement("c5-obs-1", ElementType.OBSTACLE, 2, 0, 0, false, false)
                ),
                new ClepsydraWaterConfig(
                        2.0,
                        24.0,
                        true,
                        false,
                        false,
                        false,
                        15.0,
                        0.0,
                        100.0,
                        true,
                        List.of(
                                new VesselConfig("A", "Surge Tank A", 120, 105, 50, 28.0),
                                new VesselConfig("B", "Surge Tank B", 100, 10, 55, 24.0),
                                new VesselConfig("C", "Surge Tank C", 100, 30, 40, 22.0)
                        ),
                        List.of(
                                new SiphonConfig("s-ab", "A \u2192 B", "A", "B", 11.0, false),
                                new SiphonConfig("s-bc", "B \u2192 C", "B", "C", 10.0, false),
                                new SiphonConfig("s-ca", "C \u2192 A", "C", "A", 11.0, false),
                                new SiphonConfig("s-ac", "A \u2192 C", "A", "C", 10.0, false)
                        )
                )
        );
    }

    private ChamberLevel buildChamberSix() {
        return new ChamberLevel(
                6,
                "Frozen Beacon",
                "Raise chamber heat to thaw ice prisms and blocked siphons, melt glacial barriers with AMBER rays, and restore water circulation.",
                9,
                DEFAULT_ROWS,
                160,
                7,
                "Heat Chamber to +10\u00b0C to thaw Ice Prisms & Ice Block (2,1). Aim Ice Prism (6,0) [90\u00b0] DOWN to melt Ice Block (6,1), flip Splitters (6,3) [45\u00b0] & (4,3) [135\u00b0], aim CYAN (4,1) [180\u00b0] & EMERALD (2,3) [90\u00b0], move Lens to (2,5) [180\u00b0], and melt siphons to balance 45/55/40.",
                List.of(
                        new OpticalElement("c6-emit", ElementType.EMITTER, 8, 0, 180, false, false, "WHITE"),
                        new OpticalElement("c6-iceprism-1", ElementType.ICE_PRISM, 6, 0, 270, false, true, "AMBER"),
                        new OpticalElement("c6-iceblock-1", ElementType.ICE_BLOCK, 6, 1, 0, false, false, "AMBER"),
                        new OpticalElement("c6-split-1", ElementType.SPLITTER, 6, 3, 135, false, true),
                        new OpticalElement("c6-node-1", ElementType.RESONANCE_NODE, 6, 4, 0, false, false),
                        new OpticalElement("c6-recv-gate-a", ElementType.RECEIVER, 6, 5, 0, false, false, "AMBER", "gate-A"),
                        new OpticalElement("c6-split-2", ElementType.SPLITTER, 4, 3, 45, false, true),
                        new OpticalElement("c6-iceprism-2", ElementType.ICE_PRISM, 4, 1, 0, false, true, "CYAN"),
                        new OpticalElement("c6-iceblock-2", ElementType.ICE_BLOCK, 2, 1, 0, false, false, "TEMP"),
                        new OpticalElement("c6-node-2", ElementType.RESONANCE_NODE, 1, 1, 0, false, false),
                        new OpticalElement("c6-recv-gate-b", ElementType.RECEIVER, 0, 1, 0, false, false, "CYAN", "gate-B"),
                        new OpticalElement("c6-iceprism-3", ElementType.ICE_PRISM, 2, 3, 180, false, true, "EMERALD"),
                        new OpticalElement("c6-node-3", ElementType.RESONANCE_NODE, 2, 4, 0, false, false),
                        new OpticalElement("c6-lens-1", ElementType.FRESNEL_LENS, 5, 4, 270, true, true),
                        new OpticalElement("c6-recv-exit", ElementType.RECEIVER, 0, 5, 0, false, false, "EMERALD", "gate-C"),
                        new OpticalElement("c6-obs-1", ElementType.OBSTACLE, 1, 3, 0, false, false),
                        new OpticalElement("c6-obs-2", ElementType.OBSTACLE, 7, 3, 0, false, false),
                        new OpticalElement("c6-obs-3", ElementType.OBSTACLE, 4, 5, 0, false, false)
                ),
                new ClepsydraWaterConfig(
                        2.0,
                        24.0,
                        true,
                        false,
                        false,
                        false,
                        15.0,
                        0.0,
                        100.0,
                        false,
                        true,
                        -10.0,
                        5.0,
                        List.of(
                                new VesselConfig("A", "Cryo Tank A", 120, 100, 45, 28.0),
                                new VesselConfig("B", "Cryo Tank B", 100, 15, 55, 24.0),
                                new VesselConfig("C", "Cryo Tank C", 100, 25, 40, 22.0)
                        ),
                        List.of(
                                new SiphonConfig("s-ab", "A \u2192 B", "A", "B", 11.0, false),
                                new SiphonConfig("s-bc", "B \u2192 C", "B", "C", 10.0, false),
                                new SiphonConfig("s-ca", "C \u2192 A", "C", "A", 11.0, false),
                                new SiphonConfig("s-ac", "A \u2192 C", "A", "C", 9.0, false)
                        )
                )
        );
    }

    private ChamberLevel buildChamberSeven() {
        return new ChamberLevel(
                7,
                "Forgotten Lighthouse",
                "Uncover hidden vessels, slice creeping vines, pull forest switches to open secret passages, and claim forgotten relics.",
                9,
                DEFAULT_ROWS,
                165,
                8,
                "Flip Env Switches (2,5) & (6,5) to open secret passages & reveal Hidden Vault C and siphons; click vine-covered optics at (4,3), (1,3), (4,0), & (7,4) to clear vines, route beams via (4,3)->(1,3)->(1,5), (4,1)->(4,0)->(1,0), and Lens (7,1)[90\u00b0]->(7,2)->(7,5), and balance 40/55/45.",
                List.of(
                        new OpticalElement("c7-emit", ElementType.EMITTER, 4, 5, 270, false, false, "WHITE"),
                        new OpticalElement("c7-split-1", ElementType.SPLITTER, 4, 3, 45, false, true, "CYAN", "vine:cut"),
                        new OpticalElement("c7-passage-1", ElementType.SECRET_PASSAGE, 3, 3, 0, false, false, "CYAN", "passage-west"),
                        new OpticalElement("c7-prism-1", ElementType.PRISM, 1, 3, 180, false, true, "AMBER", "vine:cut"),
                        new OpticalElement("c7-node-1", ElementType.RESONANCE_NODE, 1, 4, 0, false, false),
                        new OpticalElement("c7-recv-gate-a", ElementType.RECEIVER, 1, 5, 0, false, false, "AMBER", "gate-A"),
                        new OpticalElement("c7-split-2", ElementType.SPLITTER, 4, 1, 135, false, true),
                        new OpticalElement("c7-prism-2", ElementType.PRISM, 4, 0, 0, false, true, "EMERALD", "vine:cut"),
                        new OpticalElement("c7-node-2", ElementType.RESONANCE_NODE, 2, 0, 0, false, false),
                        new OpticalElement("c7-recv-gate-b", ElementType.RECEIVER, 1, 0, 0, false, false, "EMERALD", "gate-B"),
                        new OpticalElement("c7-passage-2", ElementType.SECRET_PASSAGE, 6, 1, 0, false, false, "EMERALD", "passage-east"),
                        new OpticalElement("c7-lens-1", ElementType.FRESNEL_LENS, 7, 4, 270, true, true, "CYAN", "vine:cut"),
                        new OpticalElement("c7-prism-3", ElementType.PRISM, 7, 2, 0, false, true, "CYAN"),
                        new OpticalElement("c7-recv-exit", ElementType.RECEIVER, 7, 5, 0, false, false, "CYAN", "gate-C"),
                        new OpticalElement("c7-envswitch-1", ElementType.ENV_SWITCH, 2, 5, 0, false, false, "CYAN", "passage-west"),
                        new OpticalElement("c7-envswitch-2", ElementType.ENV_SWITCH, 6, 5, 0, false, false, "EMERALD", "passage-east"),
                        new OpticalElement("c7-relic-1", ElementType.BONUS_RELIC, 0, 4, 0, false, false, "AMBER", "relic-west"),
                        new OpticalElement("c7-relic-2", ElementType.BONUS_RELIC, 8, 1, 0, false, false, "EMERALD", "relic-east"),
                        new OpticalElement("c7-obs-1", ElementType.OBSTACLE, 5, 3, 0, false, false),
                        new OpticalElement("c7-obs-2", ElementType.OBSTACLE, 3, 1, 0, false, false)
                ),
                new ClepsydraWaterConfig(
                        2.0,
                        24.0,
                        true,
                        false,
                        false,
                        false,
                        15.0,
                        0.0,
                        100.0,
                        false,
                        false,
                        15.0,
                        5.0,
                        true,
                        List.of(
                                new VesselConfig("A", "Moss Basin A", 120, 90, 40, 28.0),
                                new VesselConfig("B", "Fern Basin B", 100, 20, 55, 24.0),
                                new VesselConfig("C", "Hidden Vault C", 100, 30, 45, 22.0)
                        ),
                        List.of(
                                new SiphonConfig("s-ab", "A \u2192 B", "A", "B", 10.0, false),
                                new SiphonConfig("s-ac", "A \u2192 C (Root)", "A", "C", 9.0, false),
                                new SiphonConfig("s-bc", "B \u2192 C (Secret)", "B", "C", 11.0, false),
                                new SiphonConfig("s-ca", "C \u2192 A (Secret)", "C", "A", 10.0, false)
                        )
                )
        );
    }

    private ChamberLevel buildChamberEight() {
        return new ChamberLevel(
                8,
                "Clockwork Tower",
                "Synchronize meshed rotating gears, engage the steam water pump and clock escapement, and align timed rotating gates.",
                9,
                DEFAULT_ROWS,
                170,
                7,
                "Engage Mech Switches (0,5) [Pump] & (8,5) [Escapement], flip Splitters (1,2) [45\u00b0] & (3,2) [135\u00b0], rotate Gear (1,0) [0\u00b0] (meshing (5,2)->90\u00b0), rotate Gear (3,4) [0\u00b0] (meshing (7,4)->270\u00b0), and sync Vessels 55/45/50 with the clockwork gate sequence.",
                List.of(
                        new OpticalElement("c8-emit", ElementType.EMITTER, 0, 2, 0, false, false, "WHITE"),
                        new OpticalElement("c8-split-1", ElementType.SPLITTER, 1, 2, 135, false, true),
                        new OpticalElement("c8-gear-1", ElementType.CLOCKWORK_GEAR, 1, 0, 270, false, true, "AMBER", "train-alpha"),
                        new OpticalElement("c8-node-1", ElementType.RESONANCE_NODE, 2, 0, 0, false, false),
                        new OpticalElement("c8-recv-gate-a", ElementType.RECEIVER, 3, 0, 0, false, false, "AMBER", "gate-A"),
                        new OpticalElement("c8-split-2", ElementType.SPLITTER, 3, 2, 45, false, true),
                        new OpticalElement("c8-gear-2", ElementType.CLOCKWORK_GEAR, 5, 2, 180, false, true, "CYAN", "train-alpha"),
                        new OpticalElement("c8-node-2", ElementType.RESONANCE_NODE, 5, 3, 0, false, false),
                        new OpticalElement("c8-recv-gate-b", ElementType.RECEIVER, 5, 5, 0, false, false, "CYAN", "gate-B"),
                        new OpticalElement("c8-gear-3", ElementType.CLOCKWORK_GEAR, 3, 4, 90, false, true, "EMERALD", "train-beta"),
                        new OpticalElement("c8-node-3", ElementType.RESONANCE_NODE, 4, 4, 0, false, false),
                        new OpticalElement("c8-gear-4", ElementType.CLOCKWORK_GEAR, 7, 4, 180, false, true, "EMERALD", "train-beta"),
                        new OpticalElement("c8-node-4", ElementType.RESONANCE_NODE, 7, 3, 0, false, false),
                        new OpticalElement("c8-recv-exit", ElementType.RECEIVER, 7, 0, 0, false, false, "EMERALD", "gate-C"),
                        new OpticalElement("c8-mechswitch-1", ElementType.MECH_SWITCH, 0, 5, 0, false, false, "AMBER", "clutch-pump"),
                        new OpticalElement("c8-mechswitch-2", ElementType.MECH_SWITCH, 8, 5, 0, false, false, "CYAN", "clock-escapement"),
                        new OpticalElement("c8-obs-1", ElementType.OBSTACLE, 1, 3, 0, false, false),
                        new OpticalElement("c8-obs-2", ElementType.OBSTACLE, 3, 1, 0, false, false)
                ),
                new ClepsydraWaterConfig(
                        2.0,
                        26.0,
                        true,
                        false,
                        false,
                        false,
                        15.0,
                        0.0,
                        100.0,
                        false,
                        false,
                        15.0,
                        5.0,
                        false,
                        true,
                        List.of(
                                new VesselConfig("A", "Boiler Vessel A", 120, 100, 55, 28.0),
                                new VesselConfig("B", "Piston Vessel B", 100, 15, 45, 24.0),
                                new VesselConfig("C", "Pendulum Vessel C", 100, 35, 50, 22.0)
                        ),
                        List.of(
                                new SiphonConfig("s-ab", "A \u2192 B (Pump)", "A", "B", 11.0, false),
                                new SiphonConfig("s-bc", "B \u2192 C (Pump)", "B", "C", 10.0, false),
                                new SiphonConfig("s-ca", "C \u2192 A (Pump)", "C", "A", 11.0, false),
                                new SiphonConfig("s-ac", "A \u2192 C (Aux)", "A", "C", 9.0, false)
                        )
                )
        );
    }

    private ChamberLevel buildChamberNine() {
        return new ChamberLevel(
                9,
                "Floating Beacon",
                "Invert gravity across levitating sky islands to reverse siphon flow, unlock Gravity Zones, and align three vertical prism paths.",
                9,
                DEFAULT_ROWS,
                170,
                8,
                "Use DOWN (\u2193) Gravity for s-ab & s-ac, then invert to UP (\u2191) Gravity (click Gravity Zone or Invert button) so s-bc & s-ca work, Gravity Zones clear, and Gravity Gates open. Flip Splitters (4,2)[45\u00b0] & (4,4)[135\u00b0], Suspended Platforms (1,2)[45\u00b0] & (7,4)[45\u00b0], and move Prisms to (1,4)[90\u00b0], (4,5)[0\u00b0], (7,2)[270\u00b0].",
                List.of(
                        new OpticalElement("c9-emit", ElementType.EMITTER, 4, 0, 90, false, false, "WHITE"),
                        new OpticalElement("c9-gravzone-1", ElementType.GRAVITY_ZONE, 4, 1, 0, false, false, "CYAN"),
                        new OpticalElement("c9-split-1", ElementType.SPLITTER, 4, 2, 135, false, true),
                        new OpticalElement("c9-susp-1", ElementType.SUSPENDED_PLATFORM, 1, 2, 135, false, true),
                        new OpticalElement("c9-node-1", ElementType.RESONANCE_NODE, 1, 3, 0, false, false),
                        new OpticalElement("c9-mprism-1", ElementType.MOVING_PRISM, 0, 4, 180, true, true, "AMBER"),
                        new OpticalElement("c9-recv-gate-a", ElementType.RECEIVER, 1, 5, 0, false, false, "AMBER", "gate-A"),
                        new OpticalElement("c9-split-2", ElementType.SPLITTER, 4, 4, 45, false, true),
                        new OpticalElement("c9-mprism-2", ElementType.MOVING_PRISM, 3, 5, 180, true, true, "CYAN"),
                        new OpticalElement("c9-node-2", ElementType.RESONANCE_NODE, 5, 5, 0, false, false),
                        new OpticalElement("c9-recv-gate-b", ElementType.RECEIVER, 7, 5, 0, false, false, "CYAN", "gate-B"),
                        new OpticalElement("c9-gravzone-2", ElementType.GRAVITY_ZONE, 6, 4, 0, false, false, "EMERALD"),
                        new OpticalElement("c9-susp-3", ElementType.SUSPENDED_PLATFORM, 7, 4, 135, false, true),
                        new OpticalElement("c9-node-3", ElementType.RESONANCE_NODE, 7, 3, 0, false, false),
                        new OpticalElement("c9-mprism-3", ElementType.MOVING_PRISM, 8, 2, 0, true, true, "EMERALD"),
                        new OpticalElement("c9-node-4", ElementType.RESONANCE_NODE, 7, 1, 0, false, false),
                        new OpticalElement("c9-recv-exit", ElementType.RECEIVER, 7, 0, 0, false, false, "EMERALD", "gate-C"),
                        new OpticalElement("c9-obs-1", ElementType.OBSTACLE, 2, 1, 0, false, false),
                        new OpticalElement("c9-obs-2", ElementType.OBSTACLE, 3, 4, 0, false, false),
                        new OpticalElement("c9-obs-3", ElementType.OBSTACLE, 5, 2, 0, false, false)
                ),
                new ClepsydraWaterConfig(
                        2.0,
                        25.0,
                        false,
                        false,
                        false,
                        false,
                        15.0,
                        0.0,
                        100.0,
                        false,
                        false,
                        15.0,
                        5.0,
                        false,
                        false,
                        true,
                        List.of(
                                new VesselConfig("A", "Sky Island A", 120, 105, 45, 28.0),
                                new VesselConfig("B", "Cloud Basin B", 100, 15, 50, 24.0),
                                new VesselConfig("C", "Zenith Vault C", 100, 30, 55, 22.0)
                        ),
                        List.of(
                                new SiphonConfig("s-ab", "A \u2192 B (\u2193Grav)", "A", "B", 11.0, false),
                                new SiphonConfig("s-ac", "A \u2192 C (\u2193Grav)", "A", "C", 10.0, false),
                                new SiphonConfig("s-bc", "B \u2192 C (\u2191Anti)", "B", "C", 11.0, false),
                                new SiphonConfig("s-ca", "C \u2192 A (\u2191Anti)", "C", "A", 10.0, false)
                        )
                )
        );
    }

    private ChamberLevel buildChamberTen() {
        return new ChamberLevel(
                10,
                "Phantom Tides",
                "Distinguish phantom mirages from hidden truth optics with lighthouse beams, time disappearing platforms, and expose illusion vessels.",
                9,
                DEFAULT_ROWS,
                175,
                8,
                "Ignore Mirage reflectors (1,4)/(3,5)/(6,5) and Mirage Tank X. Split UP at (1,3)[45\u00b0] & (3,3)[45\u00b0] to reveal Hidden Optic (1,1)->0\u00b0 [AMBER], place Lens at (3,0)[0\u00b0]->CYAN (5,0)[0\u00b0], time Vanishing Platform (6,3)[45\u00b0] to reveal Hidden Optic (6,2)->0\u00b0 [EMERALD] -> Exit (8,2), exposing true Targets 40/55/45.",
                List.of(
                        new OpticalElement("c10-emit", ElementType.EMITTER, 0, 3, 0, false, false, "WHITE"),
                        new OpticalElement("c10-split-1", ElementType.SPLITTER, 1, 3, 135, false, true),
                        new OpticalElement("c10-mirage-1", ElementType.PHANTOM_ILLUSION, 1, 4, 45, false, false),
                        new OpticalElement("c10-hidden-1", ElementType.HIDDEN_OPTIC, 1, 1, 180, false, true, "AMBER"),
                        new OpticalElement("c10-node-1", ElementType.RESONANCE_NODE, 2, 1, 0, false, false),
                        new OpticalElement("c10-recv-gate-a", ElementType.RECEIVER, 4, 1, 0, false, false, "AMBER", "gate-A"),
                        new OpticalElement("c10-split-2", ElementType.SPLITTER, 3, 3, 135, false, true),
                        new OpticalElement("c10-mirage-2", ElementType.PHANTOM_ILLUSION, 3, 5, 135, false, false),
                        new OpticalElement("c10-lens-1", ElementType.FRESNEL_LENS, 0, 5, 90, true, true),
                        new OpticalElement("c10-prism-cyan", ElementType.PRISM, 5, 0, 270, false, true, "CYAN"),
                        new OpticalElement("c10-node-2", ElementType.RESONANCE_NODE, 6, 0, 0, false, false),
                        new OpticalElement("c10-recv-gate-b", ElementType.RECEIVER, 8, 0, 0, false, false, "CYAN", "gate-B"),
                        new OpticalElement("c10-vanish-1", ElementType.VANISHING_PLATFORM, 6, 3, 135, false, true),
                        new OpticalElement("c10-hidden-2", ElementType.HIDDEN_OPTIC, 6, 2, 180, false, true, "EMERALD"),
                        new OpticalElement("c10-node-3", ElementType.RESONANCE_NODE, 7, 2, 0, false, false),
                        new OpticalElement("c10-recv-exit", ElementType.RECEIVER, 8, 2, 0, false, false, "EMERALD", "gate-C"),
                        new OpticalElement("c10-mirage-3", ElementType.PHANTOM_ILLUSION, 6, 5, 45, false, false),
                        new OpticalElement("c10-obs-1", ElementType.OBSTACLE, 5, 2, 0, false, false),
                        new OpticalElement("c10-obs-2", ElementType.OBSTACLE, 7, 4, 0, false, false)
                ),
                new ClepsydraWaterConfig(
                        2.0,
                        26.0,
                        true,
                        false,
                        false,
                        false,
                        15.0,
                        0.0,
                        100.0,
                        false,
                        false,
                        15.0,
                        5.0,
                        false,
                        false,
                        false,
                        true,
                        List.of(
                                new VesselConfig("A", "Spectral Tank A", 120, 85, 40, 28.0),
                                new VesselConfig("B", "Spectral Tank B", 100, 15, 55, 24.0),
                                new VesselConfig("C", "Spectral Tank C", 100, 40, 45, 22.0),
                                new VesselConfig("X", "Mirage Vault X", 100, 50, 50, 25.0)
                        ),
                        List.of(
                                new SiphonConfig("s-ab", "A \u2192 B", "A", "B", 11.0, false),
                                new SiphonConfig("s-bc", "B \u2192 C", "B", "C", 10.0, false),
                                new SiphonConfig("s-ca", "C \u2192 A", "C", "A", 11.0, false),
                                new SiphonConfig("s-ax", "A \u2192 X (Mirage)", "A", "X", 8.0, false)
                        )
                )
        );
    }

    private ChamberLevel buildChamberEleven() {
        return new ChamberLevel(
                11,
                "Inferno Lighthouse",
                "Cool overheated magma vessels, vent volatile volcanic pressure spikes, and power the steam gates before boil-off.",
                9,
                DEFAULT_ROWS,
                180,
                7,
                "Split DOWN at (2,0)[135\u00b0] & (4,0)[135\u00b0]; aim AMBER (2,2)[90\u00b0] -> Mirror (2,4)[135\u00b0] -> Gate B; place Lens (4,2)[0\u00b0] -> CYAN (5,2)[0\u00b0] across Cooling Valve (6,2) -> Gate A; aim EMERALD (7,0)[90\u00b0] across Cooling Valve (7,4) -> Gate D. Use Cooling Valves & Vent Steam to hold 45-80\u00b0C & <=34 PSI while matching 40/60/50/50.",
                List.of(
                        new OpticalElement("c11-emit", ElementType.EMITTER, 0, 0, 0, false, false, "WHITE"),
                        new OpticalElement("c11-split-1", ElementType.SPLITTER, 2, 0, 45, false, true),
                        new OpticalElement("c11-prism-1", ElementType.PRISM, 2, 2, 180, false, true, "AMBER"),
                        new OpticalElement("c11-node-1", ElementType.RESONANCE_NODE, 2, 3, 0, false, false),
                        new OpticalElement("c11-mirror-1", ElementType.MIRROR, 2, 4, 45, false, true),
                        new OpticalElement("c11-node-2", ElementType.RESONANCE_NODE, 3, 4, 0, false, false),
                        new OpticalElement("c11-recv-gate-b", ElementType.RECEIVER, 5, 4, 0, false, false, "AMBER", "gate-B"),
                        new OpticalElement("c11-split-2", ElementType.SPLITTER, 4, 0, 45, false, true),
                        new OpticalElement("c11-lens-1", ElementType.FRESNEL_LENS, 0, 5, 270, true, true),
                        new OpticalElement("c11-prism-cyan", ElementType.PRISM, 5, 2, 90, false, true, "CYAN"),
                        new OpticalElement("c11-cool-1", ElementType.COOLING_VALVE, 6, 2, 0, false, false, "CYAN", "cool-ab"),
                        new OpticalElement("c11-node-3", ElementType.RESONANCE_NODE, 7, 2, 0, false, false),
                        new OpticalElement("c11-recv-gate-a", ElementType.RECEIVER, 8, 2, 0, false, false, "CYAN", "gate-A"),
                        new OpticalElement("c11-node-4", ElementType.RESONANCE_NODE, 6, 0, 0, false, false),
                        new OpticalElement("c11-prism-2", ElementType.PRISM, 7, 0, 270, false, true, "EMERALD"),
                        new OpticalElement("c11-cool-2", ElementType.COOLING_VALVE, 7, 4, 0, false, false, "EMERALD", "cool-cd"),
                        new OpticalElement("c11-recv-exit", ElementType.RECEIVER, 7, 5, 0, false, false, "EMERALD", "gate-D"),
                        new OpticalElement("c11-obs-1", ElementType.OBSTACLE, 1, 2, 0, false, false),
                        new OpticalElement("c11-obs-2", ElementType.OBSTACLE, 1, 4, 0, false, false)
                ),
                new ClepsydraWaterConfig(
                        2.0,
                        25.0,
                        true,
                        false,
                        false,
                        false,
                        22.0,
                        14.0,
                        34.0,
                        false,
                        false,
                        82.0,
                        80.0,
                        false,
                        false,
                        false,
                        false,
                        true,
                        List.of(
                                new VesselConfig("A", "Magma Tank A", 120, 100, 40, 28.0),
                                new VesselConfig("B", "Magma Tank B", 100, 20, 60, 25.0),
                                new VesselConfig("C", "Magma Tank C", 100, 30, 50, 24.0),
                                new VesselConfig("D", "Magma Tank D", 120, 50, 50, 22.0)
                        ),
                        List.of(
                                new SiphonConfig("s-ab", "A \u2192 B", "A", "B", 12.0, false),
                                new SiphonConfig("s-bc", "B \u2192 C", "B", "C", 12.0, false),
                                new SiphonConfig("s-cd", "C \u2192 D", "C", "D", 12.0, false),
                                new SiphonConfig("s-da", "D \u2192 A", "D", "A", 12.0, false),
                                new SiphonConfig("s-bd", "B \u2192 D", "B", "D", 12.0, false)
                        )
                )
        );
    }

    private ChamberLevel buildChamberTwelve() {
        return new ChamberLevel(
                12,
                "Cosmic Refraction",
                "Bend distorted starlight through unusual gravity wells and lock rotating cosmic receivers across three stages.",
                9,
                DEFAULT_ROWS,
                210,
                9,
                "Stage 1 (Pull \u2193): Split (2,3)[135\u00b0] -> bend Distortion Lens (2,5)[0\u00b0] right -> align CYAN Rotating Receiver (8,5)[0\u00b0] & match Vessels A/B (50/70). Stage 2 (Zero-G \u2191): Flip Gravity Zone (4,2) \u2191, split (4,3)[45\u00b0], place AMBER Prism (4,0)[0\u00b0] -> AMBER Receiver (7,0)[0\u00b0], and EMERALD Prism (6,3)[270\u00b0] -> Distortion Lens (6,1)[0\u00b0] -> EMERALD Receiver (8,1)[0\u00b0] while balancing C/D (50/50).",
                List.of(
                        new OpticalElement("c12-emit", ElementType.EMITTER, 0, 3, 0, false, false, "CYAN"),
                        new OpticalElement("c12-node-1", ElementType.RESONANCE_NODE, 1, 3, 0, false, false),
                        new OpticalElement("c12-split-1", ElementType.SPLITTER, 2, 3, 45, false, true),
                        new OpticalElement("c12-distort-1", ElementType.DISTORTION_LENS, 2, 5, 180, false, true, "CYAN"),
                        new OpticalElement("c12-node-3", ElementType.RESONANCE_NODE, 6, 5, 0, false, false),
                        new OpticalElement("c12-rrecv-b", ElementType.ROTATING_RECEIVER, 8, 5, 90, false, true, "CYAN", "gate-B"),
                        new OpticalElement("c12-split-2", ElementType.SPLITTER, 4, 3, 135, false, true),
                        new OpticalElement("c12-gzone-1", ElementType.GRAVITY_ZONE, 4, 2, 0, false, false),
                        new OpticalElement("c12-node-2", ElementType.RESONANCE_NODE, 4, 1, 0, false, false),
                        new OpticalElement("c12-mprism-1", ElementType.MOVING_PRISM, 2, 0, 180, true, true, "AMBER"),
                        new OpticalElement("c12-rrecv-c", ElementType.ROTATING_RECEIVER, 7, 0, 180, false, true, "AMBER", "gate-C"),
                        new OpticalElement("c12-mprism-2", ElementType.MOVING_PRISM, 5, 1, 90, true, true, "EMERALD"),
                        new OpticalElement("c12-distort-2", ElementType.DISTORTION_LENS, 6, 1, 270, false, true, "EMERALD"),
                        new OpticalElement("c12-rrecv-d", ElementType.ROTATING_RECEIVER, 8, 1, 90, false, true, "EMERALD", "gate-D"),
                        new OpticalElement("c12-obs-1", ElementType.OBSTACLE, 0, 1, 0, false, false),
                        new OpticalElement("c12-obs-2", ElementType.OBSTACLE, 7, 3, 0, false, false),
                        new OpticalElement("c12-obs-3", ElementType.OBSTACLE, 1, 5, 0, false, false)
                ),
                new ClepsydraWaterConfig(
                        2.0,
                        28.0,
                        true,
                        false,
                        false,
                        false,
                        15.0,
                        0.0,
                        100.0,
                        false,
                        false,
                        15.0,
                        5.0,
                        false,
                        false,
                        false,
                        false,
                        false,
                        true,
                        List.of(
                                new VesselConfig("A", "Nebula Vat A", 120, 100, 50, 30.0),
                                new VesselConfig("B", "Pulsar Tank B", 120, 40, 70, 28.0),
                                new VesselConfig("C", "Quasar Flask C", 100, 30, 50, 26.0),
                                new VesselConfig("D", "Void Core D", 120, 50, 50, 24.0)
                        ),
                        List.of(
                                new SiphonConfig("s-ab", "A \u2192 B (Pull)", "A", "B", 12.0, false),
                                new SiphonConfig("s-bc", "B \u2192 C (Pull)", "B", "C", 11.0, false),
                                new SiphonConfig("s-cd", "C \u2192 D (Zero-G)", "C", "D", 11.0, false),
                                new SiphonConfig("s-da", "D \u2192 A (Zero-G)", "D", "A", 11.0, false),
                                new SiphonConfig("s-ac", "A \u2192 C (Warp)", "A", "C", 10.0, false),
                                new SiphonConfig("s-bd", "B \u2192 D (Zero-G)", "B", "D", 10.0, false)
                        )
                )
        );
    }

    private ChamberLevel buildChamberThirteen() {
        return new ChamberLevel(
                13,
                "Abyssal Labyrinth",
                "Navigate pitch-black flooded vaults, unlock hidden siphons & bulkheads, set deep-sea pressure to 25-35 PSI, and escape the labyrinth.",
                11,
                7,
                220,
                9,
                "Flip West Bulkhead (1,5) to open (3,2) & reveal hidden siphons; reflect (2,1)[135\u00b0] -> split (2,2)[135\u00b0] across (3,2) -> split (5,2)[45\u00b0] -> AMBER (5,1)[0\u00b0] across East Switch (7,1) [toggle ON] -> Bubble Vent (8,1) [>=25 PSI] -> Receiver C. Move Platform (0,4) to (2,5)[135\u00b0] -> split (5,5)[45\u00b0] -> Gate B (5,4) & EMERALD (7,5)[0\u00b0] through Exit Bulkhead (8,5) -> Exit Receiver (10,5). Match 40/60/60/60 at 25-35 PSI.",
                List.of(
                        new OpticalElement("c13-emit", ElementType.EMITTER, 0, 1, 0, false, false, "CYAN"),
                        new OpticalElement("c13-node-1", ElementType.RESONANCE_NODE, 1, 1, 0, false, false),
                        new OpticalElement("c13-mirror-1", ElementType.MIRROR, 2, 1, 45, false, true),
                        new OpticalElement("c13-split-1", ElementType.SPLITTER, 2, 2, 45, false, true),
                        new OpticalElement("c13-pass-north", ElementType.SECRET_PASSAGE, 3, 2, 0, false, false, "CYAN", "bulkhead-west"),
                        new OpticalElement("c13-split-2", ElementType.SPLITTER, 5, 2, 135, false, true),
                        new OpticalElement("c13-recv-a", ElementType.RECEIVER, 7, 2, 0, false, false, "CYAN", "gate-A"),
                        new OpticalElement("c13-prism-amber", ElementType.PRISM, 5, 1, 270, false, true, "AMBER"),
                        new OpticalElement("c13-node-2", ElementType.RESONANCE_NODE, 6, 1, 0, false, false),
                        new OpticalElement("c13-sw-east", ElementType.UNDERWATER_SWITCH, 7, 1, 0, false, false, "EMERALD", "bulkhead-east"),
                        new OpticalElement("c13-bubble-exit", ElementType.BUBBLE_OBSTACLE, 8, 1, 0, false, false, "CYAN", "pressure-25"),
                        new OpticalElement("c13-node-3", ElementType.RESONANCE_NODE, 9, 1, 0, false, false),
                        new OpticalElement("c13-recv-c", ElementType.RECEIVER, 10, 1, 0, false, false, "AMBER", "gate-C"),
                        new OpticalElement("c13-node-4", ElementType.RESONANCE_NODE, 2, 4, 0, false, false),
                        new OpticalElement("c13-plat-1", ElementType.FLOATING_PLATFORM, 0, 4, 45, true, true),
                        new OpticalElement("c13-sw-west", ElementType.UNDERWATER_SWITCH, 1, 5, 0, false, false, "CYAN", "bulkhead-west"),
                        new OpticalElement("c13-bubble-south", ElementType.BUBBLE_OBSTACLE, 4, 5, 0, false, false, "CYAN", "bulkhead-west"),
                        new OpticalElement("c13-split-3", ElementType.SPLITTER, 5, 5, 135, false, true),
                        new OpticalElement("c13-recv-b", ElementType.RECEIVER, 5, 4, 0, false, false, "CYAN", "gate-B"),
                        new OpticalElement("c13-prism-emerald", ElementType.PRISM, 7, 5, 90, false, true, "EMERALD"),
                        new OpticalElement("c13-pass-exit", ElementType.SECRET_PASSAGE, 8, 5, 0, false, false, "EMERALD", "bulkhead-east"),
                        new OpticalElement("c13-node-5", ElementType.RESONANCE_NODE, 9, 5, 0, false, false),
                        new OpticalElement("c13-recv-exit", ElementType.RECEIVER, 10, 5, 0, false, false, "EMERALD", "gate-D"),
                        new OpticalElement("c13-relic-1", ElementType.BONUS_RELIC, 6, 6, 0, false, false, "AMBER"),
                        // Labyrinth Dividing Chamber Walls
                        new OpticalElement("c13-wall-w1", ElementType.OBSTACLE, 3, 0, 0, false, false),
                        new OpticalElement("c13-wall-w2", ElementType.OBSTACLE, 3, 1, 0, false, false),
                        new OpticalElement("c13-wall-w3", ElementType.OBSTACLE, 3, 3, 0, false, false),
                        new OpticalElement("c13-wall-w4", ElementType.OBSTACLE, 3, 4, 0, false, false),
                        new OpticalElement("c13-wall-w5", ElementType.OBSTACLE, 3, 6, 0, false, false),
                        new OpticalElement("c13-wall-m1", ElementType.OBSTACLE, 4, 3, 0, false, false),
                        new OpticalElement("c13-wall-m2", ElementType.OBSTACLE, 6, 3, 0, false, false),
                        new OpticalElement("c13-wall-m3", ElementType.OBSTACLE, 7, 3, 0, false, false),
                        new OpticalElement("c13-wall-e1", ElementType.OBSTACLE, 8, 0, 0, false, false),
                        new OpticalElement("c13-wall-e2", ElementType.OBSTACLE, 8, 2, 0, false, false),
                        new OpticalElement("c13-wall-e3", ElementType.OBSTACLE, 8, 3, 0, false, false),
                        new OpticalElement("c13-wall-e4", ElementType.OBSTACLE, 8, 4, 0, false, false),
                        new OpticalElement("c13-wall-e5", ElementType.OBSTACLE, 8, 6, 0, false, false)
                ),
                new ClepsydraWaterConfig(
                        2.0,
                        28.0,
                        true,
                        false,
                        false,
                        true,
                        10.0,
                        25.0,
                        35.0,
                        false,
                        false,
                        15.0,
                        5.0,
                        false,
                        false,
                        false,
                        false,
                        false,
                        false,
                        true,
                        List.of(
                                new VesselConfig("A", "Airlock Tank A", 120, 100, 40, 32.0),
                                new VesselConfig("B", "Vault Vessel B", 120, 40, 60, 30.0),
                                new VesselConfig("C", "Trench Cistern C", 100, 30, 60, 28.0),
                                new VesselConfig("D", "Abyssal Core D", 120, 50, 60, 26.0)
                        ),
                        List.of(
                                new SiphonConfig("s-ab", "A \u2192 B", "A", "B", 12.0, false),
                                new SiphonConfig("s-ac", "A \u2192 C", "A", "C", 11.0, false),
                                new SiphonConfig("s-bc", "B \u2192 C (Hidden)", "B", "C", 11.0, false),
                                new SiphonConfig("s-bd", "B \u2192 D (Hidden)", "B", "D", 11.0, false),
                                new SiphonConfig("s-cd", "C \u2192 D (Hidden)", "C", "D", 10.0, false),
                                new SiphonConfig("s-da", "D \u2192 A (Hidden)", "D", "A", 10.0, false)
                        )
                )
        );
    }

    private ChamberLevel buildChamberFourteen() {
        return new ChamberLevel(
                14,
                "Eternal Storm",
                "Engage clockwork pumps & meshed gears, stabilize storm-tossed breakers through sea fog, and time the four electrical gates.",
                10,
                6,
                220,
                10,
                "Engage Mechanical Switches (0,5) & (9,5) + Timed Breakers (0,4) & (9,0); split DOWN at (2,2)[135\u00b0] -> click Gear (2,4)[+1 step -> 0\u00b0] (which counter-rotates Gear (6,2) -> 0\u00b0!), place Lens (4,4)[0\u00b0] -> Gate B; split UP at (4,2)[45\u00b0] -> CYAN Prism (4,0)[0\u00b0] -> Gate C & Gear (6,2)[0\u00b0] -> Gate D while matching 40/60/70/50.",
                List.of(
                        new OpticalElement("c14-emit", ElementType.EMITTER, 0, 2, 0, false, false, "WHITE"),
                        new OpticalElement("c14-node-1", ElementType.RESONANCE_NODE, 1, 2, 0, false, false),
                        new OpticalElement("c14-split-1", ElementType.SPLITTER, 2, 2, 45, false, true),
                        new OpticalElement("c14-gear-1", ElementType.CLOCKWORK_GEAR, 2, 4, 270, false, true, "AMBER", "train-alpha"),
                        new OpticalElement("c14-lens-1", ElementType.FRESNEL_LENS, 1, 4, 180, true, true),
                        new OpticalElement("c14-node-3", ElementType.RESONANCE_NODE, 6, 4, 0, false, false),
                        new OpticalElement("c14-recv-b", ElementType.RECEIVER, 9, 4, 0, false, false, "AMBER", "gate-B"),
                        new OpticalElement("c14-split-2", ElementType.SPLITTER, 4, 2, 135, false, true),
                        new OpticalElement("c14-node-2", ElementType.RESONANCE_NODE, 4, 1, 0, false, false),
                        new OpticalElement("c14-prism-1", ElementType.PRISM, 4, 0, 270, false, true, "CYAN"),
                        new OpticalElement("c14-recv-c", ElementType.RECEIVER, 7, 0, 0, false, false, "CYAN", "gate-C"),
                        new OpticalElement("c14-gear-2", ElementType.CLOCKWORK_GEAR, 6, 2, 90, false, true, "EMERALD", "train-alpha"),
                        new OpticalElement("c14-node-4", ElementType.RESONANCE_NODE, 8, 2, 0, false, false),
                        new OpticalElement("c14-recv-d", ElementType.RECEIVER, 9, 2, 0, false, false, "EMERALD", "gate-D"),
                        new OpticalElement("c14-tswitch-1", ElementType.TIMED_SWITCH, 0, 4, 0, false, false, "CYAN", "circuit-alpha"),
                        new OpticalElement("c14-tswitch-2", ElementType.TIMED_SWITCH, 9, 0, 0, false, false, "AMBER", "circuit-beta"),
                        new OpticalElement("c14-mswitch-1", ElementType.MECH_SWITCH, 0, 5, 0, false, false, "AMBER", "clutch-pump"),
                        new OpticalElement("c14-mswitch-2", ElementType.MECH_SWITCH, 9, 5, 0, false, false, "CYAN", "clock-escapement"),
                        new OpticalElement("c14-haz-1", ElementType.HAZARD_ZONE, 3, 3, 0, false, false),
                        new OpticalElement("c14-haz-2", ElementType.HAZARD_ZONE, 7, 3, 0, false, false),
                        new OpticalElement("c14-obs-1", ElementType.OBSTACLE, 1, 0, 0, false, false),
                        new OpticalElement("c14-obs-2", ElementType.OBSTACLE, 5, 3, 0, false, false)
                ),
                new ClepsydraWaterConfig(
                        2.0,
                        28.0,
                        true,
                        false,
                        true,
                        false,
                        15.0,
                        0.0,
                        100.0,
                        true,
                        false,
                        15.0,
                        5.0,
                        false,
                        true,
                        false,
                        false,
                        false,
                        false,
                        false,
                        false,
                        List.of(
                                new VesselConfig("A", "Storm Vat A", 120, 100, 40, 30.0),
                                new VesselConfig("B", "Breaker Tank B", 120, 40, 60, 28.0),
                                new VesselConfig("C", "Surge Cistern C", 120, 30, 70, 26.0),
                                new VesselConfig("D", "Eye Core D", 120, 50, 50, 24.0)
                        ),
                        List.of(
                                new SiphonConfig("s-ab", "A \u2192 B (Storm)", "A", "B", 13.0, false),
                                new SiphonConfig("s-bc", "B \u2192 C (Clock)", "B", "C", 12.0, false),
                                new SiphonConfig("s-cd", "C \u2192 D (Storm)", "C", "D", 11.0, false),
                                new SiphonConfig("s-da", "D \u2192 A (Clock)", "D", "A", 11.0, false),
                                new SiphonConfig("s-ac", "A \u2192 C (Bypass)", "A", "C", 11.0, false),
                                new SiphonConfig("s-bd", "B \u2192 D (Overflow)", "B", "D", 10.0, false)
                        )
                )
        );
    }

    private ChamberLevel buildChamberFifteen() {
        return new ChamberLevel(
                15,
                "The Final Beacon",
                "Ignite the Central Sovereign Beacon, unify distorted starlight, rotating receivers, and interconnected water vaults to awaken the Coast!",
                11,
                7,
                240,
                11,
                "Activate Seal Switch (1,5) & Breaker (6,3); tune Distortion Lens (3,3)[0\u00b0] -> ignite & align Central Beacon (5,3)[0\u00b0]; move AMBER Prism to (5,1)[0\u00b0] -> Receiver B (9,1)[0\u00b0]; split (5,5)[135\u00b0] -> EMERALD Prism (7,5)[0\u00b0] -> Receiver D (10,5)[0\u00b0] & Mirror (5,6)[45\u00b0] -> Gate C (2,6). Balance 50/70/60/60.",
                List.of(
                        new OpticalElement("c15-emit", ElementType.EMITTER, 0, 3, 0, false, false, "WHITE"),
                        new OpticalElement("c15-node-1", ElementType.RESONANCE_NODE, 1, 3, 0, false, false),
                        new OpticalElement("c15-pass-entry", ElementType.SECRET_PASSAGE, 2, 3, 0, false, false, "CYAN", "beacon-seal"),
                        new OpticalElement("c15-distort", ElementType.DISTORTION_LENS, 3, 3, 90, false, true, "CYAN"),
                        new OpticalElement("c15-beacon", ElementType.CENTRAL_BEACON, 5, 3, 90, false, true, "CYAN"),
                        new OpticalElement("c15-node-2", ElementType.RESONANCE_NODE, 5, 2, 0, false, false),
                        new OpticalElement("c15-mprism-1", ElementType.MOVING_PRISM, 3, 1, 180, true, true, "AMBER"),
                        new OpticalElement("c15-node-3", ElementType.RESONANCE_NODE, 7, 1, 0, false, false),
                        new OpticalElement("c15-recv-b", ElementType.ROTATING_RECEIVER, 9, 1, 90, false, true, "AMBER", "gate-B"),
                        new OpticalElement("c15-sw-circuit", ElementType.TIMED_SWITCH, 6, 3, 0, false, false, "CYAN", "circuit-alpha"),
                        new OpticalElement("c15-node-4", ElementType.RESONANCE_NODE, 8, 3, 0, false, false),
                        new OpticalElement("c15-recv-a", ElementType.RECEIVER, 10, 3, 0, false, false, "CYAN", "gate-A"),
                        new OpticalElement("c15-split-south", ElementType.SPLITTER, 5, 5, 45, false, true),
                        new OpticalElement("c15-prism-emerald", ElementType.PRISM, 7, 5, 180, false, true, "EMERALD"),
                        new OpticalElement("c15-node-5", ElementType.RESONANCE_NODE, 8, 5, 0, false, false),
                        new OpticalElement("c15-relic", ElementType.BONUS_RELIC, 9, 5, 0, false, false, "AMBER"),
                        new OpticalElement("c15-recv-d", ElementType.ROTATING_RECEIVER, 10, 5, 270, false, true, "EMERALD", "gate-D"),
                        new OpticalElement("c15-mirror-sw", ElementType.MIRROR, 5, 6, 135, false, true),
                        new OpticalElement("c15-recv-c", ElementType.RECEIVER, 2, 6, 0, false, false, "CYAN", "gate-C"),
                        new OpticalElement("c15-envswitch", ElementType.ENV_SWITCH, 1, 5, 0, false, false, "CYAN", "beacon-seal"),
                        new OpticalElement("c15-obs-1", ElementType.OBSTACLE, 2, 1, 0, false, false),
                        new OpticalElement("c15-obs-2", ElementType.OBSTACLE, 2, 5, 0, false, false),
                        new OpticalElement("c15-obs-3", ElementType.OBSTACLE, 8, 0, 0, false, false),
                        new OpticalElement("c15-obs-4", ElementType.OBSTACLE, 8, 6, 0, false, false)
                ),
                new ClepsydraWaterConfig(
                        2.0,
                        28.0,
                        true,
                        false,
                        false,
                        false,
                        15.0,
                        0.0,
                        100.0,
                        false,
                        false,
                        15.0,
                        5.0,
                        false,
                        false,
                        false,
                        false,
                        false,
                        false,
                        false,
                        true,
                        List.of(
                                new VesselConfig("A", "Dawn Chamber A", 140, 110, 50, 32.0),
                                new VesselConfig("B", "Tide Basin B", 120, 30, 70, 30.0),
                                new VesselConfig("C", "Prism Vault C", 120, 40, 60, 28.0),
                                new VesselConfig("D", "Sovereign Core D", 120, 60, 60, 26.0)
                        ),
                        List.of(
                                new SiphonConfig("s-ab", "A \u2192 B", "A", "B", 13.0, false),
                                new SiphonConfig("s-bc", "B \u2192 C", "B", "C", 12.0, false),
                                new SiphonConfig("s-cd", "C \u2192 D", "C", "D", 12.0, false),
                                new SiphonConfig("s-da", "D \u2192 A", "D", "A", 12.0, false),
                                new SiphonConfig("s-ac", "A \u2192 C", "A", "C", 11.0, false),
                                new SiphonConfig("s-bd", "B \u2192 D", "B", "D", 11.0, false)
                        )
                )
        );
    }
}
