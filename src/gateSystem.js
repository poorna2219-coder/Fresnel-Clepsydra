export class GateSystem {
  constructor() {
    this.gates = [];
    this.exit = null;
    this.exitUnlocked = false;
    this.time = 0;
  }

  reset(gates = [], exit = null) {
    this.time = 0;
    this.exitUnlocked = false;
    this.exit = exit ?? { x: 1185, y: 524, w: 48, h: 96 };
    this.gates = gates.map((g, i) => ({
      id: g.id ?? `gate-${i + 1}`,
      x: g.x,
      y: g.y,
      w: g.w ?? 24,
      h: g.h ?? 96,
      vesselId: g.vesselId ?? null,
      requiredWaterLevel: g.requiredWaterLevel ?? null,
      receiverId: g.receiverId ?? null,
      dependsOnGateId: g.dependsOnGateId ?? null,
      condition: g.condition ?? 'all',
      isOpen: Boolean(g.isOpen),
      openProgress: g.isOpen ? 1 : 0,
    }));
  }

  update(dt, prismSystem, waterSystem, audio = null) {
    this.time += dt;
    const receivers = prismSystem?.receivers ?? [];

    for (const gate of this.gates) {
      const prevOpen = gate.isOpen;

      // 1. Water condition
      let waterOk = true;
      if (gate.vesselId && waterSystem) {
        const vessel = waterSystem.getVessel(gate.vesselId);
        const req = gate.requiredWaterLevel ?? vessel?.targetLevel ?? 0;
        waterOk = Boolean(vessel && vessel.currentLevel >= req);
      } else if (waterSystem && gate.condition !== 'light') {
        waterOk = waterSystem.areAllTargetsMet();
      }

      // 2. Light receiver condition
      let lightOk = true;
      if (gate.receiverId) {
        const rx = receivers.find((r) => r.id === gate.receiverId);
        lightOk = Boolean(rx && rx.activated);
      } else if (receivers.length > 0 && gate.condition !== 'water') {
        const linked = receivers.filter((r) => !r.targetGateId || r.targetGateId === gate.id);
        if (linked.length > 0) {
          lightOk = linked.every((r) => r.activated);
        }
      }

      // 3. Sequential gate dependency
      let seqOk = true;
      if (gate.dependsOnGateId) {
        const dep = this.gates.find((g) => g.id === gate.dependsOnGateId);
        seqOk = Boolean(dep && dep.isOpen);
      }

      gate.isOpen = waterOk && lightOk && seqOk;

      if (gate.isOpen && !prevOpen && audio) {
        audio.playMechanicalClick();
      }

      // Smooth opening/closing animation
      const targetProgress = gate.isOpen ? 1 : 0;
      const speed = 2.5;
      if (gate.openProgress < targetProgress) {
        gate.openProgress = Math.min(1, gate.openProgress + speed * dt);
      } else if (gate.openProgress > targetProgress) {
        gate.openProgress = Math.max(0, gate.openProgress - speed * dt);
      }
    }

    this.exitUnlocked =
      this.gates.every((g) => g.isOpen) &&
      (!waterSystem || waterSystem.areAllTargetsMet());
  }

  getClosedColliders() {
    return this.gates.filter((g) => g.openProgress < 0.85);
  }

  render(ctx) {
    // Render exit portal
    if (this.exit) {
      const e = this.exit;
      ctx.save();
      ctx.fillStyle = this.exitUnlocked
        ? 'rgba(53, 214, 232, 0.24)'
        : 'rgba(16, 46, 70, 0.65)';
      ctx.strokeStyle = this.exitUnlocked ? '#35D6E8' : '#E5A83B';
      ctx.lineWidth = 2.5;
      ctx.fillRect(e.x, e.y, e.w, e.h);
      ctx.strokeRect(e.x, e.y, e.w, e.h);

      if (this.exitUnlocked) {
        const pulse = 0.6 + 0.4 * Math.sin(this.time * 4);
        ctx.strokeStyle = `rgba(53, 214, 232, ${pulse.toFixed(2)})`;
        ctx.lineWidth = 2;
        ctx.strokeRect(e.x + 5, e.y + 5, e.w - 10, e.h - 10);
      }
      ctx.restore();
    }

    // Render gates with smooth vertical opening animation
    for (const gate of this.gates) {
      const energyColor = gate.isOpen ? '#35D6E8' : '#F47769';
      const energyFill = gate.isOpen ? 'rgba(53, 214, 232, 0.22)' : 'rgba(244, 119, 105, 0.28)';
      const visibleH = gate.h * (1 - gate.openProgress * 0.85);

      ctx.fillStyle = energyFill;
      ctx.fillRect(gate.x + 4, gate.y + 4, gate.w - 8, Math.max(4, visibleH - 8));

      ctx.strokeStyle = '#E5A83B';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(gate.x, gate.y, gate.w, visibleH);

      ctx.strokeStyle = energyColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(gate.x + gate.w / 2, gate.y + 6);
      ctx.lineTo(gate.x + gate.w / 2, gate.y + Math.max(8, visibleH - 6));
      ctx.stroke();

      // Top rotating brass gear
      const gearX = gate.x + gate.w / 2;
      const gearY = gate.y - 8;
      ctx.save();
      ctx.translate(gearX, gearY);
      ctx.rotate(this.time * (gate.isOpen ? 2.4 : 0.4));
      ctx.fillStyle = '#E5A83B';
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#07172B';
      ctx.beginPath();
      ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}
