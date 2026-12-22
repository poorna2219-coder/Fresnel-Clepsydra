export class WaterSystem {
  constructor() {
    this.reset();
  }

  reset(config = {}) {
    this.maxLevel = config.maxLevel ?? 100;
    this.currentLevel = config.initialLevel ?? this.maxLevel;
    this.drainRate = config.drainRate ?? 2.5;
    this.basin = config.basin ?? { x: 0, y: 660, w: 1280, h: 60 };
  }

  update(dt) {
    if (this.currentLevel > 0) {
      this.currentLevel = Math.max(0, this.currentLevel - this.drainRate * dt);
    }
  }

  getRatio() {
    if (this.maxLevel <= 0) {
      return 0;
    }
    return this.currentLevel / this.maxLevel;
  }

  render(ctx) {
    const ratio = this.getRatio();
    if (ratio <= 0) {
      return;
    }

    const fillHeight = this.basin.h * ratio;
    const fillY = this.basin.y + (this.basin.h - fillHeight);

    ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.fillRect(this.basin.x, fillY, this.basin.w, fillHeight);

    ctx.strokeStyle = 'rgba(125, 211, 252, 0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(this.basin.x, fillY);
    ctx.lineTo(this.basin.x + this.basin.w, fillY);
    ctx.stroke();
  }
}
