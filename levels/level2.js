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
    vessels: [
      {
        id: 'v2-source',
        x: 160,
        y: 470,
        w: 60,
        h: 140,
        maxCapacity: 100,
        minLevel: 0,
        currentLevel: 90,
        targetLevel: 40,
        inflowRate: 0,
        outflowRate: 1.0,
        connectedPipes: [{ targetId: 'v2-basin', rate: 3.5 }],
      },
      {
        id: 'v2-basin',
        x: 290,
        y: 490,
        w: 60,
        h: 120,
        maxCapacity: 100,
        minLevel: 0,
        currentLevel: 25,
        targetLevel: 65,
        inflowRate: 0,
        outflowRate: 0.5,
        connectedPipes: [],
      },
    ],
  },
};
