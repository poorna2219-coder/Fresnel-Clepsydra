import { InputManager } from './input.js';
import { Player } from './player.js';
import { WaterSystem } from './waterSystem.js';
import { PrismSystem } from './prismSystem.js';
import { GateSystem } from './gateSystem.js';
import { LevelManager } from './levelManager.js';
import { AudioManager } from './audio.js';
import { UIManager } from './ui.js';

export const LOGICAL_WIDTH = 1280;
export const LOGICAL_HEIGHT = 720;

export const SCENES = {
  MENU: 'menu',
  PLAYING: 'playing',
  PAUSED: 'paused',
  LEVEL_COMPLETE: 'levelComplete',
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

    this.input = new InputManager(this.canvas, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    this.audio = new AudioManager();
    this.player = new Player();
    this.waterSystem = new WaterSystem();
    this.prismSystem = new PrismSystem();
    this.gateSystem = new GateSystem();
    this.levelManager = new LevelManager();
    this.ui = new UIManager(this.uiOverlay, {
      onStart: () => this.startLevel(0),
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
    this.setScene(SCENES.MENU);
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
    this.ui.renderScene(this.scene, {
      levelIndex: this.levelManager.currentIndex,
      levelCount: this.levelManager.getLevelCount(),
      levelName: this.levelManager.getCurrentLevel()?.name ?? '',
      waterRatio: this.waterSystem.getRatio(),
    });
  }

  async startLevel(index) {
    const level = await this.levelManager.loadLevel(index);
    if (!level) {
      return;
    }

    this.player.reset(level.spawn);
    this.waterSystem.reset(level.water);
    this.prismSystem.reset(level.prisms);
    this.gateSystem.reset(level.gates);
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
    if (this.input.wasPressed('Escape')) {
      if (this.scene === SCENES.PLAYING) {
        this.setScene(SCENES.PAUSED);
      } else if (this.scene === SCENES.PAUSED) {
        this.setScene(SCENES.PLAYING);
      }
    }

    if (this.scene === SCENES.PLAYING) {
      const level = this.levelManager.getCurrentLevel();
      this.player.update(dt, this.input, level);
      this.waterSystem.update(dt);
      this.prismSystem.update(dt);
      this.gateSystem.update(dt, this.prismSystem, this.waterSystem);
      this.ui.updateHud({
        levelIndex: this.levelManager.currentIndex,
        levelName: level?.name ?? '',
        waterRatio: this.waterSystem.getRatio(),
      });
    }

    this.input.endFrame();
  }

  render() {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    ctx.fillStyle = '#0b1120';
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    if (this.scene === SCENES.MENU) {
      this.renderMenuBackdrop(ctx);
    } else {
      const level = this.levelManager.getCurrentLevel();
      this.renderLevelGeometry(ctx, level);
      this.waterSystem.render(ctx);
      this.prismSystem.render(ctx);
      this.gateSystem.render(ctx);
      this.player.render(ctx);
    }

    ctx.restore();
  }

  renderMenuBackdrop(ctx) {
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
    ctx.lineWidth = 1;
    const step = 64;

    for (let x = 0; x <= LOGICAL_WIDTH; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, LOGICAL_HEIGHT);
      ctx.stroke();
    }

    for (let y = 0; y <= LOGICAL_HEIGHT; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(LOGICAL_WIDTH, y);
      ctx.stroke();
    }
  }

  renderLevelGeometry(ctx, level) {
    if (!level || !Array.isArray(level.platforms)) {
      return;
    }

    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;

    for (const plat of level.platforms) {
      ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
      ctx.strokeRect(plat.x, plat.y, plat.w, plat.h);
    }
  }
}
