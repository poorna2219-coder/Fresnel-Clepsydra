export class GateSystem {
  constructor() {
    this.gates = [];
    this.time = 0;
  }

  reset(gates = []) {
    this.gates = gates.map((g, i) => ({
      id: g.id ?? `gate-${i + 1}`,
      x: g.x,
      y: g.y,
      w: g.w ?? 24,
      h: g.h ?? 96,
      isOpen: Boolean(g.isOpen),
      requiresWater: Boolean(g.requiresWater),
    }));
  }

  update(dt, prismSystem, waterSystem) {
    this.time += dt;
    const receivers = prismSystem?.receivers ?? [];
    for (const gate of this.gates) {
      const linked = receivers.filter((r) => !r.targetGateId || r.targetGateId === gate.id);
      const lightOk = linked.length > 0 && linked.every((r) => r.activated);
      const waterOk = !gate.requiresWater || (waterSystem && waterSystem.areAllTargetsMet());
      gate.isOpen = lightOk && waterOk;
    }
  }

  render(ctx) {
    for (const gate of this.gates) {
      const energyColor = gate.isOpen ? '#35D6E8' : '#F47769';
      const energyFill = gate.isOpen ? 'rgba(53, 214, 232, 0.22)' : 'rgba(244, 119, 105, 0.28)';

      // Gate energy barrier
      ctx.fillStyle = energyFill;
      ctx.fillRect(gate.x + 4, gate.y + 4, gate.w - 8, gate.h - 8);

      // Brass mechanical frame
      ctx.strokeStyle = '#E5A83B';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(gate.x, gate.y, gate.w, gate.h);

      // Inner energy conduit line
      ctx.strokeStyle = energyColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(gate.x + gate.w / 2, gate.y + 8);
      ctx.lineTo(gate.x + gate.w / 2, gate.y + gate.h - 8);
      ctx.stroke();

      // Top rotating brass gear
      const gearX = gate.x + gate.w / 2;
      const gearY = gate.y - 8;
      ctx.save();
      ctx.translate(gearX, gearY);
      ctx.rotate(this.time * (gate.isOpen ? 2.2 : 0.4));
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
