import { GateSystem } from './GateSystem.js';

/**
 * Beacon-Prism Clepsydra Water System:
 * Simulates interconnected water vessels, capacity limits, controllable water-drip
 * siphons, adjustable flow rates, connected timed gates, and realistic
 * surface wave, droplet, splash-ring, and bubble animations.
 */
export class ClepsydraWaterSystem {
    constructor(canvas, callbacks = {}) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.callbacks = callbacks;

        this.vessels = [];
        this.siphons = [];
        this.droplets = [];
        this.splashes = [];
        this.tolerance = 2.0;
        this.timeSec = 0;
        this.allGatesActive = false;
        this.hoveredSiphonId = null;
        this.seaFogEnabled = false;
        this.underwaterEnabled = false;
        this.pressurePsi = 15;
        this.initialPressurePsi = 15;
        this.minGatePressurePsi = 0;
        this.maxGatePressurePsi = 100;
        this.stormEnabled = false;
        this.stormState = { blackoutActive: false, activeCircuits: new Set() };
        this.iceEnabled = false;
        this.initialTempC = 15;
        this.temperatureC = 15;
        this.minMeltTempC = 5;
        this.overgrownEnabled = false;
        this.clockworkEnabled = false;
        this.clockworkState = { pumpActive: false, escapementOn: false };
        this.gravityEnabled = false;
        this.gravityDir = 1;
        this.phantomEnabled = false;
        this.onPressureChange = null;
        this.onTemperatureChange = null;
        this.onDiscoveryChange = null;
        this.onGravityChange = null;
        this.underwaterBubbles = Array.from({ length: 18 }, () => ({
            x: Math.random(),
            y: Math.random(),
            r: 1.5 + Math.random() * 2.6,
            speed: 0.09 + Math.random() * 0.14,
            wobble: Math.random() * Math.PI * 2
        }));
        this.fogPlumes = [
            { baseX: 0.36, yFrac: 0.42, rx: 0.24, ry: 0.28, speed: 0.085, phase: 0.4 },
            { baseX: 0.74, yFrac: 0.56, rx: 0.28, ry: 0.30, speed: 0.115, phase: 2.1 },
            { baseX: 1.05, yFrac: 0.48, rx: 0.25, ry: 0.26, speed: 0.072, phase: 4.0 }
        ];

        this.gateSystem = new GateSystem({
            onGateOpen: gate => this.callbacks.onGateOpen?.(gate),
            onGateClosed: (gate, reason) => this.callbacks.onGateClosed?.(gate, reason),
            onGateWarning: () => this.callbacks.onGateWarning?.(),
            onTimingPenalty: penalty => this.callbacks.onTimingPenalty?.(penalty),
            onAllGatesSynced: () => this.callbacks.onAllGatesSynced?.(),
            onGatesChanged: () => this.callbacks.onStateTick?.(this.getSnapshot())
        });

        this.logicalWidth = 640;
        this.logicalHeight = 295;
        this.dpr = Math.min(window.devicePixelRatio || 1, 2);

        this.bindCanvasEvents();
        this.observeResize();
        this.resize();
    }

    observeResize() {
        const parent = this.canvas.parentElement;
        if (typeof ResizeObserver !== 'undefined' && parent) {
            this.resizeObserver = new ResizeObserver(() => this.resize());
            this.resizeObserver.observe(parent);
        }
        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        const parent = this.canvas.parentElement;
        const availWidth = parent && parent.clientWidth > 0 ? parent.clientWidth : 640;
        const targetWidth = Math.max(280, Math.min(820, Math.floor(availWidth)));
        const targetHeight = Math.round(targetWidth < 460 ? 310 : 295);

        this.dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.logicalWidth = targetWidth;
        this.logicalHeight = targetHeight;

        this.canvas.width = Math.floor(targetWidth * this.dpr);
        this.canvas.height = Math.floor(targetHeight * this.dpr);
        this.canvas.style.width = `${targetWidth}px`;
        this.canvas.style.height = `${targetHeight}px`;
        this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
        this.layoutGeometry();
    }

    loadConfig(waterConfig, elements = []) {
        if (!waterConfig) {
            this.vessels = [];
            this.siphons = [];
            return;
        }
        this.tolerance = waterConfig.tolerance ?? 2.0;
        this.seaFogEnabled = Boolean(waterConfig.seaFogEnabled);
        this.underwaterEnabled = Boolean(waterConfig.underwaterEnabled);
        this.initialPressurePsi = waterConfig.initialPressurePsi ?? 15;
        this.pressurePsi = this.initialPressurePsi;
        this.minGatePressurePsi = waterConfig.minGatePressurePsi ?? 0;
        this.maxGatePressurePsi = waterConfig.maxGatePressurePsi ?? 100;
        this.stormEnabled = Boolean(waterConfig.stormEnabled);
        this.stormState = { blackoutActive: false, activeCircuits: new Set() };
        this.iceEnabled = Boolean(waterConfig.iceEnabled);
        this.initialTempC = waterConfig.initialTempC ?? 15;
        this.temperatureC = this.initialTempC;
        this.minMeltTempC = waterConfig.minMeltTempC ?? 5;
        this.overgrownEnabled = Boolean(waterConfig.overgrownEnabled);
        this.clockworkEnabled = Boolean(waterConfig.clockworkEnabled);
        this.clockworkState = { pumpActive: false, escapementOn: false };
        this.gravityEnabled = Boolean(waterConfig.gravityEnabled);
        this.gravityDir = 1;
        this.phantomEnabled = Boolean(waterConfig.phantomEnabled);
        this.volcanoEnabled = Boolean(waterConfig.volcanoEnabled);
        this.volcanoVentOffset = 0;
        this.quenchAllCooldown = 0;
        this.coolBeamChannels = new Set();
        this.cosmicEnabled = Boolean(waterConfig.cosmicEnabled);
        this.abyssalEnabled = Boolean(waterConfig.abyssalEnabled);
        this.finalBeaconEnabled = Boolean(waterConfig.finalBeaconEnabled);
        this.gateLightMap = {};

        this.vessels = (waterConfig.vessels || []).map(v => ({
            id: v.id,
            label: v.label,
            capacity: v.capacity,
            initialLevel: v.initialLevel,
            level: v.initialLevel,
            targetLevel: v.targetLevel,
            heatC: this.volcanoEnabled ? (waterConfig.initialTempC ?? 82) : 15,
            discovered: !(this.overgrownEnabled && v.id === 'C') && !(this.abyssalEnabled && (v.id === 'C' || v.id === 'D')),
            gateActivated: false,
            waveEnergy: 0.2,
            bubbles: Array.from({ length: 8 }, () => ({
                rx: 0.15 + Math.random() * 0.7,
                ry: Math.random(),
                r: 1.1 + Math.random() * 1.8,
                speed: 0.18 + Math.random() * 0.25
            })),
            bounds: { x: 0, y: 0, width: 64, height: 120 }
        }));

        this.siphons = (waterConfig.siphons || []).map((s, idx) => ({
            id: s.id,
            label: s.label,
            fromVesselId: s.fromVesselId,
            toVesselId: s.toVesselId,
            flowRate: s.defaultFlowRate || 10,
            defaultFlowRate: s.defaultFlowRate || 10,
            active: Boolean(s.initiallyActive),
            iceBlocked: Boolean(waterConfig.iceEnabled),
            meltProgress: waterConfig.iceEnabled ? 0.0 : 1.0,
            discovered: !(this.overgrownEnabled && (s.id === 's-ac' || s.id === 's-bc' || s.id === 's-ca')) &&
                !(this.abyssalEnabled && (s.id === 's-bc' || s.id === 's-bd' || s.id === 's-cd' || s.id === 's-da')),
            gravityPolarity: (waterConfig.cosmicEnabled && (s.id === 's-cd' || s.id === 's-da' || s.id === 's-bd'))
                ? -1
                : waterConfig.cosmicEnabled
                    ? 1
                    : (waterConfig.gravityEnabled && (s.id === 's-bc' || s.id === 's-ca')) ? -1 : waterConfig.gravityEnabled ? 1 : 0,
            flowing: false,
            dripClock: 0,
            arcTier: idx,
            valvePos: { x: 0, y: 0, r: 13 }
        }));

        this.droplets = [];
        this.splashes = [];
        this.gateSystem.loadConfig(waterConfig, elements);
        this.layoutGeometry();
        this.evaluateGates(false);
    }

    setGateLightMap(gateLightMap) {
        this.gateLightMap = gateLightMap || {};
    }

    setStormState(stormState = {}) {
        this.stormState = {
            blackoutActive: Boolean(stormState.blackoutActive),
            activeCircuits: stormState.activeCircuits instanceof Set ? stormState.activeCircuits : new Set()
        };
    }

    setClockworkState(clockworkState = {}) {
        this.clockworkState = {
            pumpActive: Boolean(clockworkState.pumpActive),
            escapementOn: Boolean(clockworkState.escapementOn)
        };
    }

    toggleGravityDirection() {
        if (!this.gravityEnabled && !this.cosmicEnabled) {
            return;
        }
        this.gravityDir = this.gravityDir > 0 ? -1 : 1;
        this.gateSystem.update(0, this.vessels, this.gateLightMap, this.pressurePsi, this.stormState, this.temperatureC, this.clockworkState, this.gravityDir);
        this.evaluateGates(true);
        this.onGravityChange?.(this.gravityDir);
        this.callbacks.onStateTick?.(this.getSnapshot());
    }

    setCoolBeamChannels(channels) {
        this.coolBeamChannels = channels instanceof Set ? channels : new Set();
    }

    triggerCoolingValve(channelId, boosted = false) {
        if (!this.volcanoEnabled) {
            return 0;
        }
        const drop = boosted ? 34 : 28;
        for (const v of this.vessels) {
            const matchAB = channelId === 'cool-ab' && (v.id === 'A' || v.id === 'B');
            const matchCD = channelId === 'cool-cd' && (v.id === 'C' || v.id === 'D');
            if (matchAB || matchCD || (!matchAB && !matchCD && !channelId)) {
                v.heatC = Math.max(32, (v.heatC ?? 82) - drop);
                v.waveEnergy = Math.min(1, v.waveEnergy + 0.45);
            }
        }
        this.gateSystem.update(0, this.vessels, this.gateLightMap, this.pressurePsi, this.stormState, this.temperatureC, this.clockworkState, this.gravityDir);
        this.evaluateGates(true);
        this.callbacks.onStateTick?.(this.getSnapshot());
        return drop;
    }

    triggerEmergencyCool() {
        if (!this.volcanoEnabled || this.quenchAllCooldown > 0) {
            return false;
        }
        this.quenchAllCooldown = 6.0;
        for (const v of this.vessels) {
            v.heatC = Math.max(32, (v.heatC ?? 82) - 22);
            v.waveEnergy = Math.min(1, v.waveEnergy + 0.5);
        }
        this.gateSystem.update(0, this.vessels, this.gateLightMap, this.pressurePsi, this.stormState, this.temperatureC, this.clockworkState, this.gravityDir);
        this.evaluateGates(true);
        this.callbacks.onStateTick?.(this.getSnapshot());
        return true;
    }

    ventVolcanoPressure() {
        if (!this.volcanoEnabled) {
            return;
        }
        this.volcanoVentOffset = Math.max(-16, this.volcanoVentOffset - 10);
        const surgePsi = 25 + 12.5 * Math.sin(this.timeSec * 0.78) + this.volcanoVentOffset;
        this.pressurePsi = Math.max(12, Math.min(38, surgePsi));
        this.gateSystem.update(0, this.vessels, this.gateLightMap, this.pressurePsi, this.stormState, this.temperatureC, this.clockworkState, this.gravityDir);
        this.evaluateGates(true);
        this.callbacks.onStateTick?.(this.getSnapshot());
    }

    unlockOvergrownDiscovery(activeChannels = new Set()) {
        if (!this.overgrownEnabled) {
            return;
        }
        let changed = false;
        const westOpen = activeChannels.has('passage-west');
        const eastOpen = activeChannels.has('passage-east');

        for (const v of this.vessels) {
            if (v.id === 'C' && westOpen && !v.discovered) {
                v.discovered = true;
                changed = true;
            }
        }
        for (const g of this.gateSystem.gates) {
            if (g.vesselId === 'C' && westOpen && g.discovered === false) {
                g.discovered = true;
                changed = true;
            }
        }
        for (const s of this.siphons) {
            if (s.id === 's-ac' && westOpen && !s.discovered) {
                s.discovered = true;
                changed = true;
            }
            if ((s.id === 's-bc' || s.id === 's-ca') && eastOpen && !s.discovered) {
                s.discovered = true;
                changed = true;
            }
        }
        if (changed) {
            const snap = this.getSnapshot();
            this.onDiscoveryChange?.(snap);
            this.callbacks.onStateTick?.(snap);
        }
    }

    unlockAbyssalDiscovery(activeChannels = new Set()) {
        if (!this.abyssalEnabled) {
            return;
        }
        let changed = false;
        const westOpen = activeChannels.has('bulkhead-west');
        const eastOpen = activeChannels.has('bulkhead-east');

        for (const v of this.vessels) {
            if ((v.id === 'C' && westOpen && !v.discovered) || (v.id === 'D' && eastOpen && !v.discovered)) {
                v.discovered = true;
                changed = true;
            }
        }
        for (const g of this.gateSystem.gates) {
            if ((g.vesselId === 'C' && westOpen && g.discovered === false) || (g.vesselId === 'D' && eastOpen && g.discovered === false)) {
                g.discovered = true;
                changed = true;
            }
        }
        for (const s of this.siphons) {
            if ((s.id === 's-bc' || s.id === 's-bd') && westOpen && !s.discovered) {
                s.discovered = true;
                changed = true;
            }
            if ((s.id === 's-cd' || s.id === 's-da') && eastOpen && !s.discovered) {
                s.discovered = true;
                changed = true;
            }
        }
        if (changed) {
            const snap = this.getSnapshot();
            this.onDiscoveryChange?.(snap);
            this.callbacks.onStateTick?.(snap);
        }
    }

    setPressurePsi(psi) {
        const clamped = Math.max(10, Math.min(40, Math.round(Number(psi) || 15)));
        if (clamped === this.pressurePsi) {
            return;
        }
        this.pressurePsi = clamped;
        this.gateSystem.update(0, this.vessels, this.gateLightMap, this.pressurePsi);
        this.evaluateGates(true);
        this.onPressureChange?.(this.pressurePsi);
        this.callbacks.onStateTick?.(this.getSnapshot());
    }

    setTemperatureC(tempC) {
        const clamped = Math.max(-15, Math.min(20, Math.round(Number(tempC) || 0)));
        if (clamped === this.temperatureC) {
            return;
        }
        this.temperatureC = clamped;
        this.gateSystem.update(0, this.vessels, this.gateLightMap, this.pressurePsi, this.stormState, this.temperatureC);
        this.evaluateGates(true);
        this.onTemperatureChange?.(this.temperatureC);
        this.callbacks.onStateTick?.(this.getSnapshot());
    }

    resetVessels() {
        this.pressurePsi = this.initialPressurePsi;
        this.temperatureC = this.initialTempC;
        this.gravityDir = 1;
        for (const v of this.vessels) {
            v.level = v.initialLevel;
            v.waveEnergy = 0.35;
            v.discovered = !(this.overgrownEnabled && v.id === 'C');
        }
        for (const s of this.siphons) {
            s.active = false;
            s.flowing = false;
            s.flowRate = s.defaultFlowRate;
            s.iceBlocked = this.iceEnabled;
            s.meltProgress = this.iceEnabled ? 0.0 : 1.0;
            s.discovered = !(this.overgrownEnabled && (s.id === 's-ac' || s.id === 's-bc' || s.id === 's-ca'));
        }
        this.droplets = [];
        this.splashes = [];
        this.gateSystem.reset();
        this.evaluateGates(true);
        this.onPressureChange?.(this.pressurePsi);
        this.onTemperatureChange?.(this.temperatureC);
        const snap = this.getSnapshot();
        this.onDiscoveryChange?.(snap);
        this.callbacks.onStateTick?.(snap);
    }

    layoutGeometry() {
        const count = this.vessels.length;
        if (!count) {
            return;
        }
        const w = this.logicalWidth;
        const h = this.logicalHeight;
        const vesselW = Math.min(78, Math.max(46, Math.floor((w - 60) / (count * 2.1))));
        const vesselH = Math.max(88, h - 154);
        const topY = 60;
        const usableSpan = w - 64;
        const step = usableSpan / count;

        this.vessels.forEach((v, idx) => {
            const cx = 32 + step * (idx + 0.5);
            const elevOffset = this.gravityEnabled ? (idx === 1 ? 12 : idx === 2 ? -10 : -2) : 0;
            v.baseY = topY + elevOffset;
            v.bounds = {
                x: Math.round(cx - vesselW * 0.5),
                y: v.baseY,
                width: vesselW,
                height: vesselH
            };
        });

        this.siphons.forEach((s, idx) => {
            const fromV = this.vessels.find(v => v.id === s.fromVesselId);
            const toV = this.vessels.find(v => v.id === s.toVesselId);
            if (!fromV || !toV) {
                return;
            }
            const fx = fromV.bounds.x + fromV.bounds.width * 0.5;
            const tx = toV.bounds.x + toV.bounds.width * 0.5;
            const midX = (fx + tx) * 0.5;
            const archY = 18 + (idx % 3) * 14;
            s.valvePos = { x: midX, y: archY, r: 12 };
        });

        this.gateSystem.layoutGates(this.vessels);
    }

    toggleSiphon(siphonId) {
        const siphon = this.siphons.find(s => s.id === siphonId);
        if (!siphon || siphon.discovered === false) {
            return;
        }
        if (this.iceEnabled && siphon.iceBlocked) {
            if (this.temperatureC < this.minMeltTempC) {
                this.callbacks.onTimingPenalty?.({
                    penaltySeconds: 0,
                    reason: `\u2744 ${siphon.label} frozen solid! Raise Chamber Temp >= +${Math.round(this.minMeltTempC)}\u00b0C to melt.`
                });
                return;
            }
            siphon.meltProgress = Math.min(1.0, siphon.meltProgress + 0.5);
            if (siphon.meltProgress >= 1.0) {
                siphon.iceBlocked = false;
                siphon.active = true;
            }
            this.callbacks.onSiphonChanged?.(this.getSnapshot());
            return;
        }
        if ((this.gravityEnabled || this.cosmicEnabled) && siphon.gravityPolarity && siphon.gravityPolarity !== this.gravityDir) {
            this.callbacks.onTimingPenalty?.({
                penaltySeconds: 0,
                reason: `${siphon.label} requires ${siphon.gravityPolarity < 0 ? 'INVERTED (\u2191)' : 'NORMAL (\u2193)'} Gravity!`
            });
            return;
        }
        siphon.active = !siphon.active;
        this.callbacks.onSiphonChanged?.(this.getSnapshot());
    }

    setSiphonActive(siphonId, active) {
        const siphon = this.siphons.find(s => s.id === siphonId);
        if (!siphon) {
            return;
        }
        siphon.active = Boolean(active);
        this.callbacks.onSiphonChanged?.(this.getSnapshot());
    }

    setSiphonFlowRate(siphonId, flowRate) {
        const siphon = this.siphons.find(s => s.id === siphonId);
        if (!siphon) {
            return;
        }
        siphon.flowRate = Math.max(2, Math.min(24, Number(flowRate) || 10));
        this.callbacks.onSiphonChanged?.(this.getSnapshot());
    }

    getSnapshot() {
        const gateSnap = this.gateSystem.getSnapshot();
        return {
            vessels: this.vessels.map(v => ({
                id: v.id,
                label: v.label,
                capacity: v.capacity,
                level: v.level,
                targetLevel: v.targetLevel,
                heatC: v.heatC ?? this.temperatureC,
                discovered: v.discovered !== false,
                phantomMirage: this.phantomEnabled && v.id === 'X',
                truthRevealed: !this.phantomEnabled || Boolean(this.gateLightMap['gate-' + v.id]),
                gateActivated: v.gateActivated
            })),
            siphons: this.siphons.map(s => ({
                id: s.id,
                label: s.label,
                fromVesselId: s.fromVesselId,
                toVesselId: s.toVesselId,
                flowRate: s.flowRate,
                liveFlowRate: s.liveFlowRate ?? s.flowRate,
                active: s.active,
                iceBlocked: Boolean(s.iceBlocked),
                meltProgress: s.meltProgress ?? 1.0,
                discovered: s.discovered !== false,
                flowing: s.flowing
            })),
            overgrownEnabled: this.overgrownEnabled,
            abyssalEnabled: this.abyssalEnabled,
            finalBeaconEnabled: this.finalBeaconEnabled,
            clockworkEnabled: this.clockworkEnabled,
            pumpActive: this.clockworkState.pumpActive,
            escapementOn: this.clockworkState.escapementOn,
            gravityEnabled: this.gravityEnabled,
            gravityDir: this.gravityDir,
            phantomEnabled: this.phantomEnabled,
            phantomTruthCount: this.vessels.filter(v => v.id !== 'X' && Boolean(this.gateLightMap['gate-' + v.id])).length,
            volcanoEnabled: this.volcanoEnabled,
            quenchAllCooldown: this.quenchAllCooldown,
            overheatedCount: this.vessels.filter(v => (v.heatC ?? 15) > 80).length,
            cosmicEnabled: this.cosmicEnabled,
            cosmicStage: this.cosmicEnabled
                ? (this.allGatesActive ? 3 : (this.gravityDir < 0 ? 2 : 1))
                : 0,
            underwaterEnabled: this.underwaterEnabled,
            pressurePsi: this.pressurePsi,
            minGatePressurePsi: this.minGatePressurePsi,
            maxGatePressurePsi: this.maxGatePressurePsi,
            stormEnabled: this.stormEnabled,
            blackoutActive: this.stormState.blackoutActive,
            iceEnabled: this.iceEnabled,
            temperatureC: this.temperatureC,
            minMeltTempC: this.minMeltTempC,
            gates: gateSnap.gates,
            chained: gateSnap.chained,
            activatedCount: gateSnap.openCount,
            totalVessels: gateSnap.totalGates || this.vessels.length,
            allGatesActive: this.allGatesActive
        };
    }

    update(dt) {
        if (!this.vessels.length) {
            return;
        }
        this.timeSec += dt;

        // Animate moving vessel mechanical platforms (Level 8) or hovering islands (Level 9 / Level 12)
        if (this.clockworkEnabled || this.gravityEnabled || this.cosmicEnabled) {
            this.vessels.forEach((v, idx) => {
                if (typeof v.baseY === 'number') {
                    const amp = this.clockworkEnabled ? 9 : 6;
                    const freq = this.clockworkEnabled ? 1.45 : 1.15;
                    v.bounds.y = Math.round(v.baseY + Math.sin(this.timeSec * freq + idx * 2.1) * amp);
                }
            });
        }

        // Level 11 volcanic pressure oscillations & continuous vessel heating
        if (this.volcanoEnabled) {
            this.quenchAllCooldown = Math.max(0, this.quenchAllCooldown - dt);
            this.volcanoVentOffset += (0 - this.volcanoVentOffset) * Math.min(1, dt * 0.24);
            const surgePsi = 25 + 12.5 * Math.sin(this.timeSec * 0.78) + this.volcanoVentOffset;
            this.pressurePsi = Math.max(12, Math.min(38, surgePsi));

            for (const v of this.vessels) {
                const chan = (v.id === 'A' || v.id === 'B') ? 'cool-ab' : 'cool-cd';
                const passiveCool = this.coolBeamChannels.has(chan) ? 1.85 : 0;
                const nextHeat = (v.heatC ?? 82) + (1.35 - passiveCool) * dt;
                v.heatC = Math.max(30, Math.min(105, nextHeat));
                if (v.heatC > 80) {
                    v.waveEnergy = Math.max(v.waveEnergy, 0.55);
                }
            }
        }

        // 1. Thaw/refreeze pipes & transfer water through active siphons
        for (const s of this.siphons) {
            if (this.iceEnabled) {
                if (this.temperatureC >= this.minMeltTempC && s.iceBlocked) {
                    const passiveMelt = (0.045 + (this.temperatureC - this.minMeltTempC) * 0.012) * dt;
                    s.meltProgress = Math.min(1.0, s.meltProgress + passiveMelt);
                    if (s.meltProgress >= 1.0) {
                        s.iceBlocked = false;
                    }
                } else if (this.temperatureC <= -5 && !s.active) {
                    s.meltProgress = Math.max(0.0, s.meltProgress - 0.06 * dt);
                    if (s.meltProgress <= 0.2) {
                        s.iceBlocked = true;
                    }
                }
            }

            const fromV = this.vessels.find(v => v.id === s.fromVesselId);
            const toV = this.vessels.find(v => v.id === s.toVesselId);
            s.flowing = false;

            const tempFactor = this.iceEnabled
                ? Math.max(0.5, Math.min(1.5, 1 + this.temperatureC * 0.025))
                : 1.0;
            const pressureScale = this.underwaterEnabled ? (0.75 + this.pressurePsi / 40) : 1.0;
            const stormFactor = this.stormEnabled
                ? Math.max(0.28, 1 + 0.44 * Math.sin(this.timeSec * 3.1 + s.arcTier * 1.7) + (this.stormState.blackoutActive ? -0.35 : 0))
                : 1.0;
            const pumpFactor = this.clockworkEnabled
                ? (this.clockworkState.pumpActive ? (1.1 + 0.45 * Math.max(0, Math.sin(this.timeSec * 3.2))) : 0.25)
                : 1.0;
            const volcanoHot = this.volcanoEnabled && ((fromV?.heatC ?? 60) > 80 || (toV?.heatC ?? 60) > 80);
            const volcanoFactor = this.volcanoEnabled
                ? ((0.72 + this.pressurePsi / 34) * (volcanoHot ? 1.25 : 1.0))
                : 1.0;
            const cosmicFactor = this.cosmicEnabled
                ? (1.0 + 0.25 * Math.sin(this.timeSec * 1.8 + s.arcTier))
                : 1.0;
            s.liveFlowRate = s.flowRate * tempFactor * pressureScale * stormFactor * pumpFactor * volcanoFactor * cosmicFactor;

            if (!s.active || s.iceBlocked || !fromV || !toV) {
                continue;
            }
            if ((this.gravityEnabled || this.cosmicEnabled) && s.gravityPolarity && s.gravityPolarity !== this.gravityDir) {
                continue;
            }
            if (fromV.level <= 0.01 || toV.level >= toV.capacity - 0.01) {
                continue;
            }

            const delta = Math.min(s.liveFlowRate * dt, fromV.level, toV.capacity - toV.level);
            if (delta > 0) {
                fromV.level -= delta;
                toV.level += delta;
                s.flowing = true;

                fromV.waveEnergy = Math.min(1, fromV.waveEnergy + dt * 1.4);
                toV.waveEnergy = Math.min(1, toV.waveEnergy + dt * 2.4);

                // Spawn falling water droplets proportional to flowRate
                const dripInterval = Math.max(0.055, 0.38 - s.flowRate * 0.013);
                s.dripClock += dt;
                if (s.dripClock >= dripInterval) {
                    s.dripClock = 0;
                    this.spawnDroplet(toV, s.flowRate);
                }
            }
        }

        // 2. Update vessels' wave energy & rising/falling micro-bubbles
        for (const v of this.vessels) {
            v.waveEnergy = Math.max(0.12, v.waveEnergy - dt * 0.85);
            for (const b of v.bubbles) {
                b.ry += (this.gravityDir < 0 ? 1 : -1) * b.speed * dt;
                if (b.ry < 0.05) {
                    b.ry = 0.96;
                    b.rx = 0.12 + Math.random() * 0.76;
                } else if (b.ry > 0.96) {
                    b.ry = 0.05;
                    b.rx = 0.12 + Math.random() * 0.76;
                }
            }
        }

        // 3. Update falling/rising siphon droplets & surface splashes
        for (const drop of this.droplets) {
            const target = this.vessels.find(v => v.id === drop.vesselId);
            if (!target) {
                drop.active = false;
                continue;
            }
            drop.vy += 420 * this.gravityDir * dt;
            drop.y += drop.vy * dt;

            const surfaceY = this.getWaterSurfaceY(target);
            const hit = this.gravityDir < 0 ? drop.y <= surfaceY : drop.y >= surfaceY;
            if (hit) {
                drop.active = false;
                this.splashes.push({
                    x: drop.x,
                    y: surfaceY,
                    rx: 2,
                    alpha: 0.75,
                    active: true
                });
            }
        }
        this.droplets = this.droplets.filter(d => d.active);

        for (const splash of this.splashes) {
            splash.rx += 34 * dt;
            splash.alpha -= 2.1 * dt;
            if (splash.alpha <= 0) {
                splash.active = false;
            }
        }
        this.splashes = this.splashes.filter(s => s.active);

        if (this.underwaterEnabled) {
            for (const ub of this.underwaterBubbles) {
                ub.y -= ub.speed * dt;
                if (ub.y < -0.05) {
                    ub.y = 1.05;
                    ub.x = Math.random();
                }
            }
        }

        // 4. Evaluate water targets, optical gate beams & connected timed gates
        this.gateSystem.update(dt, this.vessels, this.gateLightMap, this.pressurePsi, this.stormState, this.temperatureC, this.clockworkState, this.gravityDir);
        this.evaluateGates(true);
    }

    spawnDroplet(toVessel, flowRate) {
        const b = toVessel.bounds;
        const nozzleX = b.x + b.width * 0.5 + (Math.random() - 0.5) * 8;
        const nozzleY = this.gravityDir < 0 ? (b.y + b.height - 8) : (b.y + 8);
        this.droplets.push({
            vesselId: toVessel.id,
            x: nozzleX,
            y: nozzleY,
            vy: (45 + flowRate * 5) * this.gravityDir,
            r: Math.min(4, 2.1 + flowRate * 0.08),
            active: true
        });
    }

    getWaterSurfaceY(vessel) {
        const b = vessel.bounds;
        const fillRatio = Math.max(0, Math.min(1, vessel.level / vessel.capacity));
        return this.gravityDir < 0
            ? b.y + fillRatio * b.height
            : b.y + b.height - fillRatio * b.height;
    }

    evaluateGates(notify) {
        let changed = false;
        for (const v of this.vessels) {
            const gate = this.gateSystem.gates.find(g => g.vesselId === v.id);
            const isOpen = this.gateSystem.singleGate
                ? Math.abs(v.level - v.targetLevel) <= this.tolerance
                : gate
                    ? (gate.state === 'open' || gate.state === 'warning')
                    : Math.abs(v.level - v.targetLevel) <= this.tolerance;
            if (v.gateActivated !== isOpen) {
                v.gateActivated = isOpen;
                changed = true;
            }
        }
        const allOpen = this.gateSystem.allGatesOpen;
        const gateTotalChanged = allOpen !== this.allGatesActive;
        this.allGatesActive = allOpen;

        if (notify && (changed || gateTotalChanged || this.siphons.some(s => s.flowing))) {
            this.callbacks.onStateTick?.(this.getSnapshot());
        }
    }

    render() {
        const ctx = this.ctx;
        const w = this.logicalWidth;
        const h = this.logicalHeight;

        ctx.clearRect(0, 0, w, h);

        // Subtle brass chamber backdrop (flooded observatory, thunderstorm, volcanic, cosmic, final or glacial ice)
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, this.finalBeaconEnabled ? '#091f36' : this.cosmicEnabled ? '#07061e' : this.volcanoEnabled ? '#1e0804' : this.underwaterEnabled ? '#06202e' : this.stormEnabled ? '#090e1c' : this.iceEnabled ? '#091b2c' : '#0a1423');
        bg.addColorStop(1, this.finalBeaconEnabled ? '#030b18' : this.cosmicEnabled ? '#03020d' : this.volcanoEnabled ? '#090302' : this.underwaterEnabled ? '#03101a' : this.stormEnabled ? '#04060d' : this.iceEnabled ? '#040e19' : '#050b13');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        if (this.finalBeaconEnabled) {
            this.drawFinalBeaconWaterBackdrop(ctx, w, h);
        }

        if (this.cosmicEnabled) {
            this.drawCosmicWaterBackdrop(ctx, w, h);
        }
        if (this.volcanoEnabled) {
            this.drawVolcanoWaterBackdrop(ctx, w, h);
        }

        if (this.underwaterEnabled) {
            this.drawSubmergedBackdrop(ctx, w, h);
        }
        if (this.stormEnabled) {
            this.drawStormWaterBackdrop(ctx, w, h);
        }
        if (this.iceEnabled) {
            this.drawIceWaterBackdrop(ctx, w, h);
        }
        if (this.clockworkEnabled) {
            this.drawClockworkWaterBackdrop(ctx, w, h);
        }
        if (this.gravityEnabled) {
            this.drawGravityWaterBackdrop(ctx, w, h);
        }
        if (this.phantomEnabled) {
            this.drawPhantomWaterBackdrop(ctx, w, h);
        }

        // Draw siphon arches & stopcock valves (skip hidden overgrown conduits)
        for (const s of this.siphons) {
            if (s.discovered === false) {
                continue;
            }
            this.drawSiphon(ctx, s);
        }

        // Draw glass vessels, water levels, animations, and target indicators
        this.vessels.forEach((v, idx) => {
            this.drawVessel(ctx, v, idx);
        });

        // Draw connected brass sluice gates & timed countdown windows
        this.gateSystem.render(ctx);

        // Draw falling droplets & surface splashes
        this.drawDropletsAndSplashes(ctx);

        // Drifting sea fog that periodically obscures distant target indicators (Level 2+)
        if (this.seaFogEnabled) {
            this.drawSeaFogOverlay(ctx, w, h);
        }
    }

    drawSiphon(ctx, siphon) {
        const fromV = this.vessels.find(v => v.id === siphon.fromVesselId);
        const toV = this.vessels.find(v => v.id === siphon.toVesselId);
        if (!fromV || !toV) {
            return;
        }

        const fx = fromV.bounds.x + fromV.bounds.width * 0.5;
        const fy = fromV.bounds.y + 4;
        const tx = toV.bounds.x + toV.bounds.width * 0.5;
        const ty = toV.bounds.y + 4;
        const vx = siphon.valvePos.x;
        const vy = siphon.valvePos.y;

        ctx.save();
        // Outer copper/glass pipe (or frost-encased pipe)
        ctx.strokeStyle = siphon.iceBlocked
            ? 'rgba(176, 236, 255, 0.78)'
            : siphon.active
                ? 'rgba(92, 230, 255, 0.72)'
                : 'rgba(164, 132, 74, 0.45)';
        ctx.lineWidth = siphon.iceBlocked ? 8 : 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(fx, fy);
        ctx.quadraticCurveTo(fx, vy, vx, vy);
        ctx.quadraticCurveTo(tx, vy, tx, ty);
        ctx.stroke();

        // Frosted rime crystal sheath when ice-blocked
        if (siphon.iceBlocked) {
            ctx.strokeStyle = 'rgba(232, 252, 255, 0.85)';
            ctx.lineWidth = 2.4;
            ctx.setLineDash([4, 4]);
            ctx.beginPath();
            ctx.moveTo(fx, fy);
            ctx.quadraticCurveTo(fx, vy, vx, vy);
            ctx.quadraticCurveTo(tx, vy, tx, ty);
            ctx.stroke();
            ctx.setLineDash([]);
        }

        // Inner animated flow stream when actively transferring
        if (siphon.flowing) {
            ctx.strokeStyle = '#c8fbff';
            ctx.lineWidth = 2.4;
            ctx.setLineDash([7, 7]);
            ctx.lineDashOffset = -this.timeSec * (18 + siphon.flowRate * 2.5);
            ctx.beginPath();
            ctx.moveTo(fx, fy);
            ctx.quadraticCurveTo(fx, vy, vx, vy);
            ctx.quadraticCurveTo(tx, vy, tx, ty);
            ctx.stroke();
            ctx.setLineDash([]);
        }

        // Brass Stopcock Valve Handle at apex
        const hovered = this.hoveredSiphonId === siphon.id;
        ctx.fillStyle = siphon.active ? '#103549' : '#1b1d24';
        ctx.strokeStyle = siphon.active ? '#5ce6ff' : hovered ? '#f7da8c' : '#b88535';
        ctx.lineWidth = hovered ? 2.6 : 2;
        ctx.beginPath();
        ctx.arc(vx, vy, siphon.valvePos.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Valve cross-bar (or crystalline snowflake lock when ice-blocked)
        if (siphon.iceBlocked) {
            ctx.strokeStyle = '#bdf4ff';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(vx - 5, vy);
            ctx.lineTo(vx + 5, vy);
            ctx.moveTo(vx, vy - 5);
            ctx.lineTo(vx, vy + 5);
            ctx.moveTo(vx - 3.5, vy - 3.5);
            ctx.lineTo(vx + 3.5, vy + 3.5);
            ctx.moveTo(vx + 3.5, vy - 3.5);
            ctx.lineTo(vx - 3.5, vy + 3.5);
            ctx.stroke();
        } else {
            ctx.strokeStyle = siphon.active ? '#5be4a8' : '#f7da8c';
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            if (siphon.active) {
                ctx.moveTo(vx, vy - 6);
                ctx.lineTo(vx, vy + 6);
            } else {
                ctx.moveTo(vx - 6, vy);
                ctx.lineTo(vx + 6, vy);
            }
            ctx.stroke();
        }
        ctx.restore();
    }

    drawSeaFogOverlay(ctx, w, h) {
        ctx.save();
        // Distant vessels sit further right; fade fog gently away from the foreground left control
        for (const plume of this.fogPlumes) {
            const px = (((plume.baseX + this.timeSec * plume.speed) % 1.35 + 1.35) % 1.35 - 0.15) * w;
            const py = (plume.yFrac + Math.sin(this.timeSec * 0.9 + plume.phase) * 0.06) * h;
            const rx = plume.rx * w;
            const ry = plume.ry * h;

            // Keep left Vessel A mostly clear while rolling dense sea fog across distant Vessels B & C
            const edgeFade = Math.max(0.25, Math.min(1, (px - w * 0.14) / (w * 0.25)));
            ctx.save();
            ctx.translate(px, py);
            ctx.scale(1, ry / Math.max(1, rx));
            const grad = ctx.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
            grad.addColorStop(0, `rgba(188, 224, 240, ${(0.52 * edgeFade).toFixed(3)})`);
            grad.addColorStop(0.55, `rgba(126, 182, 212, ${(0.28 * edgeFade).toFixed(3)})`);
            grad.addColorStop(1, 'rgba(126, 182, 212, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(0, 0, rx, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        // Thin refractive mist ribbon across the water gauges
        const bandY = h * 0.45 + Math.sin(this.timeSec * 0.75) * 18;
        const ribbon = ctx.createLinearGradient(w * 0.18, bandY - 14, w, bandY + 14);
        ribbon.addColorStop(0, 'rgba(120, 220, 255, 0)');
        ribbon.addColorStop(0.45, 'rgba(170, 232, 250, 0.14)');
        ribbon.addColorStop(0.75, 'rgba(255, 206, 134, 0.11)');
        ribbon.addColorStop(1, 'rgba(120, 220, 255, 0)');
        ctx.fillStyle = ribbon;
        ctx.fillRect(w * 0.18, bandY - 14, w * 0.82, 28);
        ctx.restore();
    }

    drawSubmergedBackdrop(ctx, w, h) {
        ctx.save();
        // Slanted underwater light shafts piercing the sunken chamber
        for (let i = 0; i < 3; i++) {
            const xTop = w * (0.15 + i * 0.3) + Math.sin(this.timeSec * 0.45 + i) * 18;
            const shaft = ctx.createLinearGradient(xTop, 0, xTop + 40, h);
            shaft.addColorStop(0, 'rgba(92, 240, 224, 0.08)');
            shaft.addColorStop(1, 'rgba(20, 90, 110, 0)');
            ctx.fillStyle = shaft;
            ctx.beginPath();
            ctx.moveTo(xTop - 26, 0);
            ctx.lineTo(xTop + 26, 0);
            ctx.lineTo(xTop + 76, h);
            ctx.lineTo(xTop + 6, h);
            ctx.closePath();
            ctx.fill();
        }

        // Ambient rising bubbles across the flooded observatory
        for (const ub of this.underwaterBubbles) {
            const bx = ub.x * w + Math.sin(this.timeSec * 2 + ub.wobble) * 5;
            const by = ub.y * h;
            ctx.strokeStyle = 'rgba(130, 245, 255, 0.38)';
            ctx.fillStyle = 'rgba(170, 250, 255, 0.12)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(bx, by, ub.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }

        // Compact hydrostatic manometer readout in top-right corner
        const ok = this.pressurePsi >= this.minGatePressurePsi && this.pressurePsi <= this.maxGatePressurePsi;
        ctx.fillStyle = 'rgba(5, 18, 28, 0.82)';
        ctx.strokeStyle = ok ? '#5be4a8' : '#66e8ff';
        ctx.lineWidth = 1.4;
        ctx.fillRect(w - 152, 8, 142, 34);
        ctx.strokeRect(w - 152, 8, 142, 34);
        ctx.textAlign = 'left';
        ctx.font = 'bold 10px Consolas, monospace';
        ctx.fillStyle = ok ? '#96ffd2' : '#9fefff';
        ctx.fillText(`HYDRO PRESSURE: ${Math.round(this.pressurePsi)} PSI`, w - 144, 22);
        ctx.font = '9px Consolas, monospace';
        ctx.fillStyle = ok ? '#5be4a8' : '#ffbe4f';
        ctx.fillText(`GATE BAND: ${Math.round(this.minGatePressurePsi)}-${Math.round(this.maxGatePressurePsi)} PSI`, w - 144, 35);
        ctx.restore();
    }

    drawStormWaterBackdrop(ctx, w, h) {
        ctx.save();
        // Diagonal wind-blown rain streaks inside the storm deck
        ctx.strokeStyle = 'rgba(136, 214, 255, 0.14)';
        ctx.lineWidth = 1;
        for (let i = 0; i < 18; i++) {
            const rx = ((i * 73 + this.timeSec * 140) % (w + 60)) - 30;
            const ry = ((i * 47 + this.timeSec * 290) % (h + 40)) - 20;
            ctx.beginPath();
            ctx.moveTo(rx, ry);
            ctx.lineTo(rx - 8, ry + 18);
            ctx.stroke();
        }

        // Compact Lightning Grid Power indicator in top-right corner
        const alphaOn = !this.stormState.blackoutActive && this.stormState.activeCircuits.has('circuit-alpha');
        const betaOn = !this.stormState.blackoutActive && this.stormState.activeCircuits.has('circuit-beta');
        ctx.fillStyle = this.stormState.blackoutActive ? 'rgba(62, 18, 28, 0.86)' : 'rgba(8, 16, 30, 0.84)';
        ctx.strokeStyle = this.stormState.blackoutActive ? '#ff6e7a' : (alphaOn && betaOn) ? '#5be4a8' : '#ffd56b';
        ctx.lineWidth = 1.4;
        ctx.fillRect(w - 166, 8, 156, 34);
        ctx.strokeRect(w - 166, 8, 156, 34);
        ctx.textAlign = 'left';
        ctx.font = 'bold 9.5px Consolas, monospace';
        ctx.fillStyle = this.stormState.blackoutActive ? '#ffb8bf' : '#ffd56b';
        ctx.fillText(
            this.stormState.blackoutActive ? '\u26a1 GRID SURGE OUTAGE!' : '\u26a1 STORM FLOW: UNSTABLE',
            w - 158,
            21
        );
        ctx.font = '9px Consolas, monospace';
        ctx.fillStyle = '#c5e8ff';
        ctx.fillText(`ALPHA:${alphaOn ? 'ON' : 'OFF'}  BETA:${betaOn ? 'ON' : 'OFF'}`, w - 158, 34);
        ctx.restore();
    }

    drawIceWaterBackdrop(ctx, w, h) {
        ctx.save();
        // Faint frost crystal band along bottom deck
        const frost = ctx.createLinearGradient(0, h - 46, 0, h);
        frost.addColorStop(0, 'rgba(160, 232, 255, 0)');
        frost.addColorStop(1, 'rgba(182, 238, 255, 0.14)');
        ctx.fillStyle = frost;
        ctx.fillRect(0, h - 46, w, 46);

        // Thermometer badge top-right
        const warm = this.temperatureC >= this.minMeltTempC;
        ctx.fillStyle = warm ? 'rgba(44, 28, 18, 0.84)' : 'rgba(8, 26, 44, 0.86)';
        ctx.strokeStyle = warm ? '#ffbe4f' : '#8ef7ff';
        ctx.lineWidth = 1.4;
        ctx.fillRect(w - 166, 8, 156, 34);
        ctx.strokeRect(w - 166, 8, 156, 34);
        ctx.textAlign = 'left';
        ctx.font = 'bold 9.5px Consolas, monospace';
        ctx.fillStyle = warm ? '#ffdf9a' : '#bdf4ff';
        ctx.fillText(
            `\u2744 TEMP: ${this.temperatureC >= 0 ? '+' : ''}${Math.round(this.temperatureC)}\u00b0C (${warm ? 'THAWING' : 'FROZEN'})`,
            w - 158,
            21
        );
        const viscosity = Math.max(0.5, Math.min(1.5, 1 + this.temperatureC * 0.025));
        ctx.font = '9px Consolas, monospace';
        ctx.fillStyle = '#c5e8ff';
        ctx.fillText(`FLOW SCALE: ${viscosity.toFixed(2)}x | MELT \u2265 +${Math.round(this.minMeltTempC)}\u00b0C`, w - 158, 34);
        ctx.restore();
    }

    drawClockworkWaterBackdrop(ctx, w, h) {
        ctx.save();
        const cx = w * 0.5;
        const cy = h * 0.44;
        ctx.strokeStyle = 'rgba(201, 147, 59, 0.14)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, 74, 0, Math.PI * 2);
        ctx.stroke();

        const secAngle = ((this.timeSec % 12) / 12) * Math.PI * 2 - Math.PI / 2;
        ctx.strokeStyle = 'rgba(247, 218, 140, 0.25)';
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(secAngle) * 62, cy + Math.sin(secAngle) * 62);
        ctx.stroke();

        ctx.fillStyle = this.clockworkState.pumpActive ? 'rgba(32, 24, 14, 0.86)' : 'rgba(22, 16, 14, 0.86)';
        ctx.strokeStyle = (this.clockworkState.pumpActive && this.clockworkState.escapementOn) ? '#5be4a8' : '#ffd56b';
        ctx.lineWidth = 1.4;
        ctx.fillRect(w - 172, 8, 162, 34);
        ctx.strokeRect(w - 172, 8, 162, 34);
        ctx.textAlign = 'left';
        ctx.font = 'bold 9.5px Consolas, monospace';
        ctx.fillStyle = this.clockworkState.pumpActive ? '#5be4a8' : '#ffbe4f';
        ctx.fillText(`PUMP: ${this.clockworkState.pumpActive ? 'ACTIVE' : 'IDLE (0.25x)'}`, w - 164, 21);
        ctx.font = '9px Consolas, monospace';
        ctx.fillStyle = this.clockworkState.escapementOn ? '#96ffd2' : '#ff9aa2';
        ctx.fillText(`CLOCK: ${this.clockworkState.escapementOn ? 'SYNCED' : 'OFFLINE'} | ${Math.floor(this.timeSec % 12) + 1}s/12`, w - 164, 34);
        ctx.restore();
    }

    drawGravityWaterBackdrop(ctx, w, h) {
        ctx.save();
        const inv = this.gravityDir < 0;
        ctx.fillStyle = inv ? 'rgba(34, 16, 62, 0.86)' : 'rgba(12, 22, 48, 0.86)';
        ctx.strokeStyle = inv ? '#d8a6ff' : '#66e8ff';
        ctx.lineWidth = 1.4;
        ctx.fillRect(w - 172, 8, 162, 34);
        ctx.strokeRect(w - 172, 8, 162, 34);
        ctx.textAlign = 'left';
        ctx.font = 'bold 9.5px Consolas, monospace';
        ctx.fillStyle = inv ? '#ecd2ff' : '#9fefff';
        ctx.fillText(inv ? '\u2191 GRAVITY: INVERTED' : '\u2193 GRAVITY: NORMAL', w - 164, 21);
        ctx.font = '9px Consolas, monospace';
        ctx.fillStyle = inv ? '#5be4a8' : '#ffd56b';
        ctx.fillText(inv ? 'ANTI-SIPHONS & GATES ON' : 'FLIP \u2191 FOR ZENITH GATES', w - 164, 34);
        ctx.restore();
    }

    drawPhantomWaterBackdrop(ctx, w, h) {
        ctx.save();
        // Rolling supernatural violet/teal phantom fog ribbons
        for (let i = 0; i < 3; i++) {
            const py = h * (0.28 + i * 0.24) + Math.sin(this.timeSec * 0.8 + i) * 14;
            const mist = ctx.createLinearGradient(0, py - 18, 0, py + 18);
            mist.addColorStop(0, 'rgba(136, 112, 238, 0)');
            mist.addColorStop(0.5, i % 2 === 0 ? 'rgba(136, 112, 238, 0.16)' : 'rgba(92, 240, 210, 0.12)');
            mist.addColorStop(1, 'rgba(136, 112, 238, 0)');
            ctx.fillStyle = mist;
            ctx.fillRect(0, py - 18, w, 36);
        }
        const truthCount = this.vessels.filter(v => v.id !== 'X' && Boolean(this.gateLightMap['gate-' + v.id])).length;
        ctx.fillStyle = 'rgba(18, 12, 38, 0.86)';
        ctx.strokeStyle = truthCount >= 3 ? '#5be4a8' : '#b894ff';
        ctx.lineWidth = 1.4;
        ctx.fillRect(w - 176, 8, 166, 34);
        ctx.strokeRect(w - 176, 8, 166, 34);
        ctx.textAlign = 'left';
        ctx.font = 'bold 9.5px Consolas, monospace';
        ctx.fillStyle = '#e0c8ff';
        ctx.fillText(`\ud83d\udc7b PHANTOM TIDES: ${truthCount}/3 TRUE`, w - 168, 21);
        ctx.font = '9px Consolas, monospace';
        ctx.fillStyle = truthCount >= 3 ? '#5be4a8' : '#ffd56b';
        ctx.fillText(truthCount >= 3 ? 'TARGETS & MIRAGE EXPOSED' : 'SHINE BEAMS TO REVEAL', w - 168, 34);
        ctx.restore();
    }

    getVesselFogCover(vessel, idx) {
        if (!this.seaFogEnabled || idx === 0 || !this.logicalWidth) {
            return 0;
        }
        const vx = (vessel.bounds.x + vessel.bounds.width * 0.5) / this.logicalWidth;
        const targetY = vessel.bounds.y + vessel.bounds.height * (1 - vessel.targetLevel / vessel.capacity);
        const vy = targetY / Math.max(1, this.logicalHeight);
        let peak = 0;

        for (const plume of this.fogPlumes) {
            const px = ((plume.baseX + this.timeSec * plume.speed) % 1.35 + 1.35) % 1.35 - 0.15;
            const py = plume.yFrac + Math.sin(this.timeSec * 0.9 + plume.phase) * 0.06;
            const dx = (vx - px) / plume.rx;
            const dy = (vy - py) / plume.ry;
            const distSq = dx * dx + dy * dy;
            if (distSq < 1.35) {
                const strength = Math.max(0, 1 - distSq / 1.35);
                peak = Math.max(peak, strength);
            }
        }
        // Subtle pulsing mist baseline on distant vessels plus thick passing plumes
        const pulse = 0.25 + 0.2 * Math.sin(this.timeSec * 1.15 + idx * 1.9);
        return Math.min(0.94, Math.max(pulse, peak * 0.96));
    }

    drawVessel(ctx, vessel, idx = 0) {
        const b = vessel.bounds;
        if ((this.overgrownEnabled || this.abyssalEnabled) && vessel.discovered === false) {
            const ctx2 = this.ctx;
            const isAbyss = this.abyssalEnabled;
            ctx2.save();
            ctx2.fillStyle = isAbyss ? 'rgba(6, 22, 34, 0.94)' : 'rgba(12, 34, 24, 0.92)';
            ctx2.strokeStyle = isAbyss ? '#3e92b5' : '#4e9162';
            ctx2.lineWidth = 2;
            ctx2.fillRect(b.x, b.y, b.width, b.height);
            ctx2.strokeRect(b.x, b.y, b.width, b.height);
            if (isAbyss) {
                // Steel bulkhead crossbars sealing deep-sea labyrinth chamber
                ctx2.strokeStyle = '#54f0d4';
                ctx2.lineWidth = 2;
                ctx2.beginPath();
                ctx2.moveTo(b.x + 8, b.y + 8);
                ctx2.lineTo(b.x + b.width - 8, b.y + b.height - 8);
                ctx2.moveTo(b.x + b.width - 8, b.y + 8);
                ctx2.lineTo(b.x + 8, b.y + b.height - 8);
                ctx2.stroke();
            } else {
                // Overgrown creeper vines across concealed vault
                ctx2.strokeStyle = '#6fcf7a';
                ctx2.lineWidth = 2.4;
                ctx2.beginPath();
                ctx2.moveTo(b.x + 6, b.y + 8);
                ctx2.bezierCurveTo(b.x + b.width * 0.85, b.y + b.height * 0.3, b.x + 8, b.y + b.height * 0.65, b.x + b.width - 6, b.y + b.height - 8);
                ctx2.stroke();
            }
            ctx2.font = 'bold 10px Consolas, monospace';
            ctx2.textAlign = 'center';
            ctx2.fillStyle = isAbyss ? '#8eeeff' : '#a8f0b0';
            ctx2.fillText(isAbyss ? 'BULKHEAD' : 'IVY VAULT', b.x + b.width * 0.5, b.y + b.height * 0.48);
            ctx2.font = '9px Consolas, monospace';
            ctx2.fillText('??? / ???', b.x + b.width * 0.5, b.y + b.height * 0.62);
            ctx2.fillStyle = isAbyss ? '#7ae4ff' : '#9fe3a8';
            ctx2.fillText(isAbyss ? 'Sealed Vessel' : 'Hidden Vessel', b.x + b.width * 0.5, b.y + b.height + 17);
            ctx2.restore();
            return;
        }

        // Draw moving scissor-lift piston rails under Level 8 vessels
        if (this.clockworkEnabled) {
            ctx.save();
            ctx.strokeStyle = '#c9933b';
            ctx.lineWidth = 2.4;
            const pistonBaseY = (vessel.baseY ?? b.y) + b.height + 36;
            const platY = b.y + b.height + 5;
            ctx.beginPath();
            ctx.moveTo(b.x + 8, pistonBaseY);
            ctx.lineTo(b.x + b.width - 8, platY);
            ctx.moveTo(b.x + b.width - 8, pistonBaseY);
            ctx.lineTo(b.x + 8, platY);
            ctx.stroke();
            ctx.restore();
        }
        // Draw floating levitation runes under Level 9 / Level 12 floating vessels
        if (this.gravityEnabled || this.cosmicEnabled) {
            ctx.save();
            ctx.strokeStyle = this.gravityDir < 0 ? 'rgba(216, 166, 255, 0.72)' : 'rgba(102, 232, 255, 0.6)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(b.x + b.width * 0.5, b.y + b.height + 10, b.width * 0.48, 4.5, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }
        const fillRatio = Math.max(0, Math.min(1, vessel.level / vessel.capacity));
        const inv = this.gravityDir < 0;
        const surfaceY = inv ? b.y + fillRatio * b.height : b.y + b.height - fillRatio * b.height;
        const targetRatio = Math.max(0, Math.min(1, vessel.targetLevel / vessel.capacity));
        const targetY = inv ? b.y + targetRatio * b.height : b.y + b.height - targetRatio * b.height;

        ctx.save();

        // Glass body shadow & interior
        ctx.fillStyle = 'rgba(7, 15, 27, 0.9)';
        ctx.fillRect(b.x, b.y, b.width, b.height);

        // Clipped animated water volume inside vessel (bottom-anchored or ceiling-anchored when inverted)
        if (fillRatio > 0.005) {
            ctx.save();
            ctx.beginPath();
            ctx.rect(b.x + 2, b.y + 2, b.width - 4, b.height - 4);
            ctx.clip();

            const anchorY = inv ? b.y : (b.y + b.height);
            const waterGrad = ctx.createLinearGradient(0, surfaceY, 0, anchorY);
            if (vessel.gateActivated) {
                waterGrad.addColorStop(0, 'rgba(91, 228, 168, 0.88)');
                waterGrad.addColorStop(1, 'rgba(14, 128, 112, 0.94)');
            } else if (this.volcanoEnabled && (vessel.heatC ?? 60) > 80) {
                waterGrad.addColorStop(0, 'rgba(255, 142, 68, 0.88)');
                waterGrad.addColorStop(1, 'rgba(176, 38, 16, 0.95)');
            } else {
                waterGrad.addColorStop(0, inv ? 'rgba(196, 148, 255, 0.85)' : 'rgba(92, 230, 255, 0.85)');
                waterGrad.addColorStop(1, inv ? 'rgba(76, 38, 146, 0.95)' : 'rgba(12, 92, 146, 0.95)');
            }

            const waveAmp = 1.6 + vessel.waveEnergy * 2.8;
            ctx.fillStyle = waterGrad;
            ctx.beginPath();
            ctx.moveTo(b.x, anchorY);
            for (let x = b.x; x <= b.x + b.width; x += 4) {
                const wy =
                    surfaceY +
                    Math.sin((x - b.x) * 0.14 + this.timeSec * 4.5) * waveAmp +
                    Math.cos((x - b.x) * 0.09 - this.timeSec * 3.1) * (waveAmp * 0.45);
                ctx.lineTo(x, wy);
            }
            ctx.lineTo(b.x + b.width, anchorY);
            ctx.closePath();
            ctx.fill();

            // Meniscus highlight
            ctx.strokeStyle = vessel.gateActivated ? '#b8ffe0' : '#bcf8ff';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            for (let x = b.x; x <= b.x + b.width; x += 4) {
                const wy =
                    surfaceY +
                    Math.sin((x - b.x) * 0.14 + this.timeSec * 4.5) * waveAmp +
                    Math.cos((x - b.x) * 0.09 - this.timeSec * 3.1) * (waveAmp * 0.45);
                if (x === b.x) {
                    ctx.moveTo(x, wy);
                } else {
                    ctx.lineTo(x, wy);
                }
            }
            ctx.stroke();

            // Rising/inverted micro-bubbles inside filled water
            ctx.fillStyle = 'rgba(220, 252, 255, 0.45)';
            for (const bub of vessel.bubbles) {
                const bx = b.x + bub.rx * b.width;
                const by = inv
                    ? b.y + bub.ry * (surfaceY - b.y)
                    : surfaceY + bub.ry * (b.y + b.height - surfaceY);
                const validBubble = inv
                    ? (by > b.y + 4 && by < surfaceY - 4)
                    : (by > surfaceY + 4 && by < b.y + b.height - 4);
                if (validBubble) {
                    ctx.beginPath();
                    ctx.arc(bx, by, bub.r, 0, Math.PI * 2);
                    ctx.fill();
                }
            }

            ctx.restore();
        }

        // Graduated scale tick marks on glass
        ctx.strokeStyle = 'rgba(220, 236, 250, 0.28)';
        ctx.lineWidth = 1;
        for (const frac of [0.25, 0.5, 0.75]) {
            const ty = b.y + b.height * (1 - frac);
            ctx.beginPath();
            ctx.moveTo(b.x + 2, ty);
            ctx.lineTo(b.x + 11, ty);
            ctx.moveTo(b.x + b.width - 11, ty);
            ctx.lineTo(b.x + b.width - 2, ty);
            ctx.stroke();
        }

        // Brass vessel frame & end-caps
        const isVolcanoHot = this.volcanoEnabled && (vessel.heatC ?? 60) > 80;
        ctx.strokeStyle = vessel.gateActivated ? '#5be4a8' : isVolcanoHot ? '#ff5f3d' : '#c9933b';
        ctx.lineWidth = isVolcanoHot ? 2.6 : 2;
        ctx.strokeRect(b.x, b.y, b.width, b.height);

        ctx.fillStyle = isVolcanoHot ? '#a6341c' : '#8b6324';
        ctx.fillRect(b.x - 3, b.y - 4, b.width + 6, 5);
        ctx.fillRect(b.x - 3, b.y + b.height - 1, b.width + 6, 5);

        if (this.volcanoEnabled) {
            const heatVal = Math.round(vessel.heatC ?? 82);
            ctx.font = 'bold 9.5px Consolas, monospace';
            ctx.textAlign = 'center';
            ctx.fillStyle = heatVal > 80 ? '#ff7c52' : heatVal < 45 ? '#7ce8ff' : '#9effcc';
            ctx.fillText(`${heatVal}\u00b0C`, b.x + b.width * 0.5, b.y - 8);
        }

        // Configurable Target Level Indicator Line + Arrow (obscured dynamically by sea fog or invisible in Phantom Tides)
        const isMirageVessel = this.phantomEnabled && vessel.id === 'X';
        const truthRevealed = !this.phantomEnabled || Boolean(this.gateLightMap['gate-' + vessel.id]);
        const anyTruthRevealed = this.phantomEnabled && this.vessels.some(v => v.id !== 'X' && Boolean(this.gateLightMap['gate-' + v.id]));
        const fogCover = vessel.gateActivated ? 0 : this.getVesselFogCover(vessel, idx);

        if (!this.phantomEnabled || (truthRevealed && !isMirageVessel)) {
            const targetAlpha = Math.max(0.08, 1 - fogCover * 0.95);
            ctx.save();
            ctx.globalAlpha = targetAlpha;
            ctx.strokeStyle = vessel.gateActivated ? '#5be4a8' : '#ffbe4f';
            ctx.lineWidth = 1.8;
            ctx.setLineDash([4, 3]);
            ctx.beginPath();
            ctx.moveTo(b.x - 5, targetY);
            ctx.lineTo(b.x + b.width + 5, targetY);
            ctx.stroke();
            ctx.setLineDash([]);

            // Target pointer triangle
            ctx.fillStyle = vessel.gateActivated ? '#5be4a8' : '#ffbe4f';
            ctx.beginPath();
            ctx.moveTo(b.x + b.width + 3, targetY);
            ctx.lineTo(b.x + b.width + 10, targetY - 4);
            ctx.lineTo(b.x + b.width + 10, targetY + 4);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        } else if (isMirageVessel && !anyTruthRevealed) {
            // Shifting illusory target marker on Mirage Vault X
            const fakeRatio = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(this.timeSec * 2.2));
            const fakeY = b.y + b.height - fakeRatio * b.height;
            ctx.save();
            ctx.globalAlpha = 0.65;
            ctx.strokeStyle = '#d8a6ff';
            ctx.lineWidth = 1.6;
            ctx.setLineDash([3, 3]);
            ctx.beginPath();
            ctx.moveTo(b.x - 4, fakeY);
            ctx.lineTo(b.x + b.width + 4, fakeY);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.restore();
        }

        // Vessel Label & Numeric Indicator
        ctx.textAlign = 'center';
        ctx.font = 'bold 11px "Segoe UI", sans-serif';
        ctx.fillStyle = isMirageVessel
            ? (anyTruthRevealed ? '#ff9aa2' : '#d8a6ff')
            : vessel.gateActivated ? '#5be4a8' : '#f7da8c';
        ctx.fillText(
            isMirageVessel
                ? (anyTruthRevealed ? 'MIRAGE X (DECOY)' : `${vessel.label} \u2713?`)
                : `${vessel.label} ${vessel.gateActivated ? '\u2713' : ''}`,
            b.x + b.width * 0.5,
            b.y + b.height + 17
        );

        const targetStr = isMirageVessel
            ? (anyTruthRevealed ? 'ILLUSION' : `T:${Math.round(25 + 50 * (0.5 + 0.5 * Math.sin(this.timeSec * 2.2)))}`)
            : !truthRevealed
                ? '???'
                : fogCover > 0.62
                    ? '??'
                    : vessel.targetLevel;
        ctx.font = '11px Consolas, monospace';
        ctx.fillStyle = !truthRevealed && !isMirageVessel ? '#b894ff' : fogCover > 0.62 ? '#8bb0c4' : '#c5dceb';
        ctx.fillText(
            isMirageVessel
                ? `${Math.round(vessel.level)}/${vessel.capacity} (${targetStr})`
                : `${Math.round(vessel.level)}/${vessel.capacity} (T:${targetStr})`,
            b.x + b.width * 0.5,
            b.y + b.height + 31
        );

        ctx.restore();
    }

    drawSeaFogOverlay(ctx, w, h) {
        ctx.save();
        // Distant vessels sit further right; fade fog gently away from the foreground left control
        for (const plume of this.fogPlumes) {
            const px = (((plume.baseX + this.timeSec * plume.speed) % 1.35 + 1.35) % 1.35 - 0.15) * w;
            const py = (plume.yFrac + Math.sin(this.timeSec * 0.9 + plume.phase) * 0.06) * h;
            const rx = plume.rx * w;
            const ry = plume.ry * h;

            // Keep left Vessel A mostly clear while rolling dense sea fog across distant Vessels B & C
            const edgeFade = Math.max(0.25, Math.min(1, (px - w * 0.14) / (w * 0.25)));
            ctx.save();
            ctx.translate(px, py);
            ctx.scale(1, ry / Math.max(1, rx));
            const grad = ctx.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
            grad.addColorStop(0, `rgba(188, 224, 240, ${(0.52 * edgeFade).toFixed(3)})`);
            grad.addColorStop(0.55, `rgba(126, 182, 212, ${(0.28 * edgeFade).toFixed(3)})`);
            grad.addColorStop(1, 'rgba(126, 182, 212, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(0, 0, rx, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        // Thin refractive mist ribbon across the water gauges
        const bandY = h * 0.45 + Math.sin(this.timeSec * 0.75) * 18;
        const ribbon = ctx.createLinearGradient(w * 0.18, bandY - 14, w, bandY + 14);
        ribbon.addColorStop(0, 'rgba(120, 220, 255, 0)');
        ribbon.addColorStop(0.45, 'rgba(170, 232, 250, 0.14)');
        ribbon.addColorStop(0.75, 'rgba(255, 206, 134, 0.11)');
        ribbon.addColorStop(1, 'rgba(120, 220, 255, 0)');
        ctx.fillStyle = ribbon;
        ctx.fillRect(w * 0.18, bandY - 14, w * 0.82, 28);
        ctx.restore();
    }

    drawSubmergedBackdrop(ctx, w, h) {
        ctx.save();
        // Slanted underwater light shafts piercing the sunken chamber
        for (let i = 0; i < 3; i++) {
            const xTop = w * (0.15 + i * 0.3) + Math.sin(this.timeSec * 0.45 + i) * 18;
            const shaft = ctx.createLinearGradient(xTop, 0, xTop + 40, h);
            shaft.addColorStop(0, 'rgba(92, 240, 224, 0.08)');
            shaft.addColorStop(1, 'rgba(20, 90, 110, 0)');
            ctx.fillStyle = shaft;
            ctx.beginPath();
            ctx.moveTo(xTop - 26, 0);
            ctx.lineTo(xTop + 26, 0);
            ctx.lineTo(xTop + 76, h);
            ctx.lineTo(xTop + 6, h);
            ctx.closePath();
            ctx.fill();
        }

        // Ambient rising bubbles across the flooded observatory
        for (const ub of this.underwaterBubbles) {
            const bx = ub.x * w + Math.sin(this.timeSec * 2 + ub.wobble) * 5;
            const by = ub.y * h;
            ctx.strokeStyle = 'rgba(130, 245, 255, 0.38)';
            ctx.fillStyle = 'rgba(170, 250, 255, 0.12)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(bx, by, ub.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }

        // Compact hydrostatic manometer readout in top-right corner
        const ok = this.pressurePsi >= this.minGatePressurePsi && this.pressurePsi <= this.maxGatePressurePsi;
        ctx.fillStyle = 'rgba(5, 18, 28, 0.82)';
        ctx.strokeStyle = ok ? '#5be4a8' : '#66e8ff';
        ctx.lineWidth = 1.4;
        ctx.fillRect(w - 152, 8, 142, 34);
        ctx.strokeRect(w - 152, 8, 142, 34);
        ctx.textAlign = 'left';
        ctx.font = 'bold 10px Consolas, monospace';
        ctx.fillStyle = ok ? '#96ffd2' : '#9fefff';
        ctx.fillText(`HYDRO PRESSURE: ${Math.round(this.pressurePsi)} PSI`, w - 144, 22);
        ctx.font = '9px Consolas, monospace';
        ctx.fillStyle = ok ? '#5be4a8' : '#ffbe4f';
        ctx.fillText(`GATE BAND: ${Math.round(this.minGatePressurePsi)}-${Math.round(this.maxGatePressurePsi)} PSI`, w - 144, 35);
        ctx.restore();
    }

    drawStormWaterBackdrop(ctx, w, h) {
        ctx.save();
        // Diagonal wind-blown rain streaks inside the storm deck
        ctx.strokeStyle = 'rgba(136, 214, 255, 0.14)';
        ctx.lineWidth = 1;
        for (let i = 0; i < 18; i++) {
            const rx = ((i * 73 + this.timeSec * 140) % (w + 60)) - 30;
            const ry = ((i * 47 + this.timeSec * 290) % (h + 40)) - 20;
            ctx.beginPath();
            ctx.moveTo(rx, ry);
            ctx.lineTo(rx - 8, ry + 18);
            ctx.stroke();
        }

        // Compact Lightning Grid Power indicator in top-right corner
        const alphaOn = !this.stormState.blackoutActive && this.stormState.activeCircuits.has('circuit-alpha');
        const betaOn = !this.stormState.blackoutActive && this.stormState.activeCircuits.has('circuit-beta');
        ctx.fillStyle = this.stormState.blackoutActive ? 'rgba(62, 18, 28, 0.86)' : 'rgba(8, 16, 30, 0.84)';
        ctx.strokeStyle = this.stormState.blackoutActive ? '#ff6e7a' : (alphaOn && betaOn) ? '#5be4a8' : '#ffd56b';
        ctx.lineWidth = 1.4;
        ctx.fillRect(w - 166, 8, 156, 34);
        ctx.strokeRect(w - 166, 8, 156, 34);
        ctx.textAlign = 'left';
        ctx.font = 'bold 9.5px Consolas, monospace';
        ctx.fillStyle = this.stormState.blackoutActive ? '#ffb8bf' : '#ffd56b';
        ctx.fillText(
            this.stormState.blackoutActive ? '\u26a1 GRID SURGE OUTAGE!' : '\u26a1 STORM FLOW: UNSTABLE',
            w - 158,
            21
        );
        ctx.font = '9px Consolas, monospace';
        ctx.fillStyle = '#c5e8ff';
        ctx.fillText(`ALPHA:${alphaOn ? 'ON' : 'OFF'}  BETA:${betaOn ? 'ON' : 'OFF'}`, w - 158, 34);
        ctx.restore();
    }

    drawIceWaterBackdrop(ctx, w, h) {
        ctx.save();
        // Faint frost crystal band along bottom deck
        const frost = ctx.createLinearGradient(0, h - 46, 0, h);
        frost.addColorStop(0, 'rgba(160, 232, 255, 0)');
        frost.addColorStop(1, 'rgba(182, 238, 255, 0.14)');
        ctx.fillStyle = frost;
        ctx.fillRect(0, h - 46, w, 46);

        // Thermometer badge top-right
        const warm = this.temperatureC >= this.minMeltTempC;
        ctx.fillStyle = warm ? 'rgba(44, 28, 18, 0.84)' : 'rgba(8, 26, 44, 0.86)';
        ctx.strokeStyle = warm ? '#ffbe4f' : '#8ef7ff';
        ctx.lineWidth = 1.4;
        ctx.fillRect(w - 166, 8, 156, 34);
        ctx.strokeRect(w - 166, 8, 156, 34);
        ctx.textAlign = 'left';
        ctx.font = 'bold 9.5px Consolas, monospace';
        ctx.fillStyle = warm ? '#ffdf9a' : '#bdf4ff';
        ctx.fillText(
            `\u2744 TEMP: ${this.temperatureC >= 0 ? '+' : ''}${Math.round(this.temperatureC)}\u00b0C (${warm ? 'THAWING' : 'FROZEN'})`,
            w - 158,
            21
        );
        const viscosity = Math.max(0.5, Math.min(1.5, 1 + this.temperatureC * 0.025));
        ctx.font = '9px Consolas, monospace';
        ctx.fillStyle = '#c5e8ff';
        ctx.fillText(`FLOW SCALE: ${viscosity.toFixed(2)}x | MELT \u2265 +${Math.round(this.minMeltTempC)}\u00b0C`, w - 158, 34);
        ctx.restore();
    }

    drawClockworkWaterBackdrop(ctx, w, h) {
        ctx.save();
        const cx = w * 0.5;
        const cy = h * 0.44;
        ctx.strokeStyle = 'rgba(201, 147, 59, 0.14)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, 74, 0, Math.PI * 2);
        ctx.stroke();

        const secAngle = ((this.timeSec % 12) / 12) * Math.PI * 2 - Math.PI / 2;
        ctx.strokeStyle = 'rgba(247, 218, 140, 0.25)';
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(secAngle) * 62, cy + Math.sin(secAngle) * 62);
        ctx.stroke();

        ctx.fillStyle = this.clockworkState.pumpActive ? 'rgba(32, 24, 14, 0.86)' : 'rgba(22, 16, 14, 0.86)';
        ctx.strokeStyle = (this.clockworkState.pumpActive && this.clockworkState.escapementOn) ? '#5be4a8' : '#ffd56b';
        ctx.lineWidth = 1.4;
        ctx.fillRect(w - 172, 8, 162, 34);
        ctx.strokeRect(w - 172, 8, 162, 34);
        ctx.textAlign = 'left';
        ctx.font = 'bold 9.5px Consolas, monospace';
        ctx.fillStyle = this.clockworkState.pumpActive ? '#5be4a8' : '#ffbe4f';
        ctx.fillText(`PUMP: ${this.clockworkState.pumpActive ? 'ACTIVE' : 'IDLE (0.25x)'}`, w - 164, 21);
        ctx.font = '9px Consolas, monospace';
        ctx.fillStyle = this.clockworkState.escapementOn ? '#96ffd2' : '#ff9aa2';
        ctx.fillText(`CLOCK: ${this.clockworkState.escapementOn ? 'SYNCED' : 'OFFLINE'} | ${Math.floor(this.timeSec % 12) + 1}s/12`, w - 164, 34);
        ctx.restore();
    }

    drawGravityWaterBackdrop(ctx, w, h) {
        ctx.save();
        const inv = this.gravityDir < 0;
        ctx.fillStyle = inv ? 'rgba(34, 16, 62, 0.86)' : 'rgba(12, 22, 48, 0.86)';
        ctx.strokeStyle = inv ? '#d8a6ff' : '#66e8ff';
        ctx.lineWidth = 1.4;
        ctx.fillRect(w - 172, 8, 162, 34);
        ctx.strokeRect(w - 172, 8, 162, 34);
        ctx.textAlign = 'left';
        ctx.font = 'bold 9.5px Consolas, monospace';
        ctx.fillStyle = inv ? '#ecd2ff' : '#9fefff';
        ctx.fillText(inv ? '\u2191 GRAVITY: INVERTED' : '\u2193 GRAVITY: NORMAL', w - 164, 21);
        ctx.font = '9px Consolas, monospace';
        ctx.fillStyle = inv ? '#5be4a8' : '#ffd56b';
        ctx.fillText(inv ? 'ANTI-SIPHONS & GATES ON' : 'FLIP \u2191 FOR ZENITH GATES', w - 164, 34);
        ctx.restore();
    }

    drawPhantomWaterBackdrop(ctx, w, h) {
        ctx.save();
        // Rolling supernatural violet/teal phantom fog ribbons
        for (let i = 0; i < 3; i++) {
            const py = h * (0.28 + i * 0.24) + Math.sin(this.timeSec * 0.8 + i) * 14;
            const mist = ctx.createLinearGradient(0, py - 18, 0, py + 18);
            mist.addColorStop(0, 'rgba(136, 112, 238, 0)');
            mist.addColorStop(0.5, i % 2 === 0 ? 'rgba(136, 112, 238, 0.16)' : 'rgba(92, 240, 210, 0.12)');
            mist.addColorStop(1, 'rgba(136, 112, 238, 0)');
            ctx.fillStyle = mist;
            ctx.fillRect(0, py - 18, w, 36);
        }
        const truthCount = this.vessels.filter(v => v.id !== 'X' && Boolean(this.gateLightMap['gate-' + v.id])).length;
        ctx.fillStyle = 'rgba(18, 12, 38, 0.86)';
        ctx.strokeStyle = truthCount >= 3 ? '#5be4a8' : '#b894ff';
        ctx.lineWidth = 1.4;
        ctx.fillRect(w - 176, 8, 166, 34);
        ctx.strokeRect(w - 176, 8, 166, 34);
        ctx.textAlign = 'left';
        ctx.font = 'bold 9.5px Consolas, monospace';
        ctx.fillStyle = '#e0c8ff';
        ctx.fillText(`\ud83d\udc7b PHANTOM TIDES: ${truthCount}/3 TRUE`, w - 168, 21);
        ctx.font = '9px Consolas, monospace';
        ctx.fillStyle = truthCount >= 3 ? '#5be4a8' : '#ffd56b';
        ctx.fillText(truthCount >= 3 ? 'TARGETS & MIRAGE EXPOSED' : 'SHINE BEAMS TO REVEAL', w - 168, 34);
        ctx.restore();
    }

    drawDropletsAndSplashes(ctx) {
        ctx.save();
        ctx.fillStyle = '#aef7ff';
        for (const d of this.droplets) {
            ctx.beginPath();
            ctx.ellipse(d.x, d.y, d.r * 0.85, d.r * 1.25, 0, 0, Math.PI * 2);
            ctx.fill();
        }

        for (const s of this.splashes) {
            ctx.strokeStyle = `rgba(180, 248, 255, ${s.alpha.toFixed(3)})`;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.ellipse(s.x, s.y, s.rx, s.rx * 0.35, 0, 0, Math.PI * 2);
            ctx.stroke();
        }
        ctx.restore();
    }

    drawSeaFogOverlay(ctx, w, h) {
        ctx.save();
        // Distant vessels sit further right; fade fog gently away from the foreground left control
        for (const plume of this.fogPlumes) {
            const px = (((plume.baseX + this.timeSec * plume.speed) % 1.35 + 1.35) % 1.35 - 0.15) * w;
            const py = (plume.yFrac + Math.sin(this.timeSec * 0.9 + plume.phase) * 0.06) * h;
            const rx = plume.rx * w;
            const ry = plume.ry * h;

            // Keep left Vessel A mostly clear while rolling dense sea fog across distant Vessels B & C
            const edgeFade = Math.max(0.25, Math.min(1, (px - w * 0.14) / (w * 0.25)));
            ctx.save();
            ctx.translate(px, py);
            ctx.scale(1, ry / Math.max(1, rx));
            const grad = ctx.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
            grad.addColorStop(0, `rgba(188, 224, 240, ${(0.52 * edgeFade).toFixed(3)})`);
            grad.addColorStop(0.55, `rgba(126, 182, 212, ${(0.28 * edgeFade).toFixed(3)})`);
            grad.addColorStop(1, 'rgba(126, 182, 212, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(0, 0, rx, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        // Thin refractive mist ribbon across the water gauges
        const bandY = h * 0.45 + Math.sin(this.timeSec * 0.75) * 18;
        const ribbon = ctx.createLinearGradient(w * 0.18, bandY - 14, w, bandY + 14);
        ribbon.addColorStop(0, 'rgba(120, 220, 255, 0)');
        ribbon.addColorStop(0.45, 'rgba(170, 232, 250, 0.14)');
        ribbon.addColorStop(0.75, 'rgba(255, 206, 134, 0.11)');
        ribbon.addColorStop(1, 'rgba(120, 220, 255, 0)');
        ctx.fillStyle = ribbon;
        ctx.fillRect(w * 0.18, bandY - 14, w * 0.82, 28);
        ctx.restore();
    }

    drawSubmergedBackdrop(ctx, w, h) {
        ctx.save();
        // Slanted underwater light shafts piercing the sunken chamber
        for (let i = 0; i < 3; i++) {
            const xTop = w * (0.15 + i * 0.3) + Math.sin(this.timeSec * 0.45 + i) * 18;
            const shaft = ctx.createLinearGradient(xTop, 0, xTop + 40, h);
            shaft.addColorStop(0, 'rgba(92, 240, 224, 0.08)');
            shaft.addColorStop(1, 'rgba(20, 90, 110, 0)');
            ctx.fillStyle = shaft;
            ctx.beginPath();
            ctx.moveTo(xTop - 26, 0);
            ctx.lineTo(xTop + 26, 0);
            ctx.lineTo(xTop + 76, h);
            ctx.lineTo(xTop + 6, h);
            ctx.closePath();
            ctx.fill();
        }

        // Ambient rising bubbles across the flooded observatory
        for (const ub of this.underwaterBubbles) {
            const bx = ub.x * w + Math.sin(this.timeSec * 2 + ub.wobble) * 5;
            const by = ub.y * h;
            ctx.strokeStyle = 'rgba(130, 245, 255, 0.38)';
            ctx.fillStyle = 'rgba(170, 250, 255, 0.12)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(bx, by, ub.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }

        // Compact hydrostatic manometer readout in top-right corner
        const ok = this.pressurePsi >= this.minGatePressurePsi && this.pressurePsi <= this.maxGatePressurePsi;
        ctx.fillStyle = 'rgba(5, 18, 28, 0.82)';
        ctx.strokeStyle = ok ? '#5be4a8' : '#66e8ff';
        ctx.lineWidth = 1.4;
        ctx.fillRect(w - 152, 8, 142, 34);
        ctx.strokeRect(w - 152, 8, 142, 34);
        ctx.textAlign = 'left';
        ctx.font = 'bold 10px Consolas, monospace';
        ctx.fillStyle = ok ? '#96ffd2' : '#9fefff';
        ctx.fillText(`HYDRO PRESSURE: ${Math.round(this.pressurePsi)} PSI`, w - 144, 22);
        ctx.font = '9px Consolas, monospace';
        ctx.fillStyle = ok ? '#5be4a8' : '#ffbe4f';
        ctx.fillText(`GATE BAND: ${Math.round(this.minGatePressurePsi)}-${Math.round(this.maxGatePressurePsi)} PSI`, w - 144, 35);
        ctx.restore();
    }

    drawStormWaterBackdrop(ctx, w, h) {
        ctx.save();
        // Diagonal wind-blown rain streaks inside the storm deck
        ctx.strokeStyle = 'rgba(136, 214, 255, 0.14)';
        ctx.lineWidth = 1;
        for (let i = 0; i < 18; i++) {
            const rx = ((i * 73 + this.timeSec * 140) % (w + 60)) - 30;
            const ry = ((i * 47 + this.timeSec * 290) % (h + 40)) - 20;
            ctx.beginPath();
            ctx.moveTo(rx, ry);
            ctx.lineTo(rx - 8, ry + 18);
            ctx.stroke();
        }

        // Compact Lightning Grid Power indicator in top-right corner
        const alphaOn = !this.stormState.blackoutActive && this.stormState.activeCircuits.has('circuit-alpha');
        const betaOn = !this.stormState.blackoutActive && this.stormState.activeCircuits.has('circuit-beta');
        ctx.fillStyle = this.stormState.blackoutActive ? 'rgba(62, 18, 28, 0.86)' : 'rgba(8, 16, 30, 0.84)';
        ctx.strokeStyle = this.stormState.blackoutActive ? '#ff6e7a' : (alphaOn && betaOn) ? '#5be4a8' : '#ffd56b';
        ctx.lineWidth = 1.4;
        ctx.fillRect(w - 166, 8, 156, 34);
        ctx.strokeRect(w - 166, 8, 156, 34);
        ctx.textAlign = 'left';
        ctx.font = 'bold 9.5px Consolas, monospace';
        ctx.fillStyle = this.stormState.blackoutActive ? '#ffb8bf' : '#ffd56b';
        ctx.fillText(
            this.stormState.blackoutActive ? '\u26a1 GRID SURGE OUTAGE!' : '\u26a1 STORM FLOW: UNSTABLE',
            w - 158,
            21
        );
        ctx.font = '9px Consolas, monospace';
        ctx.fillStyle = '#c5e8ff';
        ctx.fillText(`ALPHA:${alphaOn ? 'ON' : 'OFF'}  BETA:${betaOn ? 'ON' : 'OFF'}`, w - 158, 34);
        ctx.restore();
    }

    drawIceWaterBackdrop(ctx, w, h) {
        ctx.save();
        // Faint frost crystal band along bottom deck
        const frost = ctx.createLinearGradient(0, h - 46, 0, h);
        frost.addColorStop(0, 'rgba(160, 232, 255, 0)');
        frost.addColorStop(1, 'rgba(182, 238, 255, 0.14)');
        ctx.fillStyle = frost;
        ctx.fillRect(0, h - 46, w, 46);

        // Thermometer badge top-right
        const warm = this.temperatureC >= this.minMeltTempC;
        ctx.fillStyle = warm ? 'rgba(44, 28, 18, 0.84)' : 'rgba(8, 26, 44, 0.86)';
        ctx.strokeStyle = warm ? '#ffbe4f' : '#8ef7ff';
        ctx.lineWidth = 1.4;
        ctx.fillRect(w - 166, 8, 156, 34);
        ctx.strokeRect(w - 166, 8, 156, 34);
        ctx.textAlign = 'left';
        ctx.font = 'bold 9.5px Consolas, monospace';
        ctx.fillStyle = warm ? '#ffdf9a' : '#bdf4ff';
        ctx.fillText(
            `\u2744 TEMP: ${this.temperatureC >= 0 ? '+' : ''}${Math.round(this.temperatureC)}\u00b0C (${warm ? 'THAWING' : 'FROZEN'})`,
            w - 158,
            21
        );
        const viscosity = Math.max(0.5, Math.min(1.5, 1 + this.temperatureC * 0.025));
        ctx.font = '9px Consolas, monospace';
        ctx.fillStyle = '#c5e8ff';
        ctx.fillText(`FLOW SCALE: ${viscosity.toFixed(2)}x | MELT \u2265 +${Math.round(this.minMeltTempC)}\u00b0C`, w - 158, 34);
        ctx.restore();
    }

    drawClockworkWaterBackdrop(ctx, w, h) {
        ctx.save();
        const cx = w * 0.5;
        const cy = h * 0.44;
        ctx.strokeStyle = 'rgba(201, 147, 59, 0.14)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, 74, 0, Math.PI * 2);
        ctx.stroke();

        const secAngle = ((this.timeSec % 12) / 12) * Math.PI * 2 - Math.PI / 2;
        ctx.strokeStyle = 'rgba(247, 218, 140, 0.25)';
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(secAngle) * 62, cy + Math.sin(secAngle) * 62);
        ctx.stroke();

        ctx.fillStyle = this.clockworkState.pumpActive ? 'rgba(32, 24, 14, 0.86)' : 'rgba(22, 16, 14, 0.86)';
        ctx.strokeStyle = (this.clockworkState.pumpActive && this.clockworkState.escapementOn) ? '#5be4a8' : '#ffd56b';
        ctx.lineWidth = 1.4;
        ctx.fillRect(w - 172, 8, 162, 34);
        ctx.strokeRect(w - 172, 8, 162, 34);
        ctx.textAlign = 'left';
        ctx.font = 'bold 9.5px Consolas, monospace';
        ctx.fillStyle = this.clockworkState.pumpActive ? '#5be4a8' : '#ffbe4f';
        ctx.fillText(`PUMP: ${this.clockworkState.pumpActive ? 'ACTIVE' : 'IDLE (0.25x)'}`, w - 164, 21);
        ctx.font = '9px Consolas, monospace';
        ctx.fillStyle = this.clockworkState.escapementOn ? '#96ffd2' : '#ff9aa2';
        ctx.fillText(`CLOCK: ${this.clockworkState.escapementOn ? 'SYNCED' : 'OFFLINE'} | ${Math.floor(this.timeSec % 12) + 1}s/12`, w - 164, 34);
        ctx.restore();
    }

    drawGravityWaterBackdrop(ctx, w, h) {
        ctx.save();
        const inv = this.gravityDir < 0;
        ctx.fillStyle = inv ? 'rgba(34, 16, 62, 0.86)' : 'rgba(12, 22, 48, 0.86)';
        ctx.strokeStyle = inv ? '#d8a6ff' : '#66e8ff';
        ctx.lineWidth = 1.4;
        ctx.fillRect(w - 172, 8, 162, 34);
        ctx.strokeRect(w - 172, 8, 162, 34);
        ctx.textAlign = 'left';
        ctx.font = 'bold 9.5px Consolas, monospace';
        ctx.fillStyle = inv ? '#ecd2ff' : '#9fefff';
        ctx.fillText(inv ? '\u2191 GRAVITY: INVERTED' : '\u2193 GRAVITY: NORMAL', w - 164, 21);
        ctx.font = '9px Consolas, monospace';
        ctx.fillStyle = inv ? '#5be4a8' : '#ffd56b';
        ctx.fillText(inv ? 'ANTI-SIPHONS & GATES ON' : 'FLIP \u2191 FOR ZENITH GATES', w - 164, 34);
        ctx.restore();
    }

    drawPhantomWaterBackdrop(ctx, w, h) {
        ctx.save();
        // Rolling supernatural violet/teal phantom fog ribbons
        for (let i = 0; i < 3; i++) {
            const py = h * (0.28 + i * 0.24) + Math.sin(this.timeSec * 0.8 + i) * 14;
            const mist = ctx.createLinearGradient(0, py - 18, 0, py + 18);
            mist.addColorStop(0, 'rgba(136, 112, 238, 0)');
            mist.addColorStop(0.5, i % 2 === 0 ? 'rgba(136, 112, 238, 0.16)' : 'rgba(92, 240, 210, 0.12)');
            mist.addColorStop(1, 'rgba(136, 112, 238, 0)');
            ctx.fillStyle = mist;
            ctx.fillRect(0, py - 18, w, 36);
        }
        const truthCount = this.vessels.filter(v => v.id !== 'X' && Boolean(this.gateLightMap['gate-' + v.id])).length;
        ctx.fillStyle = 'rgba(18, 12, 38, 0.86)';
        ctx.strokeStyle = truthCount >= 3 ? '#5be4a8' : '#b894ff';
        ctx.lineWidth = 1.4;
        ctx.fillRect(w - 176, 8, 166, 34);
        ctx.strokeRect(w - 176, 8, 166, 34);
        ctx.textAlign = 'left';
        ctx.font = 'bold 9.5px Consolas, monospace';
        ctx.fillStyle = '#e0c8ff';
        ctx.fillText(`\ud83d\udc7b PHANTOM TIDES: ${truthCount}/3 TRUE`, w - 168, 21);
        ctx.font = '9px Consolas, monospace';
        ctx.fillStyle = truthCount >= 3 ? '#5be4a8' : '#ffd56b';
        ctx.fillText(truthCount >= 3 ? 'TARGETS & MIRAGE EXPOSED' : 'SHINE BEAMS TO REVEAL', w - 168, 34);
        ctx.restore();
    }

    toCanvasPoint(clientX, clientY) {
        const rect = this.canvas.getBoundingClientRect();
        if (!rect.width || !rect.height) {
            return { x: -1, y: -1 };
        }
        return {
            x: ((clientX - rect.left) / rect.width) * this.logicalWidth,
            y: ((clientY - rect.top) / rect.height) * this.logicalHeight
        };
    }

    drawVolcanoWaterBackdrop(ctx, w, h) {
        ctx.save();
        // Glowing magma glow along lower trench
        const lava = ctx.createLinearGradient(0, h * 0.72, 0, h);
        lava.addColorStop(0, 'rgba(255, 72, 24, 0)');
        lava.addColorStop(1, 'rgba(255, 68, 16, 0.22)');
        ctx.fillStyle = lava;
        ctx.fillRect(0, h * 0.72, w, h * 0.28);

        // Rising thermal ash/embers across magma chambers
        for (let i = 0; i < 16; i++) {
            const ex = ((i * 59 + Math.sin(this.timeSec * 1.4 + i) * 18) % w + w) % w;
            const ey = (((h - (this.timeSec * 42 + i * 23)) % h) + h) % h;
            ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 132, 48, 0.55)' : 'rgba(255, 210, 102, 0.45)';
            ctx.beginPath();
            ctx.arc(ex, ey, 1.4 + (i % 3) * 0.7, 0, Math.PI * 2);
            ctx.fill();
        }

        const psiOk = this.pressurePsi >= this.minGatePressurePsi && this.pressurePsi <= this.maxGatePressurePsi;
        const hotCount = this.vessels.filter(v => (v.heatC ?? 82) > 80).length;
        ctx.fillStyle = hotCount > 0 ? 'rgba(54, 14, 8, 0.88)' : 'rgba(24, 14, 12, 0.88)';
        ctx.strokeStyle = hotCount === 0 && psiOk ? '#5be4a8' : '#ff7b3b';
        ctx.lineWidth = 1.4;
        ctx.fillRect(w - 188, 8, 178, 34);
        ctx.strokeRect(w - 188, 8, 178, 34);
        ctx.textAlign = 'left';
        ctx.font = 'bold 9.5px Consolas, monospace';
        ctx.fillStyle = psiOk ? '#9effcc' : '#ffb469';
        ctx.fillText(`STEAM: ${Math.round(this.pressurePsi)} PSI (14-34)`, w - 180, 21);
        ctx.font = '9px Consolas, monospace';
        ctx.fillStyle = hotCount > 0 ? '#ff7c52' : '#5be4a8';
        ctx.fillText(hotCount > 0 ? `OVERHEAT: ${hotCount} VESSELS (>80\u00b0C)` : 'STEAM HEAT OK (45-80\u00b0C)', w - 180, 34);
        ctx.restore();
    }

    drawCosmicWaterBackdrop(ctx, w, h) {
        ctx.save();
        // Faint nebula glow & twinkling starfield behind the 4 interconnected cosmic vessels
        const neb = ctx.createRadialGradient(w * 0.45, h * 0.4, 14, w * 0.45, h * 0.4, w * 0.42);
        neb.addColorStop(0, 'rgba(138, 92, 255, 0.16)');
        neb.addColorStop(0.5, 'rgba(64, 212, 255, 0.08)');
        neb.addColorStop(1, 'rgba(6, 4, 24, 0)');
        ctx.fillStyle = neb;
        ctx.fillRect(0, 0, w, h);

        for (let i = 0; i < 24; i++) {
            const sx = ((i * 73 + 19) % w);
            const sy = ((i * 41 + 11) % h);
            const a = 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(this.timeSec * 2.1 + i));
            ctx.fillStyle = i % 3 === 0 ? `rgba(255, 224, 160, ${a.toFixed(2)})` : `rgba(182, 232, 255, ${a.toFixed(2)})`;
            ctx.beginPath();
            ctx.arc(sx, sy, (i % 3 === 0) ? 1.5 : 1.0, 0, Math.PI * 2);
            ctx.fill();
        }

        const stage = this.allGatesActive ? 3 : (this.gravityDir < 0 ? 2 : 1);
        const inv = this.gravityDir < 0;
        ctx.fillStyle = 'rgba(12, 8, 36, 0.88)';
        ctx.strokeStyle = stage === 3 ? '#5be4a8' : inv ? '#d8a6ff' : '#66e8ff';
        ctx.lineWidth = 1.4;
        ctx.fillRect(w - 190, 8, 180, 34);
        ctx.strokeRect(w - 190, 8, 180, 34);
        ctx.textAlign = 'left';
        ctx.font = 'bold 9.5px Consolas, monospace';
        ctx.fillStyle = '#e8d8ff';
        ctx.fillText(`COSMIC STAGE ${stage}/3 \u2022 ${inv ? 'ZERO-G \u2191' : 'PULL \u2193'}`, w - 182, 21);
        ctx.font = '9px Consolas, monospace';
        ctx.fillStyle = stage === 3 ? '#5be4a8' : '#ffd56b';
        ctx.fillText(stage === 1 ? 'UNLOCK PULL GATES -> FLIP \u2191' : stage === 2 ? 'LOCK ROTATING RECEIVERS' : 'CONDUIT SYNCHRONIZED!', w - 182, 34);
        ctx.restore();
    }

    drawFinalBeaconWaterBackdrop(ctx, w, h) {
        ctx.save();
        const beam = ctx.createRadialGradient(w * 0.5, h * 0.35, 10, w * 0.5, h * 0.35, w * 0.48);
        beam.addColorStop(0, this.allGatesActive ? 'rgba(91, 228, 168, 0.22)' : 'rgba(247, 218, 140, 0.14)');
        beam.addColorStop(0.55, 'rgba(83, 236, 255, 0.08)');
        beam.addColorStop(1, 'rgba(3, 12, 24, 0)');
        ctx.fillStyle = beam;
        ctx.fillRect(0, 0, w, h);

        const open = this.gateSystem.gates.filter(g => g.state === 'open' || g.state === 'warning').length;
        ctx.fillStyle = this.allGatesActive ? 'rgba(12, 46, 36, 0.9)' : 'rgba(8, 22, 42, 0.88)';
        ctx.strokeStyle = this.allGatesActive ? '#5be4a8' : '#f7da8c';
        ctx.lineWidth = 1.4;
        ctx.fillRect(w - 196, 8, 186, 34);
        ctx.strokeRect(w - 196, 8, 186, 34);
        ctx.textAlign = 'left';
        ctx.font = 'bold 9.5px Consolas, monospace';
        ctx.fillStyle = this.allGatesActive ? '#9effcc' : '#ffe8a8';
        ctx.fillText(`SOVEREIGN CONDUITS: ${open}/4`, w - 188, 21);
        ctx.font = '9px Consolas, monospace';
        ctx.fillStyle = this.allGatesActive ? '#5be4a8' : '#86ebff';
        ctx.fillText(this.allGatesActive ? 'FINAL BEACON READY!' : 'SYNCHRONIZE ALL 4 VAULTS', w - 188, 34);
        ctx.restore();
    }

    findSiphonAtPoint(pt) {
        for (const s of this.siphons) {
            if (s.discovered === false) {
                continue;
            }
            const dx = pt.x - s.valvePos.x;
            const dy = pt.y - s.valvePos.y;
            if (dx * dx + dy * dy <= (s.valvePos.r + 6) * (s.valvePos.r + 6)) {
                return s;
            }
        }
        return null;
    }

    bindCanvasEvents() {
        this.canvas.addEventListener('pointermove', event => {
            const pt = this.toCanvasPoint(event.clientX, event.clientY);
            const hit = this.findSiphonAtPoint(pt);
            this.hoveredSiphonId = hit ? hit.id : null;
            this.canvas.style.cursor = hit ? 'pointer' : 'default';
        });

        this.canvas.addEventListener('pointerleave', () => {
            this.hoveredSiphonId = null;
            this.canvas.style.cursor = 'default';
        });

        this.canvas.addEventListener('pointerdown', event => {
            if (event.pointerType === 'mouse' && event.button !== 0) {
                return;
            }
            const pt = this.toCanvasPoint(event.clientX, event.clientY);
            const hit = this.findSiphonAtPoint(pt);
            if (hit) {
                this.toggleSiphon(hit.id);
                return;
            }
            this.gateSystem.handleGateClick(pt, this.vessels, this.gateLightMap, this.pressurePsi);
        });
    }
}
