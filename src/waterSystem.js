export class WaterSystem {
  constructor() {
    this.reset();
  }

  reset(config = {}) {
    this.maxLevel = config.maxLevel ?? 100;
    this.currentLevel = config.initialLevel ?? this.maxLevel;
    this.drainRate = config.drainRate ?? 2.5;
    this.basin = config.basin ?? { x: 0, y: 660, w: 1280, h: 60 };
    this.time = 0;
  }

  update(dt) {
    this.time += dt;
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

    const waterGrad = ctx.createLinearGradient(0, fillY, 0, this.basin.y + this.basin.h);
    waterGrad.addColorStop(0, 'rgba(53, 214, 232, 0.48)');
    waterGrad.addColorStop(1, 'rgba(8, 126, 139, 0.72)');
    ctx.fillStyle = waterGrad;

    ctx.beginPath();
    ctx.moveTo(this.basin.x, this.basin.y + this.basin.h);
    for (let x = this.basin.x; x <= this.basin.x + this.basin.w; x += 24) {
      const wave = Math.sin(x * 0.025 + this.time * 3.2) * 3;
      ctx.lineTo(x, fillY + wave);
    }
    ctx.lineTo(this.basin.x + this.basin.w, this.basin.y + this.basin.h);
    ctx.closePath();
    ctx.fill();

    // Glowing cyan surface crest
    ctx.strokeStyle = '#35D6E8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = this.basin.x; x <= this.basin.x + this.basin.w; x += 24) {
      const wave = Math.sin(x * 0.025 + this.time * 3.2) * 3;
      if (x === this.basin.x) {
        ctx.moveTo(x, fillY + wave);
      } else {
        ctx.lineTo(x, fillY + wave);
      }
    }
    ctx.stroke();
  }
}
