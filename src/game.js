import { InputManager } from './input.js';
import { Player } from './player.js';
import { WaterSystem } from './waterSystem.js';
import { PrismSystem } from './prismSystem.js';
import { GateSystem } from './gateSystem.js';
import { LevelManager, LEVEL_META } from './levelManager.js';
import { AudioManager } from './audio.js';
import { UIManager } from './ui.js';
import { Atmosphere, PALETTE } from './atmosphere.js';
import { aabbIntersects } from './collision.js';

export const LOGICAL_WIDTH = 1280;
export const LOGICAL_HEIGHT = 720;

export const SCENES = {
  LOADING: 'loading',
  MENU: 'menu',
  LEVEL_SELECT: 'levelSelect',
  HOW_TO_PLAY: 'howToPlay',
  SETTINGS: 'settings',
  CREDITS: 'credits',
  PLAYING: 'playing',
  PAUSED: 'paused',
  LEVEL_COMPLETE: 'levelComplete',
  VICTORY: 'victory',
};

export class Game {
  constructor(canvas, uiOverlay) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.uiOverlay = uiOverlay;

    this.scene = SCENES.MENU;
    this.isRunning = false;
    this.lastTimestamp = 0;
    this.rafId = null;

    this.scale = 1;
    this.dpr = 1;
    this.shakeTime = 0;
    this.shakeMagnitude = 0;
    this.celebrationParticles = [];
    this.settings = this.loadDisplaySettings();

    this.input = new InputManager(this.canvas, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    this.audio = new AudioManager();
    this.player = new Player();
    this.waterSystem = new WaterSystem();
    this.prismSystem = new PrismSystem();
    this.gateSystem = new GateSystem();
    this.levelManager = new LevelManager();
    this.atmosphere = new Atmosphere(LOGICAL_WIDTH, LOGICAL_HEIGHT);
    this.ui = new UIManager(this.uiOverlay, {
      onStart: () => {
        this.audio.startMusic();
        this.startLevel(0);
      },
      onLevelSelect: () => {
        this.audio.startMusic();
        this.setScene(SCENES.LEVEL_SELECT);
      },
      onSelectLevel: (idx) => {
        this.audio.startMusic();
        this.startLevel(idx);
      },
      onHowToPlay: () => {
        this.audio.startMusic();
        this.setScene(SCENES.HOW_TO_PLAY);
      },
      onSettings: () => {
        this.audio.startMusic();
        this.setScene(SCENES.SETTINGS);
      },
      onCredits: () => {
        this.audio.startMusic();
        this.setScene(SCENES.CREDITS);
      },
      onToggleMute: (muted) => this.audio.setMuted(muted),
      onVolumeChange: (vol) => this.audio.setVolume(vol),
      onMusicVolumeChange: (vol) => this.audio.setMusicVolume(vol),
      onSfxVolumeChange: (vol) => this.audio.setSfxVolume(vol),
      onScreenShakeChange: (v) => {
        this.settings.screenShake = v;
        this.saveDisplaySettings();
      },
      onReducedEffectsChange: (v) => {
        this.settings.reducedEffects = v;
        this.saveDisplaySettings();
      },
      onGraphicsQualityChange: (q) => {
        this.settings.graphicsQuality = q;
        this.saveDisplaySettings();
      },
      onToggleFullscreen: () => this.toggleFullscreen(),
      onResetProgress: () => this.levelManager.resetProgress(),
      onPause: () => this.setScene(SCENES.PAUSED),
      onResume: () => this.setScene(SCENES.PLAYING),
      onRestart: () => this.startLevel(this.levelManager.currentIndex),
      onNextLevel: () => this.nextLevel(),
      onMenu: () => this.setScene(SCENES.MENU),
    });

    this._handleResize = this.resize.bind(this);
    this._loop = this.loop.bind(this);
  }

  init() {
    this.resize();
    window.addEventListener('resize', this._handleResize);
    this.input.init();
    this.setScene(SCENES.LOADING);
    setTimeout(() => {
      if (this.scene === SCENES.LOADING) {
        this.setScene(SCENES.MENU);
      }
    }, 550);
  }

  start() {
    if (this.isRunning) {
      return;
    }
    this.isRunning = true;
    this.lastTimestamp = performance.now();
    this.rafId = requestAnimationFrame(this._loop);
  }

  stop() {
    this.isRunning = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    window.removeEventListener('resize', this._handleResize);
    this.input.destroy();
  }

  resize() {
    const viewportW = window.innerWidth;
    const viewportH = window.innerHeight;
    const targetAspect = LOGICAL_WIDTH / LOGICAL_HEIGHT;
    const viewportAspect = viewportW / viewportH;

    let displayW;
    let displayH;

    if (viewportAspect > targetAspect) {
      displayH = viewportH * 0.94;
      displayW = displayH * targetAspect;
    } else {
      displayW = viewportW * 0.94;
      displayH = displayW / targetAspect;
    }

    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.style.width = `${Math.floor(displayW)}px`;
    this.canvas.style.height = `${Math.floor(displayH)}px`;
    this.canvas.width = Math.floor(LOGICAL_WIDTH * this.dpr);
    this.canvas.height = Math.floor(LOGICAL_HEIGHT * this.dpr);
    this.scale = displayW / LOGICAL_WIDTH;
  }

  setScene(nextScene) {
    this.scene = nextScene;
    const level = this.levelManager.getCurrentLevel();
    this.ui.renderScene(this.scene, {
      levelIndex: this.levelManager.currentIndex,
      levelCount: this.levelManager.getLevelCount(),
      levels: this.levelManager.levels,
      levelCards: this.levelManager.levels.map((lvl, idx) => ({
        index: idx,
        name: lvl.name,
        difficulty: LEVEL_META[idx]?.difficulty ?? 'NORMAL',
        description: LEVEL_META[idx]?.description ?? '',
        unlocked: this.levelManager.isUnlocked(idx),
        completed: this.levelManager.isCompleted(idx),
        stars: this.levelManager.getStars(idx),
      })),
      levelName: level?.name ?? '',
      objective: level?.objective ?? '',
      waterRatio: this.waterSystem.getRatio(),
      waterCurrent: this.waterSystem.getTotalLevel(),
      waterMax: this.waterSystem.getTotalCapacity(),
      beaconEnergy: this.prismSystem.getBeaconEnergy(),
      fogIntensity: level?.fogIntensity ?? 0.35,
      gateOpen: this.gateSystem.gates.some((g) => g.isOpen),
      muted: this.audio.muted,
      volume: this.audio.volume,
      musicVolume: this.audio.musicVolume,
      sfxVolume: this.audio.sfxVolume,
      screenShake: this.settings.screenShake,
      reducedEffects: this.settings.reducedEffects,
      graphicsQuality: this.settings.graphicsQuality,
    });
  }

  loadDisplaySettings() {
    try {
      const raw = localStorage.getItem('fresnel_clepsydra_settings');
      if (raw) {
        return { screenShake: true, reducedEffects: false, graphicsQuality: 'HIGH', ...JSON.parse(raw) };
      }
    } catch {
      // Ignore storage errors
    }
    return { screenShake: true, reducedEffects: false, graphicsQuality: 'HIGH' };
  }

  saveDisplaySettings() {
    try {
      localStorage.setItem('fresnel_clepsydra_settings', JSON.stringify(this.settings));
    } catch {
      // Ignore storage errors
    }
  }

  toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  async startLevel(index) {
    const level = await this.levelManager.loadLevel(index);
    if (!level) {
      return;
    }

    this.player.reset(level.spawn);
    this.waterSystem.reset(level.water);
    this.prismSystem.reset({
      emitter: level.emitter,
      prisms: level.prisms,
      receivers: level.receivers,
    });
    this.gateSystem.reset(level.gates, level.exit);
    this.checkpoint = null;
    this._openedGatesCount = 0;
    this._beaconStage = 1;
    this.setScene(SCENES.PLAYING);
  }

  async nextLevel() {
    const nextIndex = this.levelManager.currentIndex + 1;
    if (nextIndex < this.levelManager.getLevelCount()) {
      await this.startLevel(nextIndex);
    } else {
      this.setScene(SCENES.MENU);
    }
  }

  saveCheckpoint() {
    this.checkpoint = {
      player: { x: this.player.x, y: this.player.y },
      vessels: this.waterSystem.vessels.map((v) => ({ id: v.id, currentLevel: v.currentLevel })),
      valves: this.waterSystem.valves.map((v) => ({ id: v.id, isOpen: v.isOpen })),
      prisms: this.prismSystem.prisms.map((p) => p.angle),
    };
  }

  restoreCheckpoint() {
    if (!this.checkpoint) {
      return;
    }
    this.player.reset(this.checkpoint.player);
    for (const vs of this.checkpoint.vessels) {
      const v = this.waterSystem.getVessel(vs.id);
      if (v) {
        v.currentLevel = vs.currentLevel;
      }
    }
    for (const vState of this.checkpoint.valves) {
      const valve = this.waterSystem.valves.find((v) => v.id === vState.id);
      if (valve && valve.isOpen !== vState.isOpen) {
        this.waterSystem.toggleValve(valve);
      }
    }
    this.checkpoint.prisms.forEach((angle, idx) => {
      if (this.prismSystem.prisms[idx]) {
        this.prismSystem.prisms[idx].angle = angle;
      }
    });
    this.ui.showNotification('Restored from last checkpoint.');
  }

  triggerScreenShake(magnitude = 4, duration = 0.22) {
    if (!this.settings.screenShake || this.settings.reducedEffects) {
      return;
    }
    this.shakeMagnitude = Math.max(this.shakeMagnitude, magnitude);
    this.shakeTime = Math.max(this.shakeTime, duration);
  }

  spawnCelebrationParticles(x, y, count = 24) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.3;
      const speed = 70 + Math.random() * 140;
      this.celebrationParticles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        life: 0.9 + Math.random() * 0.5,
        color: i % 2 === 0 ? '#35D6E8' : '#E5A83B',
      });
    }
  }

  loop(timestamp) {
    if (!this.isRunning) {
      return;
    }

    const rawDt = (timestamp - this.lastTimestamp) / 1000;
    this.lastTimestamp = timestamp;
    const dt = Math.min(Math.max(rawDt, 0), 0.05);

    this.update(dt);
    this.render();

    this.rafId = requestAnimationFrame(this._loop);
  }

  update(dt) {
    const currentLevel = this.levelManager.getCurrentLevel();
    this.atmosphere.update(dt, currentLevel?.fogIntensity ?? 0.25);

    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
      if (this.shakeTime === 0) {
        this.shakeMagnitude = 0;
      }
    }

    for (let i = this.celebrationParticles.length - 1; i >= 0; i--) {
      const p = this.celebrationParticles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 260 * dt;
      p.life -= dt;
      if (p.life <= 0) {
        this.celebrationParticles.splice(i, 1);
      }
    }

    if (this.input.wasPressed('Escape')) {
      if (this.scene === SCENES.PLAYING) {
        this.setScene(SCENES.PAUSED);
      } else if (this.scene === SCENES.PAUSED) {
        this.setScene(SCENES.PLAYING);
      }
    }

    if (this.scene === SCENES.PLAYING) {
      if (this.input.wasPressed('KeyR')) {
        this.startLevel(this.levelManager.currentIndex);
        this.input.endFrame();
        return;
      }

      if (this.input.wasPressed('KeyC') && this.checkpoint) {
        this.restoreCheckpoint();
        this.input.endFrame();
        return;
      }

      const level = this.levelManager.getCurrentLevel();
      if (level && Array.isArray(level.platforms)) {
        for (const plat of level.platforms) {
          if (plat.moveRangeX || plat.moveRangeY) {
            plat.baseX = plat.baseX ?? plat.x;
            plat.baseY = plat.baseY ?? plat.y;
            plat.phase = (plat.phase ?? 0) + dt * (plat.moveSpeed ?? 1.4);
            plat.x = plat.baseX + Math.sin(plat.phase) * (plat.moveRangeX ?? 0);
            plat.y = plat.baseY + Math.sin(plat.phase) * (plat.moveRangeY ?? 0);
          }
        }
      }
      const levelWithGates = {
        ...level,
        platforms: [...(level?.platforms ?? []), ...this.gateSystem.getClosedColliders()],
      };
      this.player.update(dt, this.input, levelWithGates);

      if (this.input.wasPressed('KeyE')) {
        const hit = this.player.findNearbyInteractable(
          this.prismSystem.prisms,
          this.gateSystem.gates,
          this.waterSystem.valves
        );
        if (hit) {
          if (hit.type === 'prism') {
            hit.target.angle += Math.PI / 6;
            this.audio.playPrismChime();
            this.ui.showNotification('Crystal prism rotated.');
          } else if (hit.type === 'valve') {
            const isOpen = this.waterSystem.toggleValve(hit.target);
            this.audio.playValveTurn();
            this.ui.showNotification(isOpen ? 'Brass valve opened — water flowing.' : 'Brass valve closed.');
          } else if (hit.type === 'gate') {
            this.ui.showNotification(
              hit.target.isOpen ? 'Brass gate is unlocked.' : 'Gate locked — align Fresnel light.'
            );
          }
        }
      }

      this.waterSystem.update(dt);
      this.prismSystem.update(dt);
      this.gateSystem.update(dt, this.prismSystem, this.waterSystem, this.audio);

      const openCount = this.gateSystem.gates.filter((g) => g.isOpen).length;
      if (openCount > this._openedGatesCount) {
        this._openedGatesCount = openCount;
        this.saveCheckpoint();
        this.triggerScreenShake(4.5, 0.22);
        const lastGate = this.gateSystem.gates.find((g) => g.isOpen);
        if (lastGate) {
          this.spawnCelebrationParticles(lastGate.x + lastGate.w / 2, lastGate.y + lastGate.h / 2, 20);
        }
        this.ui.showNotification(`Checkpoint saved (${openCount}/${this.gateSystem.gates.length} gates unlocked).`);
      }

      if (this.levelManager.currentIndex === 4) {
        if (this._beaconStage === 1 && this.waterSystem.areAllTargetsMet()) {
          this._beaconStage = 2;
          this.audio.playPrismChime();
          this.ui.showNotification('STAGE 1 COMPLETE — Synchronize the prism network.');
        } else if (this._beaconStage === 2 && this.gateSystem.gates.every((g) => g.isOpen)) {
          this._beaconStage = 3;
          this.audio.playMechanicalClick();
          this.ui.showNotification('STAGE 2 COMPLETE — Reach the Eternal Beacon exit!');
        }
      }

      if (
        this.gateSystem.exitUnlocked &&
        this.gateSystem.exit &&
        aabbIntersects(this.player, this.gateSystem.exit)
      ) {
        this.levelManager.completeLevel(this.levelManager.currentIndex, 3);
        if (this.levelManager.currentIndex === this.levelManager.getLevelCount() - 1) {
          this.audio.playBeaconVictory();
          this.setScene(SCENES.VICTORY);
        } else {
          this.setScene(SCENES.LEVEL_COMPLETE);
        }
        this.input.endFrame();
        return;
      }
      this.ui.updateHud({
        levelIndex: this.levelManager.currentIndex,
        levelName: level?.name ?? '',
        objective: level?.objective ?? '',
        waterRatio: this.waterSystem.getRatio(),
        waterCurrent: this.waterSystem.getTotalLevel(),
        waterMax: this.waterSystem.getTotalCapacity(),
        beaconEnergy: this.prismSystem.getBeaconEnergy(),
        fogIntensity: this.atmosphere.currentFog,
        gateOpen: this.gateSystem.gates.some((g) => g.isOpen),
      });
    }

    this.input.endFrame();
  }

  render() {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    if (this.shakeTime > 0) {
      const sx = (Math.random() - 0.5) * 2 * this.shakeMagnitude;
      const sy = (Math.random() - 0.5) * 2 * this.shakeMagnitude;
      ctx.translate(sx, sy);
    }

    ctx.fillStyle = PALETTE.midnightNavy;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    const isMenuScene =
      this.scene === SCENES.LOADING ||
      this.scene === SCENES.MENU ||
      this.scene === SCENES.LEVEL_SELECT ||
      this.scene === SCENES.HOW_TO_PLAY ||
      this.scene === SCENES.SETTINGS ||
      this.scene === SCENES.CREDITS ||
      this.scene === SCENES.VICTORY;

    const parallax = isMenuScene ? 0 : (this.player.x - LOGICAL_WIDTH * 0.5) * 0.12;
    this.atmosphere.renderBackground(ctx, parallax);

    if (!isMenuScene) {
      const level = this.levelManager.getCurrentLevel();
      this.renderLevelGeometry(ctx, level);
      this.waterSystem.render(ctx);
      this.prismSystem.render(ctx);
      this.gateSystem.render(ctx);
      this.player.render(ctx);

      // Render puzzle-completion celebration particles
      for (const p of this.celebrationParticles) {
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    this.atmosphere.renderForegroundLighting(ctx);
    ctx.restore();
  }

  renderLevelGeometry(ctx, level) {
    if (!level || !Array.isArray(level.platforms)) {
      return;
    }

    for (const plat of level.platforms) {
      // Drop shadow
      ctx.fillStyle = 'rgba(7, 23, 43, 0.55)';
      ctx.fillRect(plat.x + 4, plat.y + 6, plat.w, plat.h);

      // Stone/ocean-slate body
      const bodyGrad = ctx.createLinearGradient(plat.x, plat.y, plat.x, plat.y + plat.h);
      bodyGrad.addColorStop(0, '#163854');
      bodyGrad.addColorStop(1, '#0b1e33');
      ctx.fillStyle = bodyGrad;
      ctx.fillRect(plat.x, plat.y, plat.w, plat.h);

      // Brass top trim
      ctx.fillStyle = PALETTE.brassGold;
      ctx.fillRect(plat.x, plat.y, plat.w, 4);

      // Subtle border
      ctx.strokeStyle = 'rgba(229, 168, 59, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(plat.x, plat.y, plat.w, plat.h);

      // Brass rivets along the top edge
      ctx.fillStyle = 'rgba(184, 200, 223, 0.6)';
      for (let rx = plat.x + 14; rx < plat.x + plat.w - 10; rx += 36) {
        ctx.beginPath();
        ctx.arc(rx, plat.y + 10, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}
