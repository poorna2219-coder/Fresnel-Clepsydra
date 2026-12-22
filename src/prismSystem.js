export class PrismSystem {
  constructor() {
    this.emitter = null;
    this.prisms = [];
    this.receivers = [];
    this.rays = [];
    this.time = 0;
  }

  reset(config = {}) {
    this.time = 0;
    const prismList = Array.isArray(config) ? config : (config.prisms ?? []);
    this.prisms = prismList.map((p) => ({
      x: p.x,
      y: p.y,
      size: p.size ?? 40,
      angle: p.angle ?? 0,
      mode: p.mode ?? 'refract',
      active: false,
    }));

    this.emitter = Array.isArray(config)
      ? { x: 40, y: 520, angle: 0 }
      : (config.emitter ?? { x: 40, y: 520, angle: 0 });

    const receiverList = Array.isArray(config) ? [] : (config.receivers ?? []);
    this.receivers = receiverList.map((r) => ({
      id: r.id ?? 'rx-1',
      x: r.x,
      y: r.y,
      radius: r.radius ?? 20,
      activated: false,
      targetGateId: r.targetGateId ?? null,
    }));

    this.rays = [];
    this.traceRays();
  }

  update(dt) {
    this.time += dt;
    this.traceRays();
  }

  traceRays() {
    this.rays = [];
    for (const p of this.prisms) {
      p.active = false;
    }
    for (const r of this.receivers) {
      r.activated = false;
    }

    if (!this.emitter) {
      return;
    }

    let ox = this.emitter.x;
    let oy = this.emitter.y;
    let dx = Math.cos(this.emitter.angle ?? 0);
    let dy = Math.sin(this.emitter.angle ?? 0);

    const maxBounces = 8;
    const maxDist = 1600;
    const visited = new Set();

    for (let bounce = 0; bounce < maxBounces; bounce++) {
      let closestT = maxDist;
      let hitType = null;
      let hitObj = null;

      // Check prism intersections
      for (let i = 0; i < this.prisms.length; i++) {
        if (visited.has(i)) {
          continue;
        }
        const p = this.prisms[i];
        const t = this.intersectCircle(ox, oy, dx, dy, p.x, p.y, p.size * 0.52);
        if (t !== null && t > 2 && t < closestT) {
          closestT = t;
          hitType = 'prism';
          hitObj = { prism: p, index: i };
        }
      }

      // Check receiver intersections
      for (const r of this.receivers) {
        const t = this.intersectCircle(ox, oy, dx, dy, r.x, r.y, r.radius);
        if (t !== null && t > 2 && t < closestT) {
          closestT = t;
          hitType = 'receiver';
          hitObj = r;
        }
      }

      const ex = ox + dx * closestT;
      const ey = oy + dy * closestT;
      this.rays.push({ x1: ox, y1: oy, x2: ex, y2: ey });

      if (hitType === 'receiver') {
        hitObj.activated = true;
        break;
      } else if (hitType === 'prism') {
        const { prism, index } = hitObj;
        prism.active = true;
        visited.add(index);
        ox = prism.x;
        oy = prism.y;
        // Outgoing direction follows prism orientation
        const outAngle = prism.mode === 'reflect' ? prism.angle * 2 : prism.angle;
        dx = Math.cos(outAngle);
        dy = Math.sin(outAngle);
      } else {
        break;
      }
    }
  }

  intersectCircle(ox, oy, dx, dy, cx, cy, r) {
    const fx = ox - cx;
    const fy = oy - cy;
    const b = 2 * (fx * dx + fy * dy);
    const c = fx * fx + fy * fy - r * r;
    const disc = b * b - 4 * c;
    if (disc < 0) {
      return null;
    }
    const sqrtD = Math.sqrt(disc);
    const t1 = (-b - sqrtD) / 2;
    if (t1 > 0) {
      return t1;
    }
    const t2 = (-b + sqrtD) / 2;
    return t2 > 0 ? t2 : null;
  }

  getBeaconEnergy() {
    if (this.receivers.length === 0) {
      return this.prisms.some((p) => p.active) ? 1 : 0;
    }
    const activeCount = this.receivers.filter((r) => r.activated).length;
    return activeCount / this.receivers.length;
  }

  render(ctx) {
    // 1. Render light beams (cyan + gold filament)
    for (const ray of this.rays) {
      ctx.save();
      ctx.lineCap = 'round';

      ctx.strokeStyle = 'rgba(53, 214, 232, 0.22)';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(ray.x1, ray.y1);
      ctx.lineTo(ray.x2, ray.y2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(53, 214, 232, 0.78)';
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.strokeStyle = 'rgba(229, 168, 59, 0.9)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }

    // 2. Render lighthouse emitter
    if (this.emitter) {
      ctx.save();
      ctx.translate(this.emitter.x, this.emitter.y);
      ctx.fillStyle = '#E5A83B';
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#35D6E8';
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 3. Render receivers & target indicators
    for (const r of this.receivers) {
      ctx.save();
      ctx.translate(r.x, r.y);
      const pulse = 0.75 + 0.25 * Math.sin(this.time * 4);

      ctx.strokeStyle = r.activated ? '#35D6E8' : '#E5A83B';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, r.radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = r.activated
        ? `rgba(53, 214, 232, ${(0.55 * pulse).toFixed(2)})`
        : 'rgba(229, 168, 59, 0.18)';
      ctx.beginPath();
      ctx.arc(0, 0, r.radius * 0.65, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 4. Render prisms
    for (const prism of this.prisms) {
      const pulse = 0.7 + 0.3 * Math.sin(this.time * 2.5 + prism.x * 0.01);
      const half = prism.size / 2;

      ctx.save();
      ctx.translate(prism.x, prism.y);

      const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, prism.size * 1.2);
      glow.addColorStop(
        0,
        prism.active
          ? `rgba(53, 214, 232, ${(0.42 * pulse).toFixed(2)})`
          : `rgba(53, 214, 232, ${(0.18 * pulse).toFixed(2)})`
      );
      glow.addColorStop(0.6, 'rgba(229, 168, 59, 0.10)');
      glow.addColorStop(1, 'rgba(7, 23, 43, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, prism.size * 1.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = prism.active ? '#35D6E8' : 'rgba(229, 168, 59, 0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, half * 1.15, 0, Math.PI * 2);
      ctx.stroke();

      ctx.rotate(prism.angle);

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
      ctx.strokeStyle = prism.active ? '#35D6E8' : '#E5A83B';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.restore();
    }
  }
}
