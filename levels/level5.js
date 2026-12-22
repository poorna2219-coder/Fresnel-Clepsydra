export const level5 = {
  id: 5,
  name: 'The Clepsydra Core',
  spawn: { x: 100, y: 540 },
  platforms: [
    { x: 0, y: 620, w: 1280, h: 100 },
    { x: 300, y: 480, w: 160, h: 24 },
    { x: 560, y: 380, w: 160, h: 24 },
    { x: 820, y: 480, w: 160, h: 24 },
  ],
  prisms: [
    { x: 380, y: 420, size: 40, angle: 0.25 },
    { x: 640, y: 320, size: 40, angle: 0 },
    { x: 900, y: 420, size: 40, angle: -0.25 },
  ],
  gates: [
    { x: 1140, y: 524, w: 24, h: 96, isOpen: false },
  ],
  water: {
    maxLevel: 100,
    initialLevel: 100,
    drainRate: 3.5,
  },
};
