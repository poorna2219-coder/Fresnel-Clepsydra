export const level2 = {
  id: 2,
  name: 'Twin Mirrors',
  spawn: { x: 80, y: 540 },
  platforms: [
    { x: 0, y: 620, w: 1280, h: 100 },
    { x: 420, y: 480, w: 220, h: 24 },
  ],
  prisms: [
    { x: 520, y: 420, size: 40, angle: 0.4 },
    { x: 820, y: 520, size: 40, angle: -0.4 },
  ],
  gates: [
    { x: 1140, y: 524, w: 24, h: 96, isOpen: false },
  ],
  water: {
    maxLevel: 100,
    initialLevel: 100,
    drainRate: 2.0,
  },
};
