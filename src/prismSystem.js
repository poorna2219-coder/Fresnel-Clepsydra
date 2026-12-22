export class PrismSystem {
  constructor() {
    this.prisms = [];
    this.rays = [];
    this.time = 0;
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

  update(dt) {
    this.time += dt;
  }

  render(ctx) {
    for (const prism of this.prisms) {
      const pulse = 0.7 + 0.3 * Math.sin(this.time * 2.5 + prism.x * 0.01);
      const half = prism.size / 2;

      ctx.save();
      ctx.translate(prism.x, prism.y);

      // Soft cyan-gold refraction aura
      const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, prism.size * 1.15);
      glow.addColorStop(0, `rgba(53, 214, 232, ${(0.28 * pulse).toFixed(2)})`);
      glow.addColorStop(0.6, 'rgba(229, 168, 59, 0.08)');
      glow.addColorStop(1, 'rgba(7, 23, 43, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, prism.size * 1.15, 0, Math.PI * 2);
      ctx.fill();

      // Brass mounting ring
      ctx.strokeStyle = 'rgba(229, 168, 59, 0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, half * 1.15, 0, Math.PI * 2);
      ctx.stroke();

      ctx.rotate(prism.angle);

      // Crystal prism body
      const crystalGrad = ctx.createLinearGradient(-half, -half, half, half);
      crystalGrad.addColorStop(0, 'rgba(184, 200, 223, 0.45)');
      crystalGrad.addColorStop(0.5, 'rgba(53, 214, 232, 0.32)');
      crystalGrad.addColorStop(1, 'rgba(8, 126, 139, 0.42)');

      ctx.beginPath();
      ctx.moveTo(0, -half);
      ctx.lineTo(half, half);
      ctx.lineTo(-half, half);
      ctx.closePath();

      ctx.fillStyle = crystalGrad;
      ctx.fill();
      ctx.strokeStyle = '#35D6E8';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Inner facet highlight
      ctx.beginPath();
      ctx.moveTo(0, -half * 0.65);
      ctx.lineTo(half * 0.45, half * 0.55);
      ctx.lineTo(-half * 0.15, half * 0.55);
      ctx.closePath();
      ctx.fillStyle = 'rgba(184, 200, 223, 0.25)';
      ctx.fill();

      ctx.restore();
    }
  }
}
