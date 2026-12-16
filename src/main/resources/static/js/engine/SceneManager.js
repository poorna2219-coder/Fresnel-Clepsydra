import { BeamParticle } from './GameObject.js';

/**
 * Scene lifecycle base class and SceneManager orchestrating active game scenes.
 */
export class GameScene {
    enter(_payload) {}
    exit() {}
    update(_dt) {}
    render(_renderer) {}
    pause() {}
    resume() {}
    restart() {}
}

export class SceneManager {
    constructor() {
        this.scenes = new Map();
        this.activeName = null;
        this.activeScene = null;
    }

    register(name, scene) {
        this.scenes.set(name, scene);
    }

    switchTo(name, payload = null) {
        const nextScene = this.scenes.get(name);
        if (!nextScene) {
            return;
        }
        if (this.activeScene) {
            this.activeScene.exit();
        }
        this.activeName = name;
        this.activeScene = nextScene;
        this.activeScene.enter(payload);
    }

    getActiveScene() {
        return this.activeScene;
    }

    update(dt) {
        if (this.activeScene) {
            this.activeScene.update(dt);
        }
    }

    render(renderer) {
        if (this.activeScene) {
            this.activeScene.render(renderer);
        }
    }

    pause() {
        if (this.activeScene) {
            this.activeScene.pause();
        }
    }

    resume() {
        if (this.activeScene) {
            this.activeScene.resume();
        }
    }

    restart() {
        if (this.activeScene) {
            this.activeScene.restart();
        }
    }
}

export class ChamberScene extends GameScene {
    constructor({ physics, levelManager, renderer, waterSystem = null, callbacks = {} }) {
        super();
        this.physics = physics;
        this.levelManager = levelManager;
        this.renderer = renderer;
        this.waterSystem = waterSystem;
        this.callbacks = callbacks;

        this.level = null;
        this.objects = [];
        this.particles = [];
        this.feedbackEffects = [];
        this.prevLitReceivers = new Set();
        this.prevWrongReceivers = new Set();
        this.traceResult = null;
        this.selectedId = null;
        this.hoverTile = null;
        this.cursorTile = { x: 0, y: 0 };
        this.dragState = null;
        this.controlPrefs = {
            quickRotateOnClick: false,
            invertRotation: false
        };

        this.moves = 0;
        this.remainingSec = 0;
        this.elapsedSec = 0;
        this.particleSpawnClock = 0;
        this.paused = false;
        this.finished = false;
        this.celebrating = false;
        this.celebrationTimer = 0;
        this.pendingSolvedPayload = null;
        this.celebrating = false;
        this.celebrationTimer = 0;
        this.pendingSolvedPayload = null;
        this.showGridCoords = false;
    }

    enter(payload) {
        const levelNumber = payload?.levelNumber || this.levelManager.currentLevelNumber || 1;
        this.loadLevel(levelNumber);
    }

    loadLevel(levelNumber) {
        const level = this.levelManager.getLevel(levelNumber);
        if (!level) {
            return;
        }
        this.levelManager.setCurrentLevelNumber(level.number);
        this.level = level;

        const { width, height } = this.renderer.getDimensions();
        const cellW = width / level.gridCols;
        const cellH = height / level.gridRows;

        this.objects = this.levelManager.createObjectsForLevel(level, cellW, cellH);
        this.particles = [];
        this.feedbackEffects = [];
        this.prevLitReceivers = new Set();
        this.prevWrongReceivers = new Set();
        this.selectedId = null;
        this.dragState = null;
        this.cursorTile = { x: 0, y: 0 };
        this.moves = 0;
        this.bonusScore = 0;
        this.remainingSec = level.waterCapacitySeconds;
        this.elapsedSec = 0;
        this.particleSpawnClock = 0;
        this.stormEnabled = Boolean(level.waterSystem?.stormEnabled);
        this.stormCycleClock = 0;
        this.blackoutRemaining = 0;
        this.phantomEnabled = Boolean(level.waterSystem?.phantomEnabled);
        this.cosmicEnabled = Boolean(level.waterSystem?.cosmicEnabled);
        this.vanishSolid = true;
        this.paused = false;
        this.finished = false;
        this.celebrating = false;
        this.celebrationTimer = 0;
        this.pendingSolvedPayload = null;

        if (this.waterSystem) {
            this.waterSystem.loadConfig(level.waterSystem, level.elements);
            this.waterSystem.onPressureChange = () => {
                this.recomputeOptics();
                this.emitHudState();
            };
            this.waterSystem.onTemperatureChange = () => {
                this.recomputeOptics();
                this.emitHudState();
            };
            this.waterSystem.onGravityChange = () => {
                this.recomputeOptics();
                this.emitHudState();
            };
        }

        this.recomputeOptics();
        this.emitHudState();
    }

    restart() {
        if (this.level) {
            this.loadLevel(this.level.number);
        }
    }

    pause() {
        this.paused = true;
    }

    resume() {
        if (!this.finished) {
            this.paused = false;
        }
    }

    applyTimePenalty(seconds, reason) {
        if (this.finished || this.paused || !this.level) {
            return;
        }
        this.remainingSec = Math.max(0, this.remainingSec - seconds);
        this.callbacks.onGateAlert?.({ kind: 'penalty', message: reason });
        this.emitHudState();
        if (this.remainingSec <= 0) {
            this.finished = true;
            this.callbacks.onTimeout?.({
                level: this.level,
                moves: this.moves,
                trace: this.traceResult
            });
        }
    }

    setShowGridCoords(enabled) {
        this.showGridCoords = Boolean(enabled);
    }

    setControlPrefs(prefs = {}) {
        this.controlPrefs = { ...this.controlPrefs, ...prefs };
    }

    update(dt) {
        if (!this.level) {
            return;
        }

        const { width, height } = this.renderer.getDimensions();
        const cellW = width / this.level.gridCols;
        const cellH = height / this.level.gridRows;

        for (const obj of this.objects) {
            obj.syncGridDimensions(cellW, cellH);
            obj.update(dt);
            if (obj.coolCooldown > 0) {
                obj.coolCooldown = Math.max(0, obj.coolCooldown - dt);
            }
        }

        if (this.cosmicEnabled && !this.paused && !this.finished) {
            let receiverRotated = false;
            for (const obj of this.objects) {
                if (obj.isRotatingReceiver && !obj.energized) {
                    obj.orbitClock = (obj.orbitClock || 0) + dt;
                    if (obj.orbitClock >= 7.5) {
                        obj.orbitClock = 0;
                        obj.rotateStep(1);
                        receiverRotated = true;
                    }
                }
            }
            if (receiverRotated) {
                this.recomputeOptics();
                this.emitHudState();
            }
        }

        if (this.celebrating) {
            this.elapsedSec += dt;
            for (const fx of this.feedbackEffects) {
                fx.life += dt;
            }
            this.feedbackEffects = this.feedbackEffects.filter(fx => fx.life < fx.maxLife);
            for (const particle of this.particles) {
                particle.update(dt, { cellW, cellH });
            }
            this.particles = this.particles.filter(p => p.active);

            if (this.level?.waterSystem?.finalBeaconEnabled && this.traceResult?.segments?.length) {
                this.particleSpawnClock += dt;
                if (this.particleSpawnClock >= 0.05) {
                    this.particleSpawnClock = 0;
                    const seg = this.traceResult.segments[
                        Math.floor(Math.random() * this.traceResult.segments.length)
                    ];
                    this.particles.push(new BeamParticle(seg, 0, 3.6));
                }
            }

            this.celebrationTimer -= dt;
            if (this.celebrationTimer <= 0) {
                this.celebrating = false;
                const payload = this.pendingSolvedPayload;
                this.pendingSolvedPayload = null;
                if (payload) {
                    this.callbacks.onSolved?.(payload);
                }
            }
            return;
        }

        if (this.paused || this.finished) {
            return;
        }

        this.elapsedSec += dt;

        // Track timed electrical switches and thunderstorm outages
        if (this.stormEnabled) {
            const anyWasActive = this.objects.some(o => o.timedSwitch && o.powerRemaining > 0);
            let expiredJustNow = false;
            for (const o of this.objects) {
                if (o.timedSwitch && o.powerRemaining === 0 && o.wasPowered) {
                    expiredJustNow = true;
                }
                if (o.timedSwitch) {
                    o.wasPowered = o.powerRemaining > 0;
                }
            }

            if (this.blackoutRemaining > 0) {
                this.blackoutRemaining = Math.max(0, this.blackoutRemaining - dt);
                if (this.blackoutRemaining === 0) {
                    this.recomputeOptics();
                    this.callbacks.onGateAlert?.({
                        kind: 'neutral',
                        message: 'Storm surge cleared — restore timed switches to energize lightning gates!'
                    });
                }
            }

            this.stormCycleClock += dt;
            if (this.stormCycleClock >= 24.0) {
                this.stormCycleClock = 0;
                this.blackoutRemaining = 2.4;
                for (const o of this.objects) {
                    if (o.timedSwitch && o.powerRemaining > 0) {
                        o.powerRemaining = Math.max(0, o.powerRemaining - 5.0);
                    }
                }
                this.recomputeOptics();
                this.callbacks.onGateAlert?.({
                    kind: 'penalty',
                    message: '\u26a1 Lightning strike! Temporary electrical failure & -5s breaker drain — click Timed Switch to restore power!'
                });
            } else if (anyWasActive && expiredJustNow) {
                this.recomputeOptics();
                this.callbacks.onGateAlert?.({
                    kind: 'penalty',
                    message: '\u26a1 Timed breaker depleted! Re-activate the electrical switch to maintain gate power.'
                });
            }
        }

        if (this.phantomEnabled) {
            const nextSolid = (this.elapsedSec % 10.0) <= 6.8;
            if (nextSolid !== this.vanishSolid) {
                this.vanishSolid = nextSolid;
                this.recomputeOptics();
            }
        }

        if (this.waterSystem) {
            this.waterSystem.update(dt);
            this.checkVictoryState();
            if (this.finished) {
                return;
            }
        }

        // Water clock countdown in real time
        const prevWholeSec = Math.ceil(this.remainingSec);
        this.remainingSec = Math.max(0, this.remainingSec - dt);
        const nextWholeSec = Math.ceil(this.remainingSec);
        if (nextWholeSec !== prevWholeSec) {
            this.emitHudState();
        }

        if (this.remainingSec <= 0) {
            this.finished = true;
            this.callbacks.onTimeout?.({
                level: this.level,
                moves: this.moves,
                trace: this.traceResult
            });
            return;
        }

        // Spawn and update animated photon particles along active beams
        this.particleSpawnClock += dt;
        if (this.particleSpawnClock >= 0.22 && this.traceResult?.segments?.length) {
            this.particleSpawnClock = 0;
            const seg = this.traceResult.segments[
                Math.floor(Math.random() * this.traceResult.segments.length)
            ];
            this.particles.push(new BeamParticle(seg, 0, 2.8));
        }

        for (const particle of this.particles) {
            particle.update(dt, { cellW, cellH });
        }
        this.physics.detectParticleHits(this.particles, this.objects);
        this.particles = this.particles.filter(p => p.active);

        for (const fx of this.feedbackEffects) {
            fx.life += dt;
        }
        this.feedbackEffects = this.feedbackEffects.filter(fx => fx.life < fx.maxLife);
    }

    spawnFeedback(gridX, gridY, kind = 'success') {
        this.feedbackEffects.push({
            gridX,
            gridY,
            kind,
            life: 0,
            maxLife: 0.55
        });
    }

    render(renderer) {
        renderer.renderBoard({
            level: this.level,
            objects: this.objects,
            particles: this.particles,
            feedbackEffects: this.feedbackEffects,
            traceResult: this.traceResult,
            selectedId: this.selectedId,
            hoverTile: this.hoverTile,
            cursorTile: this.cursorTile,
            dragState: this.dragState,
            timeSec: this.elapsedSec,
            showGridCoords: this.showGridCoords,
            seaFogEnabled: Boolean(this.level?.waterSystem?.seaFogEnabled),
            ancientChamber: this.level.number === 3,
            underwaterMode: Boolean(this.level?.waterSystem?.underwaterEnabled),
            stormMode: this.stormEnabled,
            blackoutActive: this.blackoutRemaining > 0,
            iceMode: Boolean(this.level?.waterSystem?.iceEnabled),
            overgrownMode: Boolean(this.level?.waterSystem?.overgrownEnabled),
            clockworkMode: Boolean(this.level?.waterSystem?.clockworkEnabled),
            floatingMode: Boolean(this.level?.waterSystem?.gravityEnabled),
            gravityInverted: Boolean(this.waterSystem && this.waterSystem.gravityDir < 0),
            phantomMode: this.phantomEnabled,
            vanishSolid: this.vanishSolid,
            vanishCycle: this.elapsedSec % 10.0,
            volcanoMode: Boolean(this.level?.waterSystem?.volcanoEnabled),
            cosmicMode: this.cosmicEnabled,
            abyssalMode: Boolean(this.level?.waterSystem?.abyssalEnabled),
            finalBeaconMode: Boolean(this.level?.waterSystem?.finalBeaconEnabled),
            celebrationProgress: this.celebrating && this.level?.waterSystem?.finalBeaconEnabled
                ? Math.max(0, Math.min(1, 1 - this.celebrationTimer / 2.6))
                : 0,
            paused: this.paused
        });
        if (this.waterSystem) {
            this.waterSystem.render();
        }
    }

    recomputeOptics() {
        if (!this.level) {
            return;
        }
        const pressurePsi = this.waterSystem ? this.waterSystem.pressurePsi : 15;
        const temperatureC = this.waterSystem ? this.waterSystem.temperatureC : 15;
        const gravityInverted = Boolean(this.waterSystem && this.waterSystem.gravityDir < 0);
        this.traceResult = this.physics.solveOptics(
            this.level.gridCols,
            this.level.gridRows,
            this.objects,
            {
                pressurePsi,
                temperatureC,
                gravityInverted,
                vanishSolid: this.vanishSolid,
                blackoutActive: this.blackoutRemaining > 0
            }
        );

        // Detect newly energized receivers & wrong-color beam hits
        const nextLit = new Set();
        const nextWrong = new Set();
        for (const obj of this.objects) {
            if (obj.type !== 'RECEIVER' && obj.type !== 'ROTATING_RECEIVER') {
                continue;
            }
            if (obj.energized) {
                nextLit.add(obj.id);
                if (!this.prevLitReceivers.has(obj.id)) {
                    this.spawnFeedback(obj.gridX, obj.gridY, 'success');
                    this.callbacks.onSuccessPulse?.();
                }
            } else if (obj.wrongColorHit) {
                nextWrong.add(obj.id);
                if (!this.prevWrongReceivers.has(obj.id)) {
                    this.spawnFeedback(obj.gridX, obj.gridY, 'error');
                    const wrongMsg = obj.wrongColorHit === 'APERTURE ANGLE'
                        ? `Cosmic Receiver dish facing wrong way! Rotate receiver toward beam (${obj.beamColor}).`
                        : `Wrong beam color (${obj.wrongColorHit}) hit ${obj.beamColor} receiver!`;
                    this.callbacks.onWrongAction?.(wrongMsg);
                }
            }
        }
        this.prevLitReceivers = nextLit;
        this.prevWrongReceivers = nextWrong;

        if (this.waterSystem) {
            this.waterSystem.setGateLightMap(this.traceResult.gateLightMap);
            this.waterSystem.setStormState?.({
                blackoutActive: this.blackoutRemaining > 0,
                activeCircuits: this.traceResult.activeCircuits
            });
            if (this.level?.waterSystem?.overgrownEnabled) {
                const channels = new Set(
                    this.objects
                        .filter(o => o.envSwitch && o.switchOn && o.linkedGateId)
                        .map(o => o.linkedGateId)
                );
                this.waterSystem.unlockOvergrownDiscovery?.(channels);
            }
            if (this.level?.waterSystem?.abyssalEnabled) {
                const uwChannels = new Set(
                    this.objects
                        .filter(o => o.type === 'UNDERWATER_SWITCH' && o.switchOn && o.linkedGateId)
                        .map(o => o.linkedGateId)
                );
                this.waterSystem.unlockAbyssalDiscovery?.(uwChannels);
            }
            if (this.level?.waterSystem?.clockworkEnabled) {
                const mechChannels = new Set(
                    this.objects
                        .filter(o => o.mechSwitch && o.switchOn && o.linkedGateId)
                        .map(o => o.linkedGateId)
                );
                this.waterSystem.setClockworkState?.({
                    pumpActive: mechChannels.has('clutch-pump'),
                    escapementOn: mechChannels.has('clock-escapement')
                });
            }
            if (this.level?.waterSystem?.volcanoEnabled) {
                const coolChannels = new Set(
                    this.objects
                        .filter(o => o.isCoolingValve && o.energized && o.linkedGateId)
                        .map(o => o.linkedGateId)
                );
                this.waterSystem.setCoolBeamChannels?.(coolChannels);
            }
        }

        // Auto-collect hidden bonus relics struck by illuminated lighthouse rays
        for (const obj of this.objects) {
            if (obj.isBonusRelic && obj.rayDiscovered && !obj.collected) {
                this.collectBonusRelic(obj);
            }
        }
        this.checkVictoryState();
    }

    checkVictoryState() {
        if (this.finished || !this.level || !this.traceResult) {
            return;
        }
        const gatesReady = this.waterSystem ? this.waterSystem.allGatesActive : true;
        if (this.traceResult.solved && gatesReady) {
            this.finished = true;
            this.celebrating = true;
            this.celebrationTimer = this.level?.waterSystem?.finalBeaconEnabled ? 2.6 : 0.85;
            this.levelManager.markCompleted(this.level.number);

            for (const obj of this.objects) {
                if (obj.type === 'RECEIVER' || obj.type === 'ROTATING_RECEIVER' || obj.type === 'RESONANCE_NODE') {
                    this.spawnFeedback(obj.gridX, obj.gridY, 'success');
                }
            }
            this.callbacks.onCelebrationStart?.();
            this.pendingSolvedPayload = {
                level: this.level,
                moves: this.moves,
                bonusScore: this.bonusScore,
                remainingSec: Math.ceil(this.remainingSec),
                trace: this.traceResult
            };
        }
    }

    emitHudState() {
        if (!this.level) {
            return;
        }
        const selected = this.objects.find(o => o.id === this.selectedId);
        this.callbacks.onHudUpdate?.({
            level: this.level,
            moves: this.moves,
            bonusScore: this.bonusScore,
            remainingSec: Math.ceil(this.remainingSec),
            trace: this.traceResult,
            selectedObject: selected
                ? {
                    id: selected.id,
                    type: selected.type,
                    angle: selected.angle,
                    beamColor: selected.beamColor,
                    switchOn: selected.switchOn,
                    powerRemaining: selected.powerRemaining,
                    melted: selected.melted,
                    vineCleared: selected.vineCleared,
                    collected: selected.collected,
                    discoveredByLight: selected.discoveredByLight,
                    illusionExposed: selected.illusionExposed,
                    solidPhase: selected.solidPhase,
                    coolCooldown: selected.coolCooldown || 0,
                    energized: selected.energized
                }
                : null,
            waterSnapshot: this.waterSystem ? this.waterSystem.getSnapshot() : null,
            canRotateSelected: Boolean(selected && selected.rotatable && selected.vineCleared && selected.discoveredByLight !== false) && !this.finished
        });
    }

    handlePointerMove(pt) {
        this.hoverTile = this.pointToTile(pt);
    }

    handlePointerLeave() {
        this.hoverTile = null;
    }

    handleDragStart(pt) {
        if (this.paused || this.finished || !this.level) {
            return false;
        }
        const picked = this.physics.pickObjectAtPoint(pt.x, pt.y, this.objects);
        if (!picked) {
            return false;
        }
        this.selectedId = picked.id;
        this.cursorTile = { x: picked.gridX, y: picked.gridY };
        this.emitHudState();

        if (!picked.movable || (picked.vineCovered && !picked.vineCleared)) {
            if (picked.vineCovered && !picked.vineCleared) {
                this.callbacks.onWrongAction?.('\ud83c\udf3f Vine-covered! Click / press Space to cut vines before moving.');
            }
            return false;
        }
        this.dragState = {
            objectId: picked.id,
            pointerPt: pt,
            targetTile: { x: picked.gridX, y: picked.gridY },
            valid: false
        };
        return true;
    }

    handleDragMove(pt) {
        if (!this.dragState || !this.level) {
            return;
        }
        this.dragState.pointerPt = pt;
        const tile = this.pointToTile(pt);
        this.dragState.targetTile = tile;
        if (!tile) {
            this.dragState.valid = false;
            return;
        }
        const occupied = this.objects.some(
            o => o.id !== this.dragState.objectId && o.gridX === tile.x && o.gridY === tile.y
        );
        const hazardObj = this.objects.find(o => o.isHazard && o.gridX === tile.x && o.gridY === tile.y);
        if (hazardObj && this.dragState.lastHazardTile !== `${tile.x},${tile.y}`) {
            this.dragState.lastHazardTile = `${tile.x},${tile.y}`;
            this.spawnFeedback(tile.x, tile.y, 'error');
            this.applyTimePenalty(6, '\u26a1 Electrical hazard shock! Avoid dragging across energized arc zones (-6s)');
        }
        this.dragState.valid = !occupied;
    }

    handleDragEnd(pt) {
        if (!this.dragState) {
            return;
        }
        this.handleDragMove(pt);
        const dragged = this.objects.find(o => o.id === this.dragState.objectId);
        const { targetTile, valid } = this.dragState;
        this.dragState = null;

        if (dragged && valid && targetTile && (targetTile.x !== dragged.gridX || targetTile.y !== dragged.gridY)) {
            const { width, height } = this.renderer.getDimensions();
            dragged.moveToGrid(
                targetTile.x,
                targetTile.y,
                width / this.level.gridCols,
                height / this.level.gridRows
            );
            this.cursorTile = { x: targetTile.x, y: targetTile.y };
            this.moves += 1;
            this.spawnFeedback(targetTile.x, targetTile.y, 'success');
            this.callbacks.onActionSound?.();
            this.recomputeOptics();
        } else if (dragged && !valid && targetTile) {
            this.spawnFeedback(targetTile.x, targetTile.y, 'error');
            this.callbacks.onWrongAction?.('Cannot place mechanism on an occupied tile.');
        }
        this.emitHudState();
    }

    handleDragCancel() {
        this.dragState = null;
    }

    handlePointerClick(pt) {
        if (this.paused || this.finished || !this.level) {
            return;
        }
        const picked = this.physics.pickObjectAtPoint(pt.x, pt.y, this.objects);
        if (picked) {
            this.cursorTile = { x: picked.gridX, y: picked.gridY };
            this.selectOrMoveAtTile(picked.gridX, picked.gridY);
            return;
        }
        const tile = this.pointToTile(pt);
        if (tile) {
            this.cursorTile = tile;
            this.selectOrMoveAtTile(tile.x, tile.y);
        }
    }

    navigateSelectable(dx, dy) {
        if (this.paused || this.finished || !this.level) {
            return;
        }
        const selectables = this.objects.filter(
            o => o.rotatable || o.movable || o.toggleable || o.timedSwitch || o.isBonusRelic || o.isGravityZone || o.isCoolingValve
        );
        if (!selectables.length) {
            return;
        }
        const current = selectables.find(o => o.id === this.selectedId);
        if (!current) {
            const first = selectables[0];
            this.selectedId = first.id;
            this.cursorTile = { x: first.gridX, y: first.gridY };
            this.emitHudState();
            return;
        }

        let best = null;
        let bestScore = Infinity;
        for (const candidate of selectables) {
            if (candidate.id === current.id) {
                continue;
            }
            const vx = candidate.gridX - current.gridX;
            const vy = candidate.gridY - current.gridY;
            const forward = vx * dx + vy * dy;
            if (forward <= 0) {
                continue;
            }
            const lateral = Math.abs(vx * dy + vy * dx);
            const score = forward + lateral * 2.2;
            if (score < bestScore) {
                bestScore = score;
                best = candidate;
            }
        }

        if (best) {
            this.selectedId = best.id;
            this.cursorTile = { x: best.gridX, y: best.gridY };
            this.emitHudState();
        }
    }

    activateSelected() {
        if (this.paused || this.finished) {
            return;
        }
        const selected = this.objects.find(o => o.id === this.selectedId);
        if (selected && selected.vineCovered && !selected.vineCleared) {
            this.clearVineMechanism(selected);
            return;
        }
        if (selected && selected.isBonusRelic && !selected.collected) {
            this.collectBonusRelic(selected);
            return;
        }
        if (selected && selected.isGravityZone) {
            this.waterSystem?.toggleGravityDirection();
            this.moves += 1;
            this.spawnFeedback(selected.gridX, selected.gridY, 'success');
            this.callbacks.onActionSound?.();
            return;
        }
        if (selected && selected.isCoolingValve) {
            this.triggerCoolingValveObject(selected);
            return;
        }
        if (selected && (selected.toggleable || selected.timedSwitch)) {
            this.toggleSwitchObject(selected);
            return;
        }
        if (selected && selected.rotatable) {
            this.rotateSelected(1);
            return;
        }
        if (!selected) {
            this.cycleSelectedOptic();
        }
    }

    interactMechanism() {
        if (this.paused || this.finished) {
            return;
        }
        const selected = this.objects.find(o => o.id === this.selectedId);
        if (selected && selected.vineCovered && !selected.vineCleared) {
            this.clearVineMechanism(selected);
            return;
        }
        if (selected && selected.isBonusRelic && !selected.collected) {
            this.collectBonusRelic(selected);
            return;
        }
        if (selected && selected.isGravityZone) {
            this.waterSystem?.toggleGravityDirection();
            this.moves += 1;
            this.spawnFeedback(selected.gridX, selected.gridY, 'success');
            this.callbacks.onActionSound?.();
            return;
        }
        if (selected && selected.isCoolingValve) {
            this.triggerCoolingValveObject(selected);
            return;
        }
        if (selected && (selected.toggleable || selected.timedSwitch)) {
            this.toggleSwitchObject(selected);
            return;
        }
        if (selected && selected.rotatable) {
            this.rotateSelected(1);
            return;
        }
        this.callbacks.onFallbackInteract?.();
    }

    triggerCoolingValveObject(valveObj) {
        if (!valveObj || !valveObj.isCoolingValve || this.paused || this.finished) {
            return;
        }
        if (valveObj.coolCooldown > 0) {
            this.spawnFeedback(valveObj.gridX, valveObj.gridY, 'error');
            this.callbacks.onWrongAction?.(`\u2744 Cryo Valve recharging (${valveObj.coolCooldown.toFixed(1)}s left)!`);
            this.emitHudState();
            return;
        }
        const drop = this.waterSystem?.triggerCoolingValve?.(valveObj.linkedGateId, valveObj.energized) ?? 28;
        valveObj.coolCooldown = 3.5;
        this.moves += 1;
        this.spawnFeedback(valveObj.gridX, valveObj.gridY, 'success');
        this.callbacks.onActionSound?.();
        this.callbacks.onGateAlert?.({
            kind: 'open',
            message: `\u2744 Cryo Valve ${(valveObj.linkedGateId || '').toUpperCase()} quenched vessels (-${drop}\u00b0C)!`
        });
        this.emitHudState();
    }

    clearVineMechanism(obj) {
        if (!obj || obj.vineCleared || this.paused || this.finished) {
            return;
        }
        obj.vineCleared = true;
        this.moves += 1;
        this.spawnFeedback(obj.gridX, obj.gridY, 'success');
        this.callbacks.onActionSound?.();
        this.callbacks.onGateAlert?.({
            kind: 'open',
            message: `\ud83c\udf3f Vines cleared from ${obj.type.replace('_', ' ')} at (${obj.gridX}, ${obj.gridY})!`
        });
        this.recomputeOptics();
        this.emitHudState();
    }

    collectBonusRelic(relicObj) {
        if (!relicObj || relicObj.collected) {
            return;
        }
        relicObj.collected = true;
        this.bonusScore += 250;
        this.spawnFeedback(relicObj.gridX, relicObj.gridY, 'success');
        this.callbacks.onSuccessPulse?.();
        this.callbacks.onGateAlert?.({
            kind: 'open',
            message: `\u2728 Hidden Relic discovered at (${relicObj.gridX}, ${relicObj.gridY})! (+250 Exploration Bonus)`
        });
        this.emitHudState();
    }

    toggleSwitchObject(switchObj) {
        if (!switchObj || (!switchObj.toggleable && !switchObj.timedSwitch) || this.paused || this.finished) {
            return;
        }
        if (switchObj.timedSwitch) {
            switchObj.powerRemaining = switchObj.powerDuration;
            switchObj.wasPowered = true;
            this.blackoutRemaining = 0;
            this.callbacks.onGateAlert?.({
                kind: 'open',
                message: `\u26a1 Temporary power restored on ${(switchObj.linkedGateId || 'circuit').toUpperCase()} for ${Math.round(switchObj.powerDuration)}s!`
            });
        } else {
            switchObj.switchOn = !switchObj.switchOn;
        }
        this.moves += 1;
        this.spawnFeedback(switchObj.gridX, switchObj.gridY, 'success');
        this.callbacks.onActionSound?.();
        this.recomputeOptics();
        this.emitHudState();
    }

    rotateSelected(direction = 1) {
        if (this.paused || this.finished) {
            return;
        }
        const dir = this.controlPrefs.invertRotation ? -direction : direction;
        const selected = this.objects.find(o => o.id === this.selectedId);
        if (selected && selected.isIcePrism && (this.waterSystem?.temperatureC ?? 15) < (this.waterSystem?.minMeltTempC ?? 5)) {
            this.spawnFeedback(selected.gridX, selected.gridY, 'error');
            this.callbacks.onWrongAction?.('\u2744 Ice Prism frozen shut! Heat Chamber to +5\u00b0C or higher to thaw and rotate.');
            this.emitHudState();
            return;
        }
        if (selected && selected.isHiddenOptic && !selected.discoveredByLight) {
            this.spawnFeedback(selected.gridX, selected.gridY, 'error');
            this.callbacks.onWrongAction?.(`\u2728 Hidden object at (${selected.gridX}, ${selected.gridY})! Aim a lighthouse beam here first to reveal it.`);
            this.emitHudState();
            return;
        }
        if (selected && selected.rotateStep(dir)) {
            if (selected.isClockworkGear && selected.syncTrain) {
                const siblings = this.objects.filter(
                    o => o.id !== selected.id && o.isClockworkGear && o.syncTrain === selected.syncTrain
                );
                for (const sib of siblings) {
                    sib.rotateStep(-dir);
                    this.spawnFeedback(sib.gridX, sib.gridY, 'success');
                }
            }
            this.moves += 1;
            this.spawnFeedback(selected.gridX, selected.gridY, 'success');
            this.callbacks.onActionSound?.();
            this.recomputeOptics();
            this.emitHudState();
        }
    }

    cycleSelectedOptic() {
        if (this.paused || this.finished) {
            return;
        }
        const selectables = this.objects.filter(
            o => o.rotatable || o.movable || o.toggleable || o.timedSwitch || o.isBonusRelic || o.isGravityZone || o.isCoolingValve
        );
        if (!selectables.length) {
            return;
        }
        const idx = selectables.findIndex(o => o.id === this.selectedId);
        const next = selectables[(idx + 1) % selectables.length];
        this.selectedId = next.id;
        this.cursorTile = { x: next.gridX, y: next.gridY };
        this.emitHudState();
    }

    selectOrMoveAtTile(gridX, gridY) {
        const clickedObj = this.objects.find(o => o.gridX === gridX && o.gridY === gridY);
        const selectedObj = this.objects.find(o => o.id === this.selectedId);

        if (clickedObj) {
            if (clickedObj.vineCovered && !clickedObj.vineCleared) {
                this.selectedId = clickedObj.id;
                this.clearVineMechanism(clickedObj);
                return;
            }
            if (clickedObj.isBonusRelic) {
                this.selectedId = clickedObj.id;
                if (!clickedObj.collected) {
                    this.collectBonusRelic(clickedObj);
                } else {
                    this.emitHudState();
                }
                return;
            }
            if (clickedObj.isIllusion) {
                this.selectedId = null;
                clickedObj.illusionExposed = true;
                this.spawnFeedback(gridX, gridY, 'error');
                this.callbacks.onWrongAction?.('\ud83d\udc7b Phantom Mirage! Shine a lighthouse beam to test real reflectors.');
                this.emitHudState();
                return;
            }
            if (clickedObj.isHiddenOptic && !clickedObj.discoveredByLight) {
                this.selectedId = clickedObj.id;
                this.spawnFeedback(gridX, gridY, 'error');
                this.callbacks.onWrongAction?.(`\u2728 Concealed in supernatural fog! Route light onto (${gridX}, ${gridY}) to reveal it.`);
                this.emitHudState();
                return;
            }
            if (clickedObj.isGravityZone) {
                this.selectedId = clickedObj.id;
                this.waterSystem?.toggleGravityDirection();
                this.moves += 1;
                this.spawnFeedback(clickedObj.gridX, clickedObj.gridY, 'success');
                this.callbacks.onActionSound?.();
                return;
            }
            if (clickedObj.isCoolingValve) {
                this.selectedId = clickedObj.id;
                this.triggerCoolingValveObject(clickedObj);
                return;
            }
            if (clickedObj.toggleable || clickedObj.timedSwitch) {
                this.selectedId = clickedObj.id;
                this.toggleSwitchObject(clickedObj);
                return;
            }
            if (clickedObj.isHazard) {
                this.selectedId = null;
                this.spawnFeedback(gridX, gridY, 'error');
                this.applyTimePenalty(6, '\u26a1 High-voltage hazard zone! (-6s water)');
                this.emitHudState();
                return;
            }
            if (clickedObj.rotatable || clickedObj.movable) {
                const alreadySelected = this.selectedId === clickedObj.id;
                this.selectedId = clickedObj.id;
                if (alreadySelected && this.controlPrefs.quickRotateOnClick && clickedObj.rotatable) {
                    this.rotateSelected(1);
                    return;
                }
                this.emitHudState();
                return;
            }
            this.selectedId = null;
            this.spawnFeedback(gridX, gridY, 'error');
            const label = clickedObj.type === 'BUBBLE_OBSTACLE'
                ? 'Air-bubble column blocks beams until sealed by a switch or compressed at 25+ PSI.'
                : clickedObj.type === 'ICE_BLOCK'
                    ? (clickedObj.beamColor === 'AMBER'
                        ? '\u2744 Glacial barrier! Aim a warm AMBER ray directly into it to melt through.'
                        : '\u2744 Permafrost barrier! Heat Chamber to +10\u00b0C to melt this ice wall.')
                    : clickedObj.type === 'SECRET_PASSAGE'
                        ? '\ud83c\udfdb Ancient Secret Passage sealed by roots! Activate its Environmental Switch to open.'
                        : `${clickedObj.type.replace('_', ' ')} is fixed and cannot be rotated.`;
            this.callbacks.onWrongAction?.(label);
            this.emitHudState();
            return;
        }

        if (selectedObj && selectedObj.movable) {
            const { width, height } = this.renderer.getDimensions();
            selectedObj.moveToGrid(
                gridX,
                gridY,
                width / this.level.gridCols,
                height / this.level.gridRows
            );
            this.moves += 1;
            this.spawnFeedback(gridX, gridY, 'success');
            this.callbacks.onActionSound?.();
            this.recomputeOptics();
            this.emitHudState();
        } else {
            this.selectedId = null;
            this.emitHudState();
        }
    }

    pointToTile(pt) {
        if (!this.level) {
            return null;
        }
        const { width, height } = this.renderer.getDimensions();
        const x = Math.floor(pt.x / (width / this.level.gridCols));
        const y = Math.floor(pt.y / (height / this.level.gridRows));
        if (x < 0 || x >= this.level.gridCols || y < 0 || y >= this.level.gridRows) {
            return null;
        }
        return { x, y };
    }
}
