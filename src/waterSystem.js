export class PipeConnection {
  constructor(config = {}) {
    this.id = config.id ?? `pipe-${Math.random().toString(36).slice(2, 7)}`;
    this.fromId = config.fromId;
    this.toId = config.toId;
    this.type = config.type ?? 'pipe'; // 'pipe' | 'siphon'
    this.rate = config.rate ?? 6;
    this.networkId = config.networkId ?? 'default';
    this.isOpen = config.isOpen ?? true;
    this.siphonThreshold = config.siphonThreshold ?? 20;
    this.pressure = 0;
    this.flowing = false;
  }
}

export class Valve {
  constructor(config = {}) {
    this.id = config.id ?? `valve-${Math.random().toString(36).slice(2, 7)}`;
    this.x = config.x ?? 0;
    this.y = config.y ?? 0;
    this.pipeIds = Array.isArray(config.pipeIds)
      ? config.pipeIds
      : config.pipeId
      ? [config.pipeId]
      : [];
    this.isOpen = Boolean(config.isOpen ?? false);
  }

  toggle() {
    this.isOpen = !this.isOpen;
    return this.isOpen;
  }
}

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
    this.pipes = [];
    this.pipeMap = new Map();
    this.valves = [];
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
    this.pipes = [];
    this.pipeMap.clear();
    this.valves = [];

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

      // Backward-compatible pipe definitions on vessel.connectedPipes
      for (const p of vessel.connectedPipes) {
        const targetId = typeof p === 'string' ? p : p.targetId;
        const rate = typeof p === 'string' ? 6 : (p.rate ?? 6);
        const pipe = new PipeConnection({
          id: `${vessel.id}->${targetId}`,
          fromId: vessel.id,
          toId: targetId,
          type: p.type ?? 'pipe',
          rate,
          isOpen: p.isOpen ?? true,
        });
        this.pipes.push(pipe);
        this.pipeMap.set(pipe.id, pipe);
      }
    }

    if (Array.isArray(config.pipes)) {
      for (const pc of config.pipes) {
        const pipe = new PipeConnection(pc);
        this.pipes.push(pipe);
        this.pipeMap.set(pipe.id, pipe);
      }
    }

    if (Array.isArray(config.valves)) {
      for (const vc of config.valves) {
        const valve = new Valve(vc);
        this.valves.push(valve);
        for (const pid of valve.pipeIds) {
          const pipe = this.pipeMap.get(pid);
          if (pipe) {
            pipe.isOpen = valve.isOpen;
          }
        }
      }
    }
  }

  toggleValve(valve) {
    if (!valve) {
      return false;
    }
    const open = valve.toggle();
    for (const pid of valve.pipeIds) {
      const pipe = this.pipeMap.get(pid);
      if (pipe) {
        pipe.isOpen = open;
      }
    }
    return open;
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
    }

    // Pipe & siphon transfer with pressure simulation and overflow/negative safeguards
    for (const pipe of this.pipes) {
      const from = this.vesselMap.get(pipe.fromId);
      const to = this.vesselMap.get(pipe.toId);
      pipe.flowing = false;
      pipe.pressure = 0;

      if (!from || !to || !pipe.isOpen) {
        continue;
      }

      if (pipe.type === 'siphon' && from.currentLevel < pipe.siphonThreshold) {
        continue;
      }

      const available = Math.max(0, from.currentLevel - from.minLevel);
      const headroom = Math.max(0, to.maxCapacity - to.currentLevel);
      if (available <= 0 || headroom <= 0) {
        continue;
      }

      const headDiff = Math.max(0.2, (from.getRatio() - to.getRatio() + 1) * 0.5);
      pipe.pressure = Math.min(1.5, headDiff);
      const desired = pipe.rate * pipe.pressure * dt;
      const actual = Math.min(desired, available, headroom);

      if (actual > 0) {
        from.removeWater(actual);
        to.addWater(actual);
        pipe.flowing = true;
      }
    }

    for (const vessel of this.vessels) {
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
    // Render pipes and siphons
    for (const pipe of this.pipes) {
      const from = this.vesselMap.get(pipe.fromId);
      const to = this.vesselMap.get(pipe.toId);
      if (!from || !to) {
        continue;
      }

      const x1 = from.x + from.w;
      const y1 = from.y + from.h * 0.72;
      const x2 = to.x;
      const y2 = to.y + to.h * 0.72;

      ctx.save();
      ctx.strokeStyle = pipe.isOpen ? '#E5A83B' : '#334155';
      ctx.lineWidth = 7;
      ctx.beginPath();
      if (pipe.type === 'siphon') {
        const midX = (x1 + x2) / 2;
        const archY = Math.min(from.y, to.y) - 28;
        ctx.moveTo(x1, y1);
        ctx.quadraticCurveTo(midX, archY, x2, y2);
      } else {
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
      }
      ctx.stroke();

      // Animated water flow & pressure indicator inside active pipes
      if (pipe.flowing) {
        ctx.strokeStyle = '#35D6E8';
        ctx.lineWidth = 3;
        ctx.setLineDash([10, 8]);
        ctx.lineDashOffset = -this.time * 48 * Math.max(0.5, pipe.pressure);
        ctx.stroke();
        ctx.setLineDash([]);

        // Pressure gauge pill at pipe midpoint
        const midX = (x1 + x2) / 2;
        const midY = pipe.type === 'siphon' ? Math.min(from.y, to.y) - 14 : (y1 + y2) / 2;
        const pct = Math.min(1, pipe.pressure / 1.5);
        ctx.fillStyle = '#07172B';
        ctx.fillRect(midX - 14, midY - 4, 28, 8);
        ctx.fillStyle = pct > 0.7 ? '#35D6E8' : '#E5A83B';
        ctx.fillRect(midX - 13, midY - 3, 26 * pct, 6);
        ctx.strokeStyle = '#E5A83B';
        ctx.lineWidth = 1;
        ctx.strokeRect(midX - 14, midY - 4, 28, 8);
      }
      ctx.restore();
    }

    // Render controllable valves
    for (const valve of this.valves) {
      ctx.save();
      ctx.translate(valve.x, valve.y);
      ctx.fillStyle = '#07172B';
      ctx.strokeStyle = valve.isOpen ? '#35D6E8' : '#F47769';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Brass valve spokes
      ctx.strokeStyle = '#E5A83B';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-8, 0);
      ctx.lineTo(8, 0);
      ctx.moveTo(0, -8);
      ctx.lineTo(0, 8);
      ctx.stroke();
      ctx.restore();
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
