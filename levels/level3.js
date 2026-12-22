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
    vessels: [
      {
        id: 'v3-reservoir',
        x: 340,
        y: 470,
        w: 68,
        h: 140,
        maxCapacity: 120,
        minLevel: 0,
        currentLevel: 95,
        targetLevel: 70,
        inflowRate: 0,
        outflowRate: 2.2,
        connectedPipes: [],
      },
    ],
  },
};
