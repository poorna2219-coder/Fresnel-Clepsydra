import { ClepsydraWaterSystem } from './ClepsydraWaterSystem.js';
import { InputManager } from './InputManager.js';
import { LevelManager } from './LevelManager.js';
import { PhysicsEngine } from './PhysicsEngine.js';
import { Renderer } from './Renderer.js';
import { ChamberScene, SceneManager } from './SceneManager.js';

/**
 * Core 2D Game Engine orchestrating requestAnimationFrame loop,
 * update/render cycles, scenes, input, physics, water siphons, and level lifecycle.
 */
export class GameEngine {
    constructor(canvas, waterCanvas, callbacks = {}) {
        this.canvas = canvas;
        this.callbacks = callbacks;

        this.renderer = new Renderer(canvas);
        this.physics = new PhysicsEngine();
        this.levelManager = new LevelManager();
        this.sceneManager = new SceneManager();

        this.waterSystem = waterCanvas
            ? new ClepsydraWaterSystem(waterCanvas, {
                  onSiphonChanged: snapshot => {
                      this.callbacks.onActionSound?.();
                      this.callbacks.onWaterState?.(snapshot);
                      this.chamberScene.checkVictoryState();
                  },
                  onStateTick: snapshot => {
                      this.callbacks.onWaterState?.(snapshot);
                  },
                  onGateOpen: gate => {
                      this.callbacks.onGateOpen?.(gate);
                  },
                  onGateClosed: (gate, reason) => {
                      this.callbacks.onGateClosed?.(gate, reason);
                  },
                  onGateWarning: () => {
                      this.callbacks.onGateWarning?.();
                  },
                  onTimingPenalty: ({ penaltySeconds, reason }) => {
                      this.callbacks.onGatePenalty?.();
                      this.chamberScene.applyTimePenalty(penaltySeconds, reason);
                  },
                  onAllGatesSynced: () => {
                      this.callbacks.onAllGatesSynced?.();
                  }
              })
            : null;

        this.chamberScene = new ChamberScene({
            physics: this.physics,
            levelManager: this.levelManager,
            renderer: this.renderer,
            waterSystem: this.waterSystem,
            callbacks
        });
        this.sceneManager.register('chamber', this.chamberScene);

        this.input = new InputManager(canvas, {
            onPointerMove: pt => this.chamberScene.handlePointerMove(pt),
            onPointerLeave: () => this.chamberScene.handlePointerLeave(),
            onPointerClick: pt => this.chamberScene.handlePointerClick(pt),
            onDragStart: pt => this.chamberScene.handleDragStart(pt),
            onDragMove: pt => this.chamberScene.handleDragMove(pt),
            onDragEnd: pt => this.chamberScene.handleDragEnd(pt),
            onDragCancel: () => this.chamberScene.handleDragCancel(),
            onNavigateSelectable: (dx, dy) => this.chamberScene.navigateSelectable(dx, dy),
            onActivateSelected: () => this.chamberScene.activateSelected(),
            onInteractMechanism: () => this.chamberScene.interactMechanism(),
            onRotateCcw: () => this.chamberScene.rotateSelected(-1),
            onCycleOptic: () => this.chamberScene.cycleSelectedOptic(),
            onRestartLevel: () => this.callbacks.onRestartRequested?.(),
            onTogglePause: () => this.callbacks.onTogglePause?.()
        });

        this.rafId = null;
        this.lastTimeMs = 0;
        this.running = false;
        this.paused = false;

        this.loop = this.loop.bind(this);
    }

    async init() {
        const levels = await this.levelManager.loadAllLevels();
        this.sceneManager.switchTo('chamber', { levelNumber: 1 });
        this.start();
        return levels;
    }

    start() {
        if (this.running) {
            return;
        }
        this.running = true;
        this.lastTimeMs = performance.now();
        this.rafId = requestAnimationFrame(this.loop);
    }

    stop() {
        this.running = false;
        if (this.rafId !== null) {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
        }
    }

    pause() {
        this.paused = true;
        this.input.setEnabled(false);
        this.sceneManager.pause();
    }

    resume() {
        this.paused = false;
        this.input.setEnabled(true);
        this.sceneManager.resume();
        this.lastTimeMs = performance.now();
    }

    restart() {
        this.paused = false;
        this.input.setEnabled(true);
        this.sceneManager.restart();
    }

    loadLevel(levelNumber) {
        this.renderer.resize();
        this.waterSystem?.resize();
        this.paused = false;
        this.input.setEnabled(true);
        this.sceneManager.switchTo('chamber', { levelNumber });
    }

    resetVessels() {
        this.waterSystem?.resetVessels();
        this.chamberScene.emitHudState();
    }

    setInputEnabled(enabled) {
        this.input.setEnabled(enabled);
    }

    setShowGridCoords(enabled) {
        this.chamberScene.setShowGridCoords(enabled);
    }

    configureControls({ cooldownMs, quickRotateOnClick, invertRotation, dragThresholdPx } = {}) {
        this.input.configure({
            cooldownMs: cooldownMs ?? 180,
            dragThresholdPx: dragThresholdPx ?? 8
        });
        this.chamberScene.setControlPrefs({
            quickRotateOnClick: Boolean(quickRotateOnClick),
            invertRotation: Boolean(invertRotation)
        });
    }

    activateSelected() {
        this.chamberScene.activateSelected();
    }

    rotateSelected(direction = 1) {
        this.chamberScene.rotateSelected(direction);
    }

    cycleSelectedOptic() {
        this.chamberScene.cycleSelectedOptic();
    }

    getActiveState() {
        return {
            level: this.chamberScene.level,
            moves: this.chamberScene.moves,
            remainingSec: Math.ceil(this.chamberScene.remainingSec),
            finished: this.chamberScene.finished,
            paused: this.chamberScene.paused,
            trace: this.chamberScene.traceResult
        };
    }

    loop(nowMs) {
        if (!this.running) {
            return;
        }
        const rawDt = (nowMs - this.lastTimeMs) / 1000;
        this.lastTimeMs = nowMs;
        // Clamp dt so tab-switching never causes huge timer/physics leaps.
        const dt = Math.min(0.05, Math.max(0, rawDt));

        this.update(dt);
        this.render();

        this.rafId = requestAnimationFrame(this.loop);
    }

    update(dt) {
        this.sceneManager.update(dt);
    }

    render() {
        this.sceneManager.render(this.renderer);
    }
}
