export class GateSystem {
  constructor() {
    this.gates = [];
  }

  reset(gates = []) {
    this.gates = gates.map((g) => ({
      x: g.x,
      y: g.y,
      w: g.w ?? 24,
      h: g.h ?? 96,
      isOpen: Boolean(g.isOpen),
    }));
  }

  update(_dt, _prismSystem, _waterSystem) {
    // Gate activation logic will be implemented in later phases.
  }

  render(ctx) {
    for (const gate of this.gates) {
      ctx.fillStyle = gate.isOpen ? 'rgba(34, 197, 94, 0.25)' : 'rgba(244, 63, 94, 0.35)';
      ctx.strokeStyle = gate.isOpen ? '#22c55e' : '#f43f5e';
      ctx.lineWidth = 2;
      ctx.fillRect(gate.x, gate.y, gate.w, gate.h);
      ctx.strokeRect(gate.x, gate.y, gate.w, gate.h);
    }
  }
}
