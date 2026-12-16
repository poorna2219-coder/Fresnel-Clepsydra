package com.game.fresnel;

import com.game.fresnel.model.ChamberLevel;
import com.game.fresnel.model.ClepsydraWaterConfig;
import com.game.fresnel.model.ElementType;
import com.game.fresnel.model.OpticalElement;
import com.game.fresnel.model.SiphonConfig;
import com.game.fresnel.model.VesselConfig;
import com.game.fresnel.service.ChamberService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.ArrayDeque;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Queue;
import java.util.Set;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.hasSize;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class FresnelClepsydraApplicationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ChamberService chamberService;

    @Test
    void homepageRendersTitleCanvasAndAllNineScreens() throws Exception {
        mockMvc.perform(get("/"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("Fresnel Clepsydra")))
                .andExpect(content().string(containsString("clepsydraCanvas")))
                .andExpect(content().string(containsString("clepsydraWaterCanvas")))
                .andExpect(content().string(containsString("selectionBanner")))
                .andExpect(content().string(containsString("touchActionBar")))
                .andExpect(content().string(containsString("settingCooldownMs")))
                .andExpect(content().string(containsString("hudLevelNumber")))
                .andExpect(content().string(containsString("hudLevelName")))
                .andExpect(content().string(containsString("hudTimerReadout")))
                .andExpect(content().string(containsString("hudScoreReadout")))
                .andExpect(content().string(containsString("hudPrismAlignment")))
                .andExpect(content().string(containsString("hudAttemptsReadout")))
                .andExpect(content().string(containsString("hudHintBtn")))
                .andExpect(content().string(containsString("hudVesselsList")))
                .andExpect(content().string(containsString("hudGateStatusList")))
                .andExpect(content().string(containsString("levelProgressDots")))
                .andExpect(content().string(containsString("achievementToastStack")))
                .andExpect(content().string(containsString("data-screen=\"main-menu\"")))
                .andExpect(content().string(containsString("data-screen=\"level-select\"")))
                .andExpect(content().string(containsString("data-screen=\"gameplay\"")))
                .andExpect(content().string(containsString("data-screen=\"pause\"")))
                .andExpect(content().string(containsString("data-screen=\"instructions\"")))
                .andExpect(content().string(containsString("data-screen=\"settings\"")))
                .andExpect(content().string(containsString("data-screen=\"game-over\"")))
                .andExpect(content().string(containsString("data-screen=\"level-complete\"")))
                .andExpect(content().string(containsString("data-screen=\"final-victory\"")));
    }

    @Test
    void staticAndEngineModulesAreServed() throws Exception {
        List<String> paths = List.of(
                "/css/styles.css",
                "/js/main.js",
                "/js/router.js",
                "/js/backdrop.js",
                "/js/engine/GameEngine.js",
                "/js/engine/GameObject.js",
                "/js/engine/SceneManager.js",
                "/js/engine/InputManager.js",
                "/js/engine/PhysicsEngine.js",
                "/js/engine/LevelManager.js",
                "/js/engine/Renderer.js",
                "/js/engine/ClepsydraWaterSystem.js",
                "/js/engine/GateSystem.js",
                "/js/engine/AchievementManager.js",
                "/js/environment/EnvironmentThemes.js",
                "/js/environment/SkyAndCloudsLayer.js",
                "/js/environment/CoastalRocksLayer.js",
                "/js/environment/LighthouseStructure.js",
                "/js/environment/OceanWaterLayer.js",
                "/js/environment/AtmosphereLayer.js",
                "/js/environment/LighthouseEnvironment.js",
                "/images/clepsydra-emblem.svg",
                "/audio/chime.wav"
        );
        for (String path : paths) {
            mockMvc.perform(get(path)).andExpect(status().isOk());
        }
    }

    @Test
    void chambersEndpointReturnsFifteenValidChambers() throws Exception {
        mockMvc.perform(get("/api/chambers"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(15)))
                .andExpect(jsonPath("$[0].title").value("Lighthouse Awakening"))
                .andExpect(jsonPath("$[0].waterSystem.singleGate").value(true))
                .andExpect(jsonPath("$[1].title").value("Sea Fog Challenge"))
                .andExpect(jsonPath("$[1].waterSystem.seaFogEnabled").value(true))
                .andExpect(jsonPath("$[1].waterSystem.vessels", hasSize(3)))
                .andExpect(jsonPath("$[1].waterSystem.siphons", hasSize(4)))
                .andExpect(jsonPath("$[2].title").value("Prism Chamber"))
                .andExpect(jsonPath("$[2].gridCols").value(9))
                .andExpect(jsonPath("$[2].gridRows").value(6))
                .andExpect(jsonPath("$[2].waterSystem.vessels", hasSize(3)))
                .andExpect(jsonPath("$[2].waterSystem.siphons", hasSize(4)))
                .andExpect(jsonPath("$[3].title").value("Sunken Observatory"))
                .andExpect(jsonPath("$[3].gridCols").value(9))
                .andExpect(jsonPath("$[3].waterSystem.underwaterEnabled").value(true))
                .andExpect(jsonPath("$[3].waterSystem.minGatePressurePsi").value(25.0))
                .andExpect(jsonPath("$[3].waterSystem.maxGatePressurePsi").value(30.0))
                .andExpect(jsonPath("$[3].waterSystem.vessels", hasSize(3)))
                .andExpect(jsonPath("$[3].waterSystem.siphons", hasSize(4)))
                .andExpect(jsonPath("$[4].title").value("Thunder Coast"))
                .andExpect(jsonPath("$[4].gridCols").value(9))
                .andExpect(jsonPath("$[4].waterSystem.stormEnabled").value(true))
                .andExpect(jsonPath("$[4].waterSystem.chainedGates").value(true))
                .andExpect(jsonPath("$[4].waterSystem.vessels", hasSize(3)))
                .andExpect(jsonPath("$[4].waterSystem.siphons", hasSize(4)))
                .andExpect(jsonPath("$[5].title").value("Frozen Beacon"))
                .andExpect(jsonPath("$[5].gridCols").value(9))
                .andExpect(jsonPath("$[5].waterSystem.iceEnabled").value(true))
                .andExpect(jsonPath("$[5].waterSystem.initialTempC").value(-10.0))
                .andExpect(jsonPath("$[5].waterSystem.minMeltTempC").value(5.0))
                .andExpect(jsonPath("$[5].waterSystem.vessels", hasSize(3)))
                .andExpect(jsonPath("$[5].waterSystem.siphons", hasSize(4)))
                .andExpect(jsonPath("$[6].title").value("Forgotten Lighthouse"))
                .andExpect(jsonPath("$[6].gridCols").value(9))
                .andExpect(jsonPath("$[6].waterSystem.overgrownEnabled").value(true))
                .andExpect(jsonPath("$[6].waterSystem.vessels", hasSize(3)))
                .andExpect(jsonPath("$[6].waterSystem.siphons", hasSize(4)))
                .andExpect(jsonPath("$[7].title").value("Clockwork Tower"))
                .andExpect(jsonPath("$[7].gridCols").value(9))
                .andExpect(jsonPath("$[7].waterSystem.clockworkEnabled").value(true))
                .andExpect(jsonPath("$[7].waterSystem.chainedGates").value(true))
                .andExpect(jsonPath("$[7].waterSystem.vessels", hasSize(3)))
                .andExpect(jsonPath("$[7].waterSystem.siphons", hasSize(4)))
                .andExpect(jsonPath("$[8].title").value("Floating Beacon"))
                .andExpect(jsonPath("$[8].gridCols").value(9))
                .andExpect(jsonPath("$[8].waterSystem.gravityEnabled").value(true))
                .andExpect(jsonPath("$[8].waterSystem.vessels", hasSize(3)))
                .andExpect(jsonPath("$[8].waterSystem.siphons", hasSize(4)))
                .andExpect(jsonPath("$[9].title").value("Phantom Tides"))
                .andExpect(jsonPath("$[9].gridCols").value(9))
                .andExpect(jsonPath("$[9].waterSystem.phantomEnabled").value(true))
                .andExpect(jsonPath("$[9].waterSystem.vessels", hasSize(4)))
                .andExpect(jsonPath("$[9].waterSystem.siphons", hasSize(4)))
                .andExpect(jsonPath("$[10].title").value("Inferno Lighthouse"))
                .andExpect(jsonPath("$[10].gridCols").value(9))
                .andExpect(jsonPath("$[10].waterSystem.volcanoEnabled").value(true))
                .andExpect(jsonPath("$[10].waterSystem.vessels", hasSize(4)))
                .andExpect(jsonPath("$[10].waterSystem.siphons", hasSize(5)))
                .andExpect(jsonPath("$[11].title").value("Cosmic Refraction"))
                .andExpect(jsonPath("$[11].gridCols").value(9))
                .andExpect(jsonPath("$[11].waterSystem.cosmicEnabled").value(true))
                .andExpect(jsonPath("$[11].waterSystem.vessels", hasSize(4)))
                .andExpect(jsonPath("$[11].waterSystem.siphons", hasSize(6)))
                .andExpect(jsonPath("$[12].title").value("Abyssal Labyrinth"))
                .andExpect(jsonPath("$[12].gridCols").value(11))
                .andExpect(jsonPath("$[12].gridRows").value(7))
                .andExpect(jsonPath("$[12].waterSystem.underwaterEnabled").value(true))
                .andExpect(jsonPath("$[12].waterSystem.abyssalEnabled").value(true))
                .andExpect(jsonPath("$[12].waterSystem.vessels", hasSize(4)))
                .andExpect(jsonPath("$[12].waterSystem.siphons", hasSize(6)))
                .andExpect(jsonPath("$[13].title").value("Eternal Storm"))
                .andExpect(jsonPath("$[13].gridCols").value(10))
                .andExpect(jsonPath("$[13].waterSystem.stormEnabled").value(true))
                .andExpect(jsonPath("$[13].waterSystem.clockworkEnabled").value(true))
                .andExpect(jsonPath("$[13].waterSystem.seaFogEnabled").value(true))
                .andExpect(jsonPath("$[13].waterSystem.vessels", hasSize(4)))
                .andExpect(jsonPath("$[13].waterSystem.siphons", hasSize(6)))
                .andExpect(jsonPath("$[14].title").value("The Final Beacon"))
                .andExpect(jsonPath("$[14].gridCols").value(11))
                .andExpect(jsonPath("$[14].gridRows").value(7))
                .andExpect(jsonPath("$[14].waterSystem.finalBeaconEnabled").value(true))
                .andExpect(jsonPath("$[14].waterSystem.vessels", hasSize(4)))
                .andExpect(jsonPath("$[14].waterSystem.siphons", hasSize(6)));

        List<ChamberLevel> chambers = chamberService.getAllChambers();
        assertEquals(15, chambers.size());
        for (int i = 0; i < chambers.size(); i++) {
            ChamberLevel chamber = chambers.get(i);
            assertEquals(i + 1, chamber.number());
            Set<String> occupied = new HashSet<>();
            for (OpticalElement el : chamber.elements()) {
                assertTrue(el.x() >= 0 && el.x() < chamber.gridCols(), "X out of bounds in chamber " + chamber.number());
                assertTrue(el.y() >= 0 && el.y() < chamber.gridRows(), "Y out of bounds in chamber " + chamber.number());
                assertTrue(occupied.add(el.x() + "," + el.y()),
                        "Duplicate tile in chamber " + chamber.number() + " at " + el.x() + "," + el.y());
            }

            ClepsydraWaterConfig water = chamber.waterSystem();
            assertTrue(water != null && water.vessels().size() >= 2, "Missing water vessels in chamber " + chamber.number());
            assertTrue(water.siphons().size() >= 2, "Missing water siphons in chamber " + chamber.number());
            assertTrue(water.gateWindowSeconds() >= 15.0, "Gate window too short in chamber " + chamber.number());
            Set<String> vesselIds = new HashSet<>();
            int sumInitial = 0;
            int sumTarget = 0;
            for (VesselConfig v : water.vessels()) {
                assertTrue(vesselIds.add(v.id()), "Duplicate vessel id in chamber " + chamber.number());
                assertTrue(v.capacity() > 0 && v.initialLevel() >= 0 && v.initialLevel() <= v.capacity());
                assertTrue(v.targetLevel() >= 0 && v.targetLevel() <= v.capacity());
                sumInitial += v.initialLevel();
                sumTarget += v.targetLevel();
            }
            assertEquals(sumInitial, sumTarget, "Unbalanced water conservation in chamber " + chamber.number());
            for (SiphonConfig s : water.siphons()) {
                assertTrue(vesselIds.contains(s.fromVesselId()) && vesselIds.contains(s.toVesselId()),
                        "Invalid siphon endpoints in chamber " + chamber.number());
            }
        }
    }

    @Test
    void allFifteenChambersAreOpticallySolvable() {
        Map<Integer, List<OpticalElement>> solutions = Map.ofEntries(
                Map.entry(1, List.of(new OpticalElement("c1-mirror-1", ElementType.MIRROR, 5, 2, 135, false, true))),
                Map.entry(2, List.of(
                        new OpticalElement("c2-split-1", ElementType.SPLITTER, 3, 1, 135, false, true),
                        new OpticalElement("c2-prism-1", ElementType.PRISM, 5, 1, 0, false, true, "AMBER"),
                        new OpticalElement("c2-mirror-1", ElementType.MIRROR, 3, 4, 135, false, true)
                )),
                Map.entry(3, List.of(
                        new OpticalElement("c3-split-1", ElementType.SPLITTER, 4, 2, 45, false, true),
                        new OpticalElement("c3-prism-amber", ElementType.PRISM, 1, 2, 90, false, true, "AMBER"),
                        new OpticalElement("c3-split-2", ElementType.SPLITTER, 4, 4, 135, false, true),
                        new OpticalElement("c3-prism-cyan", ElementType.PRISM, 4, 5, 0, false, true, "CYAN"),
                        new OpticalElement("c3-prism-emerald", ElementType.PRISM, 7, 4, 270, false, true, "EMERALD")
                )),
                Map.entry(4, List.of(
                        new OpticalElement("c4-switch-1", ElementType.UNDERWATER_SWITCH, 1, 4, 1, false, false, "CYAN", "vent-alpha"),
                        new OpticalElement("c4-plat-1", ElementType.FLOATING_PLATFORM, 0, 1, 45, true, true),
                        new OpticalElement("c4-split-1", ElementType.SPLITTER, 3, 1, 135, false, true),
                        new OpticalElement("c4-prism-1", ElementType.PRISM, 6, 1, 90, false, true, "AMBER"),
                        new OpticalElement("c4-plat-2", ElementType.FLOATING_PLATFORM, 3, 5, 135, true, true),
                        new OpticalElement("c4-switch-2", ElementType.UNDERWATER_SWITCH, 4, 4, 1, false, false, "EMERALD", "vent-beta")
                )),
                Map.entry(5, List.of(
                        new OpticalElement("c5-mirror-1", ElementType.MIRROR, 2, 1, 135, false, true),
                        new OpticalElement("c5-split-1", ElementType.SPLITTER, 2, 3, 135, false, true),
                        new OpticalElement("c5-lens-1", ElementType.FRESNEL_LENS, 2, 5, 0, true, true),
                        new OpticalElement("c5-prism-cyan", ElementType.PRISM, 4, 5, 0, false, true, "CYAN"),
                        new OpticalElement("c5-split-2", ElementType.SPLITTER, 4, 3, 45, false, true),
                        new OpticalElement("c5-prism-amber", ElementType.PRISM, 4, 1, 0, false, true, "AMBER"),
                        new OpticalElement("c5-prism-emerald", ElementType.PRISM, 6, 3, 0, false, true, "EMERALD"),
                        new OpticalElement("c5-tswitch-1", ElementType.TIMED_SWITCH, 0, 3, 1, false, false, "CYAN", "circuit-alpha"),
                        new OpticalElement("c5-tswitch-2", ElementType.TIMED_SWITCH, 8, 1, 1, false, false, "AMBER", "circuit-beta")
                )),
                Map.entry(6, List.of(
                        new OpticalElement("c6-iceprism-1", ElementType.ICE_PRISM, 6, 0, 90, false, true, "AMBER"),
                        new OpticalElement("c6-split-1", ElementType.SPLITTER, 6, 3, 45, false, true),
                        new OpticalElement("c6-split-2", ElementType.SPLITTER, 4, 3, 135, false, true),
                        new OpticalElement("c6-iceprism-2", ElementType.ICE_PRISM, 4, 1, 180, false, true, "CYAN"),
                        new OpticalElement("c6-iceprism-3", ElementType.ICE_PRISM, 2, 3, 90, false, true, "EMERALD"),
                        new OpticalElement("c6-lens-1", ElementType.FRESNEL_LENS, 2, 5, 180, true, true)
                )),
                Map.entry(7, List.of(
                        new OpticalElement("c7-envswitch-1", ElementType.ENV_SWITCH, 2, 5, 1, false, false, "CYAN", "passage-west"),
                        new OpticalElement("c7-envswitch-2", ElementType.ENV_SWITCH, 6, 5, 1, false, false, "EMERALD", "passage-east"),
                        new OpticalElement("c7-split-1", ElementType.SPLITTER, 4, 3, 135, false, true),
                        new OpticalElement("c7-prism-1", ElementType.PRISM, 1, 3, 90, false, true, "AMBER"),
                        new OpticalElement("c7-split-2", ElementType.SPLITTER, 4, 1, 45, false, true),
                        new OpticalElement("c7-prism-2", ElementType.PRISM, 4, 0, 180, false, true, "EMERALD"),
                        new OpticalElement("c7-lens-1", ElementType.FRESNEL_LENS, 7, 1, 90, true, true),
                        new OpticalElement("c7-prism-3", ElementType.PRISM, 7, 2, 90, false, true, "CYAN")
                )),
                Map.entry(8, List.of(
                        new OpticalElement("c8-split-1", ElementType.SPLITTER, 1, 2, 45, false, true),
                        new OpticalElement("c8-gear-1", ElementType.CLOCKWORK_GEAR, 1, 0, 0, false, true, "AMBER", "train-alpha"),
                        new OpticalElement("c8-split-2", ElementType.SPLITTER, 3, 2, 135, false, true),
                        new OpticalElement("c8-gear-2", ElementType.CLOCKWORK_GEAR, 5, 2, 90, false, true, "CYAN", "train-alpha"),
                        new OpticalElement("c8-gear-3", ElementType.CLOCKWORK_GEAR, 3, 4, 0, false, true, "EMERALD", "train-beta"),
                        new OpticalElement("c8-gear-4", ElementType.CLOCKWORK_GEAR, 7, 4, 270, false, true, "EMERALD", "train-beta"),
                        new OpticalElement("c8-mechswitch-1", ElementType.MECH_SWITCH, 0, 5, 1, false, false, "AMBER", "clutch-pump"),
                        new OpticalElement("c8-mechswitch-2", ElementType.MECH_SWITCH, 8, 5, 1, false, false, "CYAN", "clock-escapement")
                )),
                Map.entry(9, List.of(
                        new OpticalElement("c9-split-1", ElementType.SPLITTER, 4, 2, 45, false, true),
                        new OpticalElement("c9-susp-1", ElementType.SUSPENDED_PLATFORM, 1, 2, 45, false, true),
                        new OpticalElement("c9-mprism-1", ElementType.MOVING_PRISM, 1, 4, 90, true, true, "AMBER"),
                        new OpticalElement("c9-split-2", ElementType.SPLITTER, 4, 4, 135, false, true),
                        new OpticalElement("c9-mprism-2", ElementType.MOVING_PRISM, 4, 5, 0, true, true, "CYAN"),
                        new OpticalElement("c9-susp-3", ElementType.SUSPENDED_PLATFORM, 7, 4, 45, false, true),
                        new OpticalElement("c9-mprism-3", ElementType.MOVING_PRISM, 7, 2, 270, true, true, "EMERALD")
                )),
                Map.entry(10, List.of(
                        new OpticalElement("c10-split-1", ElementType.SPLITTER, 1, 3, 45, false, true),
                        new OpticalElement("c10-hidden-1", ElementType.HIDDEN_OPTIC, 1, 1, 0, false, true, "AMBER"),
                        new OpticalElement("c10-split-2", ElementType.SPLITTER, 3, 3, 45, false, true),
                        new OpticalElement("c10-lens-1", ElementType.FRESNEL_LENS, 3, 0, 0, true, true),
                        new OpticalElement("c10-prism-cyan", ElementType.PRISM, 5, 0, 0, false, true, "CYAN"),
                        new OpticalElement("c10-vanish-1", ElementType.VANISHING_PLATFORM, 6, 3, 45, false, true),
                        new OpticalElement("c10-hidden-2", ElementType.HIDDEN_OPTIC, 6, 2, 0, false, true, "EMERALD")
                )),
                Map.entry(11, List.of(
                        new OpticalElement("c11-split-1", ElementType.SPLITTER, 2, 0, 135, false, true),
                        new OpticalElement("c11-prism-1", ElementType.PRISM, 2, 2, 90, false, true, "AMBER"),
                        new OpticalElement("c11-mirror-1", ElementType.MIRROR, 2, 4, 135, false, true),
                        new OpticalElement("c11-split-2", ElementType.SPLITTER, 4, 0, 135, false, true),
                        new OpticalElement("c11-lens-1", ElementType.FRESNEL_LENS, 4, 2, 0, true, true),
                        new OpticalElement("c11-prism-cyan", ElementType.PRISM, 5, 2, 0, false, true, "CYAN"),
                        new OpticalElement("c11-prism-2", ElementType.PRISM, 7, 0, 90, false, true, "EMERALD")
                )),
                Map.entry(12, List.of(
                        new OpticalElement("c12-split-1", ElementType.SPLITTER, 2, 3, 135, false, true),
                        new OpticalElement("c12-distort-1", ElementType.DISTORTION_LENS, 2, 5, 0, false, true, "CYAN"),
                        new OpticalElement("c12-rrecv-b", ElementType.ROTATING_RECEIVER, 8, 5, 0, false, true, "CYAN", "gate-B"),
                        new OpticalElement("c12-split-2", ElementType.SPLITTER, 4, 3, 45, false, true),
                        new OpticalElement("c12-mprism-1", ElementType.MOVING_PRISM, 4, 0, 0, true, true, "AMBER"),
                        new OpticalElement("c12-rrecv-c", ElementType.ROTATING_RECEIVER, 7, 0, 0, false, true, "AMBER", "gate-C"),
                        new OpticalElement("c12-mprism-2", ElementType.MOVING_PRISM, 6, 3, 270, true, true, "EMERALD"),
                        new OpticalElement("c12-distort-2", ElementType.DISTORTION_LENS, 6, 1, 0, false, true, "EMERALD"),
                        new OpticalElement("c12-rrecv-d", ElementType.ROTATING_RECEIVER, 8, 1, 0, false, true, "EMERALD", "gate-D")
                )),
                Map.entry(13, List.of(
                        new OpticalElement("c13-mirror-1", ElementType.MIRROR, 2, 1, 135, false, true),
                        new OpticalElement("c13-split-1", ElementType.SPLITTER, 2, 2, 135, false, true),
                        new OpticalElement("c13-split-2", ElementType.SPLITTER, 5, 2, 45, false, true),
                        new OpticalElement("c13-prism-amber", ElementType.PRISM, 5, 1, 0, false, true, "AMBER"),
                        new OpticalElement("c13-sw-east", ElementType.UNDERWATER_SWITCH, 7, 1, 1, false, false, "EMERALD", "bulkhead-east"),
                        new OpticalElement("c13-plat-1", ElementType.FLOATING_PLATFORM, 2, 5, 135, true, true),
                        new OpticalElement("c13-sw-west", ElementType.UNDERWATER_SWITCH, 1, 5, 1, false, false, "CYAN", "bulkhead-west"),
                        new OpticalElement("c13-split-3", ElementType.SPLITTER, 5, 5, 45, false, true),
                        new OpticalElement("c13-prism-emerald", ElementType.PRISM, 7, 5, 0, false, true, "EMERALD")
                )),
                Map.entry(14, List.of(
                        new OpticalElement("c14-split-1", ElementType.SPLITTER, 2, 2, 135, false, true),
                        new OpticalElement("c14-gear-1", ElementType.CLOCKWORK_GEAR, 2, 4, 0, false, true, "AMBER", "train-alpha"),
                        new OpticalElement("c14-lens-1", ElementType.FRESNEL_LENS, 4, 4, 0, true, true),
                        new OpticalElement("c14-split-2", ElementType.SPLITTER, 4, 2, 45, false, true),
                        new OpticalElement("c14-prism-1", ElementType.PRISM, 4, 0, 0, false, true, "CYAN"),
                        new OpticalElement("c14-gear-2", ElementType.CLOCKWORK_GEAR, 6, 2, 0, false, true, "EMERALD", "train-alpha")
                )),
                Map.entry(15, List.of(
                        new OpticalElement("c15-envswitch", ElementType.ENV_SWITCH, 1, 5, 1, false, false, "CYAN", "beacon-seal"),
                        new OpticalElement("c15-distort", ElementType.DISTORTION_LENS, 3, 3, 0, false, true, "CYAN"),
                        new OpticalElement("c15-beacon", ElementType.CENTRAL_BEACON, 5, 3, 0, false, true, "CYAN"),
                        new OpticalElement("c15-mprism-1", ElementType.MOVING_PRISM, 5, 1, 0, true, true, "AMBER"),
                        new OpticalElement("c15-recv-b", ElementType.ROTATING_RECEIVER, 9, 1, 0, false, true, "AMBER", "gate-B"),
                        new OpticalElement("c15-split-south", ElementType.SPLITTER, 5, 5, 135, false, true),
                        new OpticalElement("c15-prism-emerald", ElementType.PRISM, 7, 5, 0, false, true, "EMERALD"),
                        new OpticalElement("c15-recv-d", ElementType.ROTATING_RECEIVER, 10, 5, 0, false, true, "EMERALD", "gate-D"),
                        new OpticalElement("c15-mirror-sw", ElementType.MIRROR, 5, 6, 45, false, true)
                ))
        );

        for (ChamberLevel chamber : chamberService.getAllChambers()) {
            Map<String, OpticalElement> overrides = new HashMap<>();
            for (OpticalElement ov : solutions.get(chamber.number())) {
                overrides.put(ov.id(), ov);
            }
            List<OpticalElement> solvedElements = chamber.elements().stream()
                    .map(el -> overrides.getOrDefault(el.id(), el))
                    .toList();
            double simulatedPsi = chamber.waterSystem().underwaterEnabled()
                    ? chamber.waterSystem().minGatePressurePsi()
                    : 15.0;
            double simulatedTempC = chamber.waterSystem().iceEnabled() ? 10.0 : 15.0;
            assertTrue(isSolved(chamber.gridCols(), chamber.gridRows(), solvedElements, simulatedPsi, simulatedTempC),
                    "Chamber " + chamber.number() + " failed optical verification");
        }
    }

    private boolean isSolved(int cols, int rows, List<OpticalElement> elements, double pressurePsi, double temperatureC) {
        Map<String, OpticalElement> grid = new HashMap<>();
        Set<String> activeChannels = new HashSet<>();
        int totalNodes = 0;
        int totalReceivers = 0;
        for (OpticalElement el : elements) {
            grid.put(el.x() + "," + el.y(), el);
            if (el.type() == ElementType.RESONANCE_NODE) {
                totalNodes++;
            } else if (el.type() == ElementType.RECEIVER || el.type() == ElementType.ROTATING_RECEIVER) {
                totalReceivers++;
            } else if (el.type() == ElementType.UNDERWATER_SWITCH && el.angle() != 0 && el.linkedGateId() != null) {
                activeChannels.add(el.linkedGateId());
            } else if (el.type() == ElementType.ENV_SWITCH && el.angle() != 0 && el.linkedGateId() != null) {
                activeChannels.add(el.linkedGateId());
            }
        }

        record Ray(int x, int y, int dx, int dy, String color) {}
        Queue<Ray> queue = new ArrayDeque<>();
        for (OpticalElement el : elements) {
            if (el.type() == ElementType.EMITTER) {
                int[] dir = angleToDir(el.angle());
                queue.add(new Ray(el.x(), el.y(), dir[0], dir[1], el.beamColor()));
            }
        }

        Set<String> litNodes = new HashSet<>();
        Set<String> litReceivers = new HashSet<>();
        Set<String> visited = new HashSet<>();

        while (!queue.isEmpty()) {
            Ray ray = queue.poll();
            int x = ray.x();
            int y = ray.y();
            int dx = ray.dx();
            int dy = ray.dy();
            String color = ray.color();

            for (int step = 0; step < cols * rows * 2; step++) {
                String key = x + "," + y + "," + dx + "," + dy + "," + color;
                if (!visited.add(key)) {
                    break;
                }
                int nx = x + dx;
                int ny = y + dy;
                if (nx < 0 || nx >= cols || ny < 0 || ny >= rows) {
                    break;
                }
                OpticalElement target = grid.get(nx + "," + ny);
                if (target == null) {
                    x = nx;
                    y = ny;
                    continue;
                }
                switch (target.type()) {
                    case RESONANCE_NODE -> {
                        litNodes.add(target.id());
                        x = nx;
                        y = ny;
                    }
                    case RECEIVER -> {
                        if ("ANY".equals(target.beamColor()) || target.beamColor().equals(color)) {
                            litReceivers.add(target.id());
                        }
                        step = cols * rows * 2;
                    }
                    case ROTATING_RECEIVER -> {
                        int[] recvDir = angleToDir(target.angle());
                        if (("ANY".equals(target.beamColor()) || target.beamColor().equals(color))
                                && dx == recvDir[0] && dy == recvDir[1]) {
                            litReceivers.add(target.id());
                        }
                        step = cols * rows * 2;
                    }
                    case OBSTACLE, EMITTER, HAZARD_ZONE -> step = cols * rows * 2;
                    case MIRROR, FLOATING_PLATFORM, SUSPENDED_PLATFORM, VANISHING_PLATFORM -> {
                        int[] refl = reflect(dx, dy, target.angle());
                        queue.add(new Ray(nx, ny, refl[0], refl[1], color));
                        step = cols * rows * 2;
                    }
                    case UNDERWATER_SWITCH, TIMED_SWITCH, ENV_SWITCH, MECH_SWITCH, GRAVITY_ZONE, BONUS_RELIC, PHANTOM_ILLUSION, COOLING_VALVE -> {
                        x = nx;
                        y = ny;
                    }
                    case SECRET_PASSAGE -> {
                        if (target.linkedGateId() != null && activeChannels.contains(target.linkedGateId())) {
                            x = nx;
                            y = ny;
                        } else {
                            step = cols * rows * 2;
                        }
                    }
                    case BUBBLE_OBSTACLE -> {
                        boolean cleared = "pressure-25".equals(target.linkedGateId())
                                ? pressurePsi >= 25.0
                                : (target.linkedGateId() != null && activeChannels.contains(target.linkedGateId()));
                        if (cleared) {
                            x = nx;
                            y = ny;
                        } else {
                            step = cols * rows * 2;
                        }
                    }
                    case SPLITTER -> {
                        int[] refl = reflect(dx, dy, target.angle());
                        queue.add(new Ray(nx, ny, dx, dy, color));
                        queue.add(new Ray(nx, ny, refl[0], refl[1], color));
                        step = cols * rows * 2;
                    }
                    case FRESNEL_LENS, DISTORTION_LENS -> {
                        int[] out = angleToDir(target.angle());
                        if (!(dx == -out[0] && dy == -out[1])) {
                            queue.add(new Ray(nx, ny, out[0], out[1], color));
                        }
                        step = cols * rows * 2;
                    }
                    case PRISM, CLOCKWORK_GEAR, MOVING_PRISM, HIDDEN_OPTIC -> {
                        int[] out = angleToDir(target.angle());
                        if (!(dx == -out[0] && dy == -out[1])) {
                            queue.add(new Ray(nx, ny, out[0], out[1], target.beamColor()));
                        }
                        step = cols * rows * 2;
                    }
                    case CENTRAL_BEACON -> {
                        for (int offset : new int[]{0, 90, 270}) {
                            int[] out = angleToDir(target.angle() + offset);
                            queue.add(new Ray(nx, ny, out[0], out[1], target.beamColor()));
                        }
                        step = cols * rows * 2;
                    }
                    case ICE_PRISM -> {
                        if (temperatureC >= 5.0) {
                            int[] out = angleToDir(target.angle());
                            if (!(dx == -out[0] && dy == -out[1])) {
                                queue.add(new Ray(nx, ny, out[0], out[1], target.beamColor()));
                            }
                        }
                        step = cols * rows * 2;
                    }
                    case ICE_BLOCK -> {
                        boolean melted = "AMBER".equals(target.beamColor())
                                ? "AMBER".equals(color)
                                : temperatureC >= 10.0;
                        if (melted) {
                            x = nx;
                            y = ny;
                        } else {
                            step = cols * rows * 2;
                        }
                    }
                }
            }
        }
        return totalReceivers > 0 && litReceivers.size() == totalReceivers && litNodes.size() == totalNodes;
    }

    private int[] angleToDir(int angle) {
        return switch (((angle % 360) + 360) % 360) {
            case 90 -> new int[]{0, 1};
            case 180 -> new int[]{-1, 0};
            case 270 -> new int[]{0, -1};
            default -> new int[]{1, 0};
        };
    }

    private int[] reflect(int dx, int dy, int angle) {
        return (((angle % 180) + 180) % 180) == 45
                ? new int[]{-dy, -dx}
                : new int[]{dy, dx};
    }

    @Test
    void unknownChamberReturnsNotFound() throws Exception {
        mockMvc.perform(get("/api/chambers/99"))
                .andExpect(status().isNotFound());
    }

    @Test
    void submitScorePersistsAndAppearsOnLeaderboard() throws Exception {
        String payload = """
                {
                  "playerName": "Galileo",
                  "chamberNumber": 1,
                  "timeRemainingSeconds": 80,
                  "movesUsed": 1
                }
                """;

        mockMvc.perform(post("/api/scores")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.playerName").value("Galileo"))
                .andExpect(jsonPath("$.score").value(2200));

        mockMvc.perform(get("/api/scores?chamber=1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(2))));
    }

    @Test
    void playerProgressPersistsAndRestoresLevelsAchievementsAndScoreInH2() throws Exception {
        String testPlayerId = "test-keeper-h2";
        mockMvc.perform(delete("/api/progress").param("playerId", testPlayerId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.highestUnlockedLevel").value(1))
                .andExpect(jsonPath("$.unlockedLevels", hasItem(1)))
                .andExpect(jsonPath("$.completedLevels", hasSize(0)));

        String completionPayload = """
                {
                  "playerId": "test-keeper-h2",
                  "playerName": "Kepler",
                  "chamberNumber": 1,
                  "timeRemainingSeconds": 80,
                  "movesUsed": 1,
                  "achievements": ["first-spark", "prismatic-precision"]
                }
                """;

        mockMvc.perform(post("/api/progress/complete")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(completionPayload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.playerName").value("Kepler"))
                .andExpect(jsonPath("$.highestUnlockedLevel").value(2))
                .andExpect(jsonPath("$.completedLevels", hasItem(1)))
                .andExpect(jsonPath("$.unlockedLevels", hasItem(2)))
                .andExpect(jsonPath("$.achievements", hasItem("first-spark")))
                .andExpect(jsonPath("$.totalScore").value(2200));

        String updatePayload = """
                {
                  "achievements": ["hydro-alchemist"]
                }
                """;
        mockMvc.perform(put("/api/progress")
                        .param("playerId", testPlayerId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(updatePayload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.achievements", hasItem("hydro-alchemist")));

        // Verify fresh GET restores all persisted H2 progress
        mockMvc.perform(get("/api/progress").param("playerId", testPlayerId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.playerName").value("Kepler"))
                .andExpect(jsonPath("$.highestUnlockedLevel").value(2))
                .andExpect(jsonPath("$.completedLevels", hasItem(1)))
                .andExpect(jsonPath("$.unlockedLevels", hasItem(2)))
                .andExpect(jsonPath("$.achievements", hasItem("first-spark")))
                .andExpect(jsonPath("$.achievements", hasItem("hydro-alchemist")))
                .andExpect(jsonPath("$.totalScore").value(2200));

        mockMvc.perform(delete("/api/progress").param("playerId", testPlayerId))
                .andExpect(status().isOk());
    }
}
