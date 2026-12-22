export const level3 = {
  id: 3,
  name: 'Submerged Basin',
  spawn: { x: 90, y: 440 },
  platforms: [
    { x: 0, y: 620, w: 1280, h: 100 },
    { x: 60, y: 500, w: 200, h: 24 },
    { x: 600, y: 440, w: 260, h: 24 },
  ],
  prisms: [
    { x: 720, y: 380, size: 40, angle: 0.2 },
  ],
  gates: [
    { x: 1140, y: 524, w: 24, h: 96, isOpen: false },
  ],
  water: {
    maxLevel: 100,
    initialLevel: 100,
    drainRate: 2.5,
  },
};
