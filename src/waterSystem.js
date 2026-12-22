export class WaterVessel {
  constructor(config = {}) {
    this.id = config.id ?? 'vessel-1';
    this.x = config.x ?? 80;
    this.y = config.y ?? 480;
    this.w = config.w ?? 64;
    this.h = config.h ?? 130;

    this.maxCapacity = config.maxCapacity ?? 100;
    this.minLevel = config.minLevel ?? 0;
    this.currentLevel = Math.min(
      this.maxCapacity,
      Math.max(this.minLevel, config.currentLevel ?? 50)
    );
    this.targetLevel = config.targetLevel ?? 75;
    this.inflowRate = config.inflowRate ?? 0;
    this.outflowRate = config.outflowRate ?? 1.5;
    this.connectedPipes = Array.isArray(config.connectedPipes) ? config.connectedPipes : [];
    this.active = Boolean(config.active ?? (this.currentLevel >= this.targetLevel));
  }

  getRatio() {
    if (this.maxCapacity <= 0) {
      return 0;
    }
    return Math.min(1, Math.max(0, this.currentLevel / this.maxCapacity));
  }

  isTargetMet() {
    return this.currentLevel >= this.targetLevel;
  }

  addWater(amount) {
    const prev = this.currentLevel;
    this.currentLevel = Math.min(this.maxCapacity, Math.max(this.minLevel, this.currentLevel + amount));
    return this.currentLevel - prev;
  }

  removeWater(amount) {
    const prev = this.currentLevel;
    this.currentLevel = Math.max(this.minLevel, this.currentLevel - amount);
    return prev - this.currentLevel;
  }
}

export class WaterSystem {
  constructor() {
    this.vessels = [];
    this.vesselMap = new Map();
    this.drips = [];
    this.time = 0;
    this.dripTimer = 0;
  }

  reset(config = {}) {
    this.time = 0;
    this.dripTimer = 0;
    this.drips = [];
    this.vessels = [];
    this.vesselMap.clear();

    const vesselConfigs = Array.isArray(config.vessels)
      ? config.vessels
      : [
          {
            id: 'main-clepsydra',
            x: 112,
            y: 470,
            w: 64,
            h: 140,
            maxCapacity: config.maxLevel ?? 100,
            minLevel: 0,
            currentLevel: config.initialLevel ?? 80,
            targetLevel: 60,
            inflowRate: 0,
            outflowRate: config.drainRate ?? 1.5,
            connectedPipes: [],
            active: true,
          },
        ];

    for (const vc of vesselConfigs) {
      const vessel = new WaterVessel(vc);
      this.vessels.push(vessel);
      this.vesselMap.set(vessel.id, vessel);
    }
  }

  getVessel(id) {
    return this.vesselMap.get(id) ?? null;
  }

  update(dt) {
    this.time += dt;
    this.dripTimer += dt;

    for (const vessel of this.vessels) {
      // Real-time inflow/outflow simulation
      const netRate = vessel.inflowRate - vessel.outflowRate;
      if (netRate !== 0) {
        vessel.addWater(netRate * dt);
      }

      // Water transfer through connected pipes
      for (const pipe of vessel.connectedPipes) {
        const targetId = typeof pipe === 'string' ? pipe : pipe.targetId;
        const transferRate = typeof pipe === 'string' ? 8 : (pipe.rate ?? 8);
        const target = this.vesselMap.get(targetId);
        if (target && vessel.currentLevel > vessel.minLevel && target.currentLevel < target.maxCapacity) {
          const moved = vessel.removeWater(transferRate * dt);
          const accepted = target.addWater(moved);
          if (accepted < moved) {
            vessel.addWater(moved - accepted);
          }
        }
      }

      vessel.active = vessel.isTargetMet();
    }

    // Spawn water dripping particles
    if (this.dripTimer >= 0.35) {
      this.dripTimer = 0;
      for (const vessel of this.vessels) {
        if (vessel.outflowRate > 0 && vessel.currentLevel > vessel.minLevel) {
          this.drips.push({
            x: vessel.x + vessel.w * 0.5 + (Math.random() - 0.5) * 10,
            y: vessel.y + vessel.h + 2,
            vy: 60 + Math.random() * 40,
            life: 0.7,
          });
        }
      }
    }

    for (let i = this.drips.length - 1; i >= 0; i--) {
      const d = this.drips[i];
      d.y += d.vy * dt;
      d.vy += 260 * dt;
      d.life -= dt;
      if (d.life <= 0) {
        this.drips.splice(i, 1);
      }
    }
  }

  getTotalLevel() {
    return this.vessels.reduce((sum, v) => sum + v.currentLevel, 0);
  }

  getTotalCapacity() {
    return this.vessels.reduce((sum, v) => sum + v.maxCapacity, 0);
  }

  getRatio() {
    const cap = this.getTotalCapacity();
    if (cap <= 0) {
      return 0;
    }
    return this.getTotalLevel() / cap;
  }

  areAllTargetsMet() {
    return this.vessels.length > 0 && this.vessels.every((v) => v.isTargetMet());
  }

  render(ctx) {
    // Render connecting pipes first
    for (const vessel of this.vessels) {
      for (const pipe of vessel.connectedPipes) {
        const targetId = typeof pipe === 'string' ? pipe : pipe.targetId;
        const target = this.vesselMap.get(targetId);
        if (!target) {
          continue;
        }
        ctx.strokeStyle = '#E5A83B';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(vessel.x + vessel.w, vessel.y + vessel.h * 0.75);
        ctx.lineTo(target.x, target.y + target.h * 0.75);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(53, 214, 232, 0.5)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }

    // Render each vessel
    for (const vessel of this.vessels) {
      const ratio = vessel.getRatio();
      const fillHeight = vessel.h * ratio;
      const fillY = vessel.y + (vessel.h - fillHeight);

      // Cyan glow when activated
      if (vessel.active) {
        const glow = ctx.createRadialGradient(
          vessel.x + vessel.w / 2,
          vessel.y + vessel.h / 2,
          10,
          vessel.x + vessel.w / 2,
          vessel.y + vessel.h / 2,
          vessel.w * 1.25
        );
        glow.addColorStop(0, 'rgba(53, 214, 232, 0.26)');
        glow.addColorStop(1, 'rgba(53, 214, 232, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(vessel.x - 30, vessel.y - 20, vessel.w + 60, vessel.h + 40);
      }

      // Vessel glass background
      ctx.fillStyle = 'rgba(7, 23, 43, 0.72)';
      ctx.fillRect(vessel.x, vessel.y, vessel.w, vessel.h);

      // Water gradient & animated surface
      if (fillHeight > 0) {
        const waterGrad = ctx.createLinearGradient(0, fillY, 0, vessel.y + vessel.h);
        waterGrad.addColorStop(0, 'rgba(53, 214, 232, 0.65)');
        waterGrad.addColorStop(1, 'rgba(8, 126, 139, 0.85)');
        ctx.fillStyle = waterGrad;

        ctx.beginPath();
        ctx.moveTo(vessel.x, vessel.y + vessel.h);
        for (let x = vessel.x; x <= vessel.x + vessel.w; x += 8) {
          const wave = Math.sin(x * 0.12 + this.time * 3.5) * 2;
          ctx.lineTo(x, Math.max(vessel.y, fillY + wave));
        }
        ctx.lineTo(vessel.x + vessel.w, vessel.y + vessel.h);
        ctx.closePath();
        ctx.fill();
      }

      // Target level measurement line
      const targetY = vessel.y + vessel.h * (1 - vessel.targetLevel / vessel.maxCapacity);
      ctx.strokeStyle = vessel.active ? '#35D6E8' : '#E5A83B';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(vessel.x - 4, targetY);
      ctx.lineTo(vessel.x + vessel.w + 4, targetY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Brass vessel frame
      ctx.strokeStyle = vessel.active ? '#35D6E8' : '#E5A83B';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(vessel.x, vessel.y, vessel.w, vessel.h);
    }

    // Render dripping water droplets
    ctx.fillStyle = '#35D6E8';
    for (const d of this.drips) {
      ctx.globalAlpha = Math.max(0, d.life);
      ctx.beginPath();
      ctx.arc(d.x, d.y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}
