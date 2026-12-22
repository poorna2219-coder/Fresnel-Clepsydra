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
    vessels: [
      {
        id: 'v1-primary',
        x: 180,
        y: 470,
        w: 64,
        h: 140,
        maxCapacity: 100,
        minLevel: 0,
        currentLevel: 85,
        targetLevel: 60,
        inflowRate: 0,
        outflowRate: 1.5,
        connectedPipes: [],
      },
    ],
  },
};
