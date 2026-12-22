export class PrismSystem {
  constructor() {
    this.prisms = [];
    this.rays = [];
  }

  reset(prisms = []) {
    this.prisms = prisms.map((p) => ({
      x: p.x,
      y: p.y,
      size: p.size ?? 36,
      angle: p.angle ?? 0,
    }));
    this.rays = [];
  }

  update(_dt) {
    // Raycasting and refraction logic will be implemented in later phases.
  }

  render(ctx) {
    for (const prism of this.prisms) {
      ctx.save();
      ctx.translate(prism.x, prism.y);
      ctx.rotate(prism.angle);

      const half = prism.size / 2;
      ctx.beginPath();
      ctx.moveTo(0, -half);
      ctx.lineTo(half, half);
      ctx.lineTo(-half, half);
      ctx.closePath();

      ctx.fillStyle = 'rgba(251, 191, 36, 0.22)';
      ctx.fill();
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }
  }
}
