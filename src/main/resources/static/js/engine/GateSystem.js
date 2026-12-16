/**
 * Interactive Connected Gate & Timing System:
 * Manages water-level-controlled sluice gates, chained gate dependencies,
 * timed open windows, pre-close visual/audio warnings, opening/closing
 * shutter animations, and timing penalties.
 */
export class GateSystem {
    constructor(callbacks = {}) {
        this.callbacks = callbacks;
        this.gates = [];
        this.tolerance = 2.0;
        this.windowSeconds = 24.0;
        this.chained = false;
        this.underwaterEnabled = false;
        this.minPressurePsi = 0;
        this.maxPressurePsi = 100;
        this.lastPressurePsi = 15;
        this.stormEnabled = false;
        this.blackoutActive = false;
        this.activeCircuits = new Set();
        this.iceEnabled = false;
        this.temperatureC = 15;
        this.minMeltTempC = 5;
        this.overgrownEnabled = false;
        this.clockworkEnabled = false;
        this.clockworkState = { pumpActive: false, escapementOn: false };
        this.gravityEnabled = false;
        this.gravityDir = 1;
        this.phantomEnabled = false;
        this.volcanoEnabled = false;
        this.cosmicEnabled = false;
        this.timeSec = 0;
        this.allGatesOpen = false;
    }

    loadConfig(waterConfig, elements = []) {
        this.gates = [];
        this.allGatesOpen = false;
        if (!waterConfig || !Array.isArray(waterConfig.vessels)) {
            return;
        }

        this.tolerance = waterConfig.tolerance ?? 2.0;
        this.windowSeconds = waterConfig.gateWindowSeconds ?? 24.0;
        this.chained = Boolean(waterConfig.chainedGates);
        this.singleGate = Boolean(waterConfig.singleGate);
        this.underwaterEnabled = Boolean(waterConfig.underwaterEnabled);
        this.minPressurePsi = waterConfig.minGatePressurePsi ?? 0;
        this.maxPressurePsi = waterConfig.maxGatePressurePsi ?? 100;
        this.lastPressurePsi = waterConfig.initialPressurePsi ?? 15;
        this.stormEnabled = Boolean(waterConfig.stormEnabled);
        this.blackoutActive = false;
        this.activeCircuits = new Set();
        this.iceEnabled = Boolean(waterConfig.iceEnabled);
        this.temperatureC = waterConfig.initialTempC ?? 15;
        this.minMeltTempC = waterConfig.minMeltTempC ?? 5;
        this.overgrownEnabled = Boolean(waterConfig.overgrownEnabled);
        this.clockworkEnabled = Boolean(waterConfig.clockworkEnabled);
        this.clockworkState = { pumpActive: false, escapementOn: false };
        this.gravityEnabled = Boolean(waterConfig.gravityEnabled);
        this.gravityDir = 1;
        this.phantomEnabled = Boolean(waterConfig.phantomEnabled);
        this.volcanoEnabled = Boolean(waterConfig.volcanoEnabled);
        this.cosmicEnabled = Boolean(waterConfig.cosmicEnabled);
        this.abyssalEnabled = Boolean(waterConfig.abyssalEnabled);

        if (this.singleGate) {
            this.gates = [
                {
                    id: 'gate-master',
                    label: 'Harbor Gate',
                    vesselId: null,
                    requiresAllVessels: true,
                    dependsOnGateId: null,
                    requiresLight: false,
                    requiredColor: null,
                    lightSatisfied: true,
                    state: 'locked',
                    openAnim: 0,
                    windowRemaining: 0,
                    windowMax: this.windowSeconds,
                    cooldownRemaining: 0,
                    penaltyFlash: 0,
                    warningTickClock: 0,
                    bounds: { x: 0, y: 0, width: 138, height: 36 }
                }
            ];
            return;
        }

        this.gates = waterConfig.vessels.map((vessel, idx) => {
            const gateId = `gate-${vessel.id}`;
            const linkedReceiver = elements.find(
                el => (el.type === 'RECEIVER' || el.type === 'ROTATING_RECEIVER') && el.linkedGateId === gateId
            );
            return {
                id: gateId,
                label: `Gate ${vessel.id}`,
                vesselId: vessel.id,
                dependsOnGateId: this.chained && idx > 0 ? `gate-${waterConfig.vessels[idx - 1].id}` : null,
                requiresLight: Boolean(linkedReceiver),
                requiredColor: linkedReceiver ? (linkedReceiver.beamColor || 'CYAN') : null,
                lightSatisfied: !linkedReceiver,
                requiredCircuit: this.stormEnabled ? (vessel.id === 'C' ? 'circuit-beta' : 'circuit-alpha') : null,
                powerSatisfied: !this.stormEnabled,
                frostLevel: this.iceEnabled ? 1.0 : 0.0,
                discovered: !(this.overgrownEnabled && vessel.id === 'C') && !(this.abyssalEnabled && (vessel.id === 'C' || vessel.id === 'D')),
                dialPhaseOffset: idx * 2.5,
                dialAligned: true,
                isMirageGate: this.phantomEnabled && vessel.id === 'X',
                state: 'locked', // 'locked' | 'open' | 'warning' | 'cooldown'
                openAnim: 0,
                windowRemaining: 0,
                windowMax: vessel.gateWindowSeconds ?? this.windowSeconds,
                cooldownRemaining: 0,
                penaltyFlash: 0,
                warningTickClock: 0,
                bounds: { x: 0, y: 0, width: 64, height: 42 }
            };
        });
    }

    reset() {
        this.allGatesOpen = false;
        for (const g of this.gates) {
            g.state = 'locked';
            g.openAnim = 0;
            g.windowRemaining = 0;
            g.cooldownRemaining = 0;
            g.penaltyFlash = 0;
            g.warningTickClock = 0;
            g.frostLevel = this.iceEnabled ? 1.0 : 0.0;
            g.discovered = !(this.overgrownEnabled && g.vesselId === 'C') && !(this.abyssalEnabled && (g.vesselId === 'C' || g.vesselId === 'D'));
        }
    }

    layoutGates(vessels) {
        if (this.singleGate && this.gates.length === 1 && vessels.length >= 2) {
            const first = vessels[0].bounds;
            const last = vessels[vessels.length - 1].bounds;
            const centerX = (first.x + first.width * 0.5 + last.x + last.width * 0.5) * 0.5;
            const gw = 148;
            this.gates[0].bounds = {
                x: Math.round(centerX - gw * 0.5),
                y: Math.round(first.y + first.height + 44),
                width: gw,
                height: 36
            };
            return;
        }
        for (const g of this.gates) {
            const vessel = vessels.find(v => v.id === g.vesselId);
            if (!vessel) {
                continue;
            }
            const vb = vessel.bounds;
            const gw = Math.max(52, Math.min(82, vb.width + 8));
            g.bounds = {
                x: Math.round(vb.x + vb.width * 0.5 - gw * 0.5),
                y: Math.round(vb.y + vb.height + 44),
                width: gw,
                height: 36
            };
        }
    }

    update(dt, vessels, gateLightMap = {}, pressurePsi = 15, stormState = {}, temperatureC = 15, clockworkState = {}, gravityDir = 1) {
        if (!this.gates.length) {
            return;
        }
        this.timeSec += dt;
        const pressureChanged = Math.abs(pressurePsi - this.lastPressurePsi) > 0.05;
        const tempChanged = Math.abs(temperatureC - this.temperatureC) > 0.05;
        const gravChanged = gravityDir !== this.gravityDir;
        this.lastPressurePsi = pressurePsi;
        this.temperatureC = temperatureC;
        this.gravityDir = gravityDir;
        this.blackoutActive = Boolean(stormState.blackoutActive);
        this.activeCircuits = stormState.activeCircuits instanceof Set ? stormState.activeCircuits : new Set();
        this.clockworkState = {
            pumpActive: Boolean(clockworkState.pumpActive),
            escapementOn: Boolean(clockworkState.escapementOn)
        };

        let changed = pressureChanged || tempChanged || gravChanged;
        let warningBeepNeeded = false;

        for (const g of this.gates) {
            if (g.penaltyFlash > 0) {
                g.penaltyFlash = Math.max(0, g.penaltyFlash - dt * 2.2);
            }

            if (g.state === 'cooldown') {
                g.cooldownRemaining = Math.max(0, g.cooldownRemaining - dt);
                if (g.cooldownRemaining <= 0) {
                    g.state = 'locked';
                    changed = true;
                }
            }

            // Thaw / refreeze gate frost mechanisms
            if (this.iceEnabled) {
                const prevFrost = g.frostLevel;
                if (this.temperatureC >= this.minMeltTempC && g.frostLevel > 0) {
                    const meltRate = 0.24 + (this.temperatureC - this.minMeltTempC) * 0.015;
                    g.frostLevel = Math.max(0, g.frostLevel - meltRate * dt);
                } else if (this.temperatureC <= -5 && g.state === 'locked' && g.frostLevel < 1) {
                    g.frostLevel = Math.min(1, g.frostLevel + 0.07 * dt);
                }
                if ((prevFrost > 0 && g.frostLevel === 0) || (prevFrost === 0 && g.frostLevel > 0)) {
                    changed = true;
                }
            }

            const vessel = vessels.find(v => v.id === g.vesselId);
            const waterReady = g.requiresAllVessels
                ? vessels.length > 0 && vessels.every(v => Math.abs(v.level - v.targetLevel) <= this.tolerance)
                : Boolean(vessel && Math.abs(vessel.level - vessel.targetLevel) <= this.tolerance);
            const lightReady = !g.requiresLight || Boolean(gateLightMap[g.id]);
            g.lightSatisfied = lightReady;
            const pressureReady = (!this.underwaterEnabled && !this.volcanoEnabled) ||
                (pressurePsi >= this.minPressurePsi && pressurePsi <= this.maxPressurePsi);
            g.pressureSatisfied = pressureReady;
            const steamReady = !this.volcanoEnabled ||
                (vessel && typeof vessel.heatC === 'number' && vessel.heatC >= 45 && vessel.heatC <= 80);
            g.steamSatisfied = steamReady;
            g.vesselHeatC = vessel?.heatC ?? this.temperatureC;
            const powerReady = !this.stormEnabled ||
                (!this.blackoutActive && (!g.requiredCircuit || this.activeCircuits.has(g.requiredCircuit)));
            g.powerSatisfied = powerReady;
            const iceReady = !this.iceEnabled || g.frostLevel <= 0;
            g.iceSatisfied = iceReady;
            let clockReady = true;
            if (this.clockworkEnabled) {
                const cyclePos = ((this.timeSec - (g.dialPhaseOffset || 0)) % 12.0 + 12.0) % 12.0;
                g.dialAligned = cyclePos <= 7.2;
                clockReady = this.clockworkState.escapementOn && g.dialAligned;
            }
            g.clockSatisfied = clockReady;
            const gravityReady = this.cosmicEnabled
                ? (g.vesselId === 'A' || g.vesselId === 'B' || this.gravityDir < 0)
                : (!this.gravityEnabled || this.gravityDir < 0);
            g.gravitySatisfied = gravityReady;
            const discoveredReady = g.discovered !== false;
            const upstreamGate = g.dependsOnGateId
                ? this.gates.find(other => other.id === g.dependsOnGateId)
                : null;
            const upstreamReady = !upstreamGate || upstreamGate.state === 'open' || upstreamGate.state === 'warning';

            if (g.state === 'locked') {
                if (waterReady && lightReady && pressureReady && steamReady && powerReady && iceReady && clockReady && gravityReady && discoveredReady && upstreamReady) {
                    g.state = 'open';
                    g.windowRemaining = g.windowMax;
                    g.warningTickClock = 0;
                    changed = true;
                    this.callbacks.onGateOpen?.(g);

                    if (upstreamGate && (upstreamGate.state === 'open' || upstreamGate.state === 'warning')) {
                        upstreamGate.windowRemaining = Math.min(
                            upstreamGate.windowMax,
                            upstreamGate.windowRemaining + 3.0
                        );
                    }
                }
            } else if (g.state === 'open' || g.state === 'warning') {
                if (!waterReady || !lightReady || !pressureReady || !steamReady || !powerReady || !iceReady || !clockReady || !gravityReady || !upstreamReady) {
                    g.state = 'locked';
                    g.windowRemaining = 0;
                    changed = true;
                    const reason = !upstreamReady
                        ? `${g.label} closed: ${upstreamGate.label} shut`
                        : !gravityReady
                            ? `${g.label} closed: gravity returned to DOWN`
                            : !clockReady
                            ? `${g.label} closed: clock escapement out of phase`
                            : !powerReady
                                ? `${g.label} tripped: temporary electrical failure!`
                                : !steamReady
                                    ? `${g.label} tripped: ${vessel?.label || 'vessel'} ${vessel?.heatC > 80 ? 'overheated (' + Math.round(vessel.heatC) + '\u00b0C)' : 'too cold (' + Math.round(vessel?.heatC ?? 45) + '\u00b0C)'}! Keep 45-80\u00b0C`
                                    : !pressureReady
                                    ? `${g.label} closed: pressure ${Math.round(pressurePsi)} PSI outside ${Math.round(this.minPressurePsi)}-${Math.round(this.maxPressurePsi)} PSI`
                                    : !lightReady
                                        ? `${g.label} closed: ${g.requiredColor} prism beam lost`
                                        : `${g.label} closed: water drifted from target`;
                    this.callbacks.onGateClosed?.(g, reason);
                } else {
                    g.windowRemaining = Math.max(0, g.windowRemaining - dt);
                    const warningThreshold = Math.min(5.0, g.windowMax * 0.35);

                    if (g.windowRemaining <= 0) {
                        g.state = 'cooldown';
                        g.cooldownRemaining = 2.5;
                        g.penaltyFlash = 1.0;
                        changed = true;
                        this.callbacks.onTimingPenalty?.({
                            gate: g,
                            penaltySeconds: 5,
                            reason: `${g.label} window expired! (-5s water)`
                        });
                    } else if (g.windowRemaining <= warningThreshold) {
                        if (g.state !== 'warning') {
                            g.state = 'warning';
                            changed = true;
                        }
                        g.warningTickClock += dt;
                        if (g.warningTickClock >= 1.0) {
                            g.warningTickClock = 0;
                            warningBeepNeeded = true;
                        }
                    } else if (g.state === 'warning') {
                        g.state = 'open';
                        changed = true;
                    }
                }
            }

            // Smooth opening & closing mechanical shutter animation
            const targetAnim = (g.state === 'open' || g.state === 'warning') ? 1 : 0;
            const speed = targetAnim > g.openAnim ? 4.2 : 5.4;
            if (Math.abs(targetAnim - g.openAnim) > 0.005) {
                g.openAnim += Math.sign(targetAnim - g.openAnim) * Math.min(Math.abs(targetAnim - g.openAnim), speed * dt);
            } else {
                g.openAnim = targetAnim;
            }
        }

        if (warningBeepNeeded) {
            this.callbacks.onGateWarning?.();
        }

        const realGates = this.gates.filter(g => !g.isMirageGate);
        const nowAllOpen =
            realGates.length > 0 &&
            realGates.every(g => g.state === 'open' || g.state === 'warning');

        if (nowAllOpen && !this.allGatesOpen) {
            this.allGatesOpen = true;
            this.callbacks.onAllGatesSynced?.();
            changed = true;
        } else if (!nowAllOpen && this.allGatesOpen) {
            this.allGatesOpen = false;
            changed = true;
        }

        if (changed) {
            this.callbacks.onGatesChanged?.(this.getSnapshot());
        }
    }

    handleGateClick(pt, vessels, gateLightMap = {}, pressurePsi = 15) {
        const hit = this.gates.find(g => {
            const b = g.bounds;
            return pt.x >= b.x && pt.x <= b.x + b.width && pt.y >= b.y - 8 && pt.y <= b.y + b.height + 16;
        });
        if (!hit) {
            return false;
        }

        const vessel = vessels.find(v => v.id === hit.vesselId);
        const waterReady = hit.requiresAllVessels
            ? vessels.length > 0 && vessels.every(v => Math.abs(v.level - v.targetLevel) <= this.tolerance)
            : Boolean(vessel && Math.abs(vessel.level - vessel.targetLevel) <= this.tolerance);
        const lightReady = !hit.requiresLight || Boolean(gateLightMap[hit.id]);
        const pressureReady = (!this.underwaterEnabled && !this.volcanoEnabled) ||
            (pressurePsi >= this.minPressurePsi && pressurePsi <= this.maxPressurePsi);
        const steamReady = !this.volcanoEnabled ||
            (vessel && typeof vessel.heatC === 'number' && vessel.heatC >= 45 && vessel.heatC <= 80);
        const powerReady = !this.stormEnabled ||
            (!this.blackoutActive && (!hit.requiredCircuit || this.activeCircuits.has(hit.requiredCircuit)));
        const iceReady = !this.iceEnabled || hit.frostLevel <= 0;
        const upstreamGate = hit.dependsOnGateId
            ? this.gates.find(other => other.id === hit.dependsOnGateId)
            : null;
        const upstreamReady = !upstreamGate || upstreamGate.state === 'open' || upstreamGate.state === 'warning';

        if (hit.state === 'locked' || hit.state === 'cooldown') {
            if (!waterReady || !lightReady || !pressureReady || !steamReady || !powerReady || !iceReady || !upstreamReady || hit.state === 'cooldown') {
                hit.penaltyFlash = 1.0;
                const reason = !iceReady
                    ? `${hit.label} is frozen! Raise Temperature >= +${Math.round(this.minMeltTempC)}\u00b0C to thaw gate (-4s)`
                    : !steamReady
                    ? `${hit.label} steam-locked! Cool ${vessel?.label || 'vessel'} into 45-80\u00b0C band (-4s)`
                    : !powerReady
                    ? `${hit.label} unpowered! Energize Timed Switch (${hit.requiredCircuit || 'grid'}) first (-4s)`
                    : !pressureReady
                    ? `${hit.label} pressure-locked! Keep pressure ${Math.round(this.minPressurePsi)}-${Math.round(this.maxPressurePsi)} PSI (-4s)`
                    : !waterReady
                        ? hit.requiresAllVessels
                            ? `${hit.label} locked! Match both Vessel A & B targets first (-4s)`
                            : `${hit.label} forced early! Match ${vessel?.label || 'vessel'} target (-4s)`
                        : !lightReady
                            ? `${hit.label} needs ${hit.requiredColor} prism beam on Receiver! (-4s)`
                            : !upstreamReady
                                ? `${hit.label} requires ${upstreamGate.label} open first! (-4s)`
                                : `${hit.label} cooling down! (-4s)`;
                this.callbacks.onTimingPenalty?.({
                    gate: hit,
                    penaltySeconds: 4,
                    reason
                });
                return true;
            }
        }
        return true;
    }

    getSnapshot() {
        return {
            gates: this.gates.map(g => ({
                id: g.id,
                label: g.label,
                state: g.state,
                windowRemaining: g.windowRemaining,
                windowMax: g.windowMax,
                cooldownRemaining: g.cooldownRemaining,
                dependsOnGateId: g.dependsOnGateId,
                requiresLight: g.requiresLight,
                requiredColor: g.requiredColor,
                lightSatisfied: g.lightSatisfied,
                pressureSatisfied: g.pressureSatisfied ?? true,
                powerSatisfied: g.powerSatisfied ?? true,
                frostLevel: g.frostLevel ?? 0,
                discovered: g.discovered !== false,
                clockSatisfied: g.clockSatisfied ?? true,
                dialAligned: g.dialAligned !== false,
                gravitySatisfied: g.gravitySatisfied ?? true,
                steamSatisfied: g.steamSatisfied ?? true,
                vesselHeatC: g.vesselHeatC ?? this.temperatureC,
                isMirageGate: Boolean(g.isMirageGate),
                requiredCircuit: g.requiredCircuit || null
            })),
            openCount: this.gates.filter(g => !g.isMirageGate && (g.state === 'open' || g.state === 'warning')).length,
            totalGates: this.gates.filter(g => !g.isMirageGate).length,
            allGatesOpen: this.allGatesOpen,
            chained: this.chained,
            underwaterEnabled: this.underwaterEnabled,
            volcanoEnabled: this.volcanoEnabled,
            cosmicEnabled: this.cosmicEnabled,
            minPressurePsi: this.minPressurePsi,
            maxPressurePsi: this.maxPressurePsi,
            pressurePsi: this.lastPressurePsi,
            stormEnabled: this.stormEnabled,
            blackoutActive: this.blackoutActive,
            iceEnabled: this.iceEnabled,
            temperatureC: this.temperatureC,
            minMeltTempC: this.minMeltTempC,
            clockworkEnabled: this.clockworkEnabled,
            escapementOn: this.clockworkState.escapementOn,
            gravityEnabled: this.gravityEnabled,
            gravityDir: this.gravityDir
        };
    }

    render(ctx) {
        if (!this.gates.length) {
            return;
        }

        // 1. Connected Gate Conduit Lines
        for (let i = 0; i < this.gates.length - 1; i++) {
            const left = this.gates[i];
            const right = this.gates[i + 1];
            const lx = left.bounds.x + left.bounds.width;
            const ly = left.bounds.y + left.bounds.height * 0.5;
            const rx = right.bounds.x;
            const ry = right.bounds.y + right.bounds.height * 0.5;
            const leftActive = left.state === 'open' || left.state === 'warning';

            ctx.save();
            ctx.strokeStyle = leftActive ? '#5be4a8' : 'rgba(201, 147, 59, 0.35)';
            ctx.lineWidth = leftActive ? 3 : 2;
            ctx.beginPath();
            ctx.moveTo(lx, ly);
            ctx.lineTo(rx, ry);
            ctx.stroke();

            if (this.chained) {
                const mx = (lx + rx) * 0.5;
                ctx.fillStyle = leftActive ? '#5be4a8' : '#c9933b';
                ctx.beginPath();
                ctx.moveTo(mx + 5, ly);
                ctx.lineTo(mx - 4, ly - 5);
                ctx.lineTo(mx - 4, ly + 5);
                ctx.closePath();
                ctx.fill();
            }
            ctx.restore();
        }

        // 2. Render Each Mechanical Gate Shutter & Timer
        for (const g of this.gates) {
            this.drawGate(ctx, g);
        }
    }

    drawGate(ctx, g) {
        const b = g.bounds;
        const isOpen = g.state === 'open';
        const isWarning = g.state === 'warning';
        const isCooldown = g.state === 'cooldown';
        const warnPulse = isWarning ? 0.5 + 0.5 * Math.sin(this.timeSec * 14) : 0;

        ctx.save();

        // Outer gate housing
        ctx.fillStyle = '#070f1b';
        ctx.fillRect(b.x, b.y, b.width, b.height);

        // Glowing aperture revealed behind sliding shutters
        if (g.openAnim > 0.02) {
            const glowGrad = ctx.createRadialGradient(
                b.x + b.width * 0.5,
                b.y + b.height * 0.5,
                2,
                b.x + b.width * 0.5,
                b.y + b.height * 0.5,
                b.width * 0.55
            );
            if (isWarning) {
                glowGrad.addColorStop(0, '#ffd480');
                glowGrad.addColorStop(1, 'rgba(255, 110, 122, 0.25)');
            } else {
                glowGrad.addColorStop(0, '#c8ffea');
                glowGrad.addColorStop(0.55, 'rgba(91, 228, 168, 0.55)');
                glowGrad.addColorStop(1, 'rgba(92, 230, 255, 0.15)');
            }
            ctx.fillStyle = glowGrad;
            ctx.fillRect(b.x + 2, b.y + 2, b.width - 4, b.height - 4);
        }

        // Sliding mechanical brass shutters (left & right leaves)
        const leafMaxW = (b.width - 4) * 0.5;
        const leafW = Math.max(0, leafMaxW * (1 - g.openAnim));
        if (leafW > 0.5) {
            ctx.fillStyle = isCooldown ? '#351c24' : '#2a2216';
            ctx.fillRect(b.x + 2, b.y + 2, leafW, b.height - 4);
            ctx.fillRect(b.x + b.width - 2 - leafW, b.y + 2, leafW, b.height - 4);

            ctx.strokeStyle = 'rgba(247, 218, 140, 0.45)';
            ctx.lineWidth = 1;
            ctx.strokeRect(b.x + 2, b.y + 2, leafW, b.height - 4);
            ctx.strokeRect(b.x + b.width - 2 - leafW, b.y + 2, leafW, b.height - 4);
        }

        // Housing border with warning / penalty glow
        let borderColor = '#9b712f';
        if (g.penaltyFlash > 0.1) {
            borderColor = '#ff5c6c';
        } else if (isWarning) {
            borderColor = warnPulse > 0.5 ? '#ff6e7a' : '#ffbe4f';
        } else if (isOpen) {
            borderColor = '#5be4a8';
        }
        ctx.strokeStyle = borderColor;
        ctx.lineWidth = isWarning || g.penaltyFlash > 0.1 ? 2.4 : 1.8;
        ctx.strokeRect(b.x, b.y, b.width, b.height);

        // Timed Gate Window progress bar along top edge
        if (isOpen || isWarning) {
            const pct = Math.max(0, Math.min(1, g.windowRemaining / g.windowMax));
            ctx.fillStyle = isWarning ? '#ff6e7a' : '#5be4a8';
            ctx.fillRect(b.x + 2, b.y + 2, (b.width - 4) * pct, 3.5);
        }

        // Gate status text
        ctx.textAlign = 'center';
        ctx.font = 'bold 10px Consolas, monospace';
        let statusText = g.label;
        let textColor = '#f7da8c';
        if (isWarning) {
            statusText = `CLOSING ${g.windowRemaining.toFixed(1)}s!`;
            textColor = warnPulse > 0.5 ? '#ff8b96' : '#ffe082';
        } else if (isOpen) {
            statusText = `OPEN ${g.windowRemaining.toFixed(0)}s`;
            textColor = '#c8ffea';
        } else if (isCooldown) {
            statusText = `WAIT ${g.cooldownRemaining.toFixed(1)}s`;
            textColor = '#ff9aa2';
        } else if ((this.overgrownEnabled || this.abyssalEnabled) && g.discovered === false) {
            statusText = this.abyssalEnabled ? 'SEALED ???' : 'HIDDEN ???';
            textColor = this.abyssalEnabled ? '#66e8ff' : '#84cfa4';
        } else if (this.phantomEnabled && g.isMirageGate) {
            const anyTruth = this.gates.some(other => !other.isMirageGate && other.lightSatisfied);
            statusText = anyTruth ? 'MIRAGE !' : 'OPEN \u2713';
            textColor = anyTruth ? '#ff9aa2' : '#5be4a8';
        } else if (this.phantomEnabled && !g.lightSatisfied) {
            statusText = Math.sin(this.timeSec * 3.0 + b.x) > 0 ? 'FAKE ?' : 'ILLUSION?';
            textColor = '#d2b4ff';
        } else if ((this.gravityEnabled || this.cosmicEnabled) && g.gravitySatisfied === false) {
            statusText = 'NEED \u2191';
            textColor = '#d8a6ff';
        } else if (this.clockworkEnabled && g.clockSatisfied === false) {
            statusText = !this.clockworkState.escapementOn ? 'CLOCK OFF' : 'ROTATING';
            textColor = '#ffd56b';
        } else if (this.iceEnabled && g.frostLevel > 0) {
            statusText = `ICE ${Math.ceil(g.frostLevel * 100)}%`;
            textColor = '#a6f0ff';
        } else if (this.stormEnabled && g.powerSatisfied === false) {
            statusText = this.blackoutActive ? 'SURGE \u26a1' : 'NO PWR \u26a1';
            textColor = '#ffd56b';
        } else if (this.volcanoEnabled && g.steamSatisfied === false) {
            statusText = (g.vesselHeatC ?? 85) > 80 ? `HOT ${Math.round(g.vesselHeatC)}\u00b0C` : `COOL ${Math.round(g.vesselHeatC ?? 40)}\u00b0C`;
            textColor = '#ff9854';
        } else if ((this.underwaterEnabled || this.volcanoEnabled) && g.pressureSatisfied === false) {
            statusText = this.lastPressurePsi < this.minPressurePsi
                ? `LOW ${Math.round(this.lastPressurePsi)}PSI`
                : `OVER ${Math.round(this.lastPressurePsi)}PSI`;
            textColor = this.volcanoEnabled ? '#ffbe4f' : '#66e8ff';
        } else if (g.requiresLight && !g.lightSatisfied) {
            statusText = `${g.label} \u2600${g.requiredColor?.slice(0, 3)}`;
            textColor = '#ffbe4f';
        } else if (g.dependsOnGateId) {
            const depLabel = g.dependsOnGateId.replace('gate-', '');
            statusText = `${g.label} (${depLabel})`;
        }

        ctx.fillStyle = textColor;
        ctx.fillText(statusText, b.x + b.width * 0.5, b.y + b.height * 0.5 + 4);

        ctx.restore();
    }
}
