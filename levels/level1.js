export const level1 = {
  id: 1,
  name: 'First Refraction',
  spawn: { x: 100, y: 540 },
  platforms: [
    { x: 0, y: 620, w: 1280, h: 100 },
  ],
  prisms: [
    { x: 460, y: 520, size: 40, angle: 0 },
  ],
  gates: [
    { x: 1120, y: 524, w: 24, h: 96, isOpen: false },
  ],
  water: {
    maxLevel: 100,
    initialLevel: 100,
    drainRate: 1.5,
  },
};
