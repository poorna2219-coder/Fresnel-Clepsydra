export const level4 = {
  id: 4,
  name: 'Caustic Spire',
  spawn: { x: 100, y: 540 },
  platforms: [
    { x: 0, y: 620, w: 1280, h: 100 },
    { x: 340, y: 460, w: 180, h: 24 },
    { x: 700, y: 360, w: 180, h: 24 },
  ],
  prisms: [
    { x: 420, y: 400, size: 40, angle: -0.3 },
    { x: 780, y: 300, size: 40, angle: 0.5 },
  ],
  gates: [
    { x: 1140, y: 524, w: 24, h: 96, isOpen: false },
  ],
  water: {
    vessels: [
      {
        id: 'v4-spire',
        x: 180,
        y: 470,
        w: 64,
        h: 140,
        maxCapacity: 100,
        minLevel: 0,
        currentLevel: 80,
        targetLevel: 60,
        inflowRate: 0,
        outflowRate: 2.5,
        connectedPipes: [{ targetId: 'v4-lower', rate: 2.0 }],
      },
      {
        id: 'v4-lower',
        x: 560,
        y: 490,
        w: 64,
        h: 120,
        maxCapacity: 100,
        minLevel: 0,
        currentLevel: 30,
        targetLevel: 55,
        inflowRate: 0,
        outflowRate: 0.5,
        connectedPipes: [],
      },
    ],
  },
};
