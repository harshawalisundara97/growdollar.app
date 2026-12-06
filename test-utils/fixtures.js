export const HOUR = 60 * 60 * 1000;

export const makePlant = (overrides = {}) => {
  const now = Date.now();
  return {
    id: 'p1',
    type: 'Sunflower',
    color: '#FFD700',
    name: 'Sunflower #1',
    purchasedAt: now - 5 * HOUR,
    growthStage: 2,
    growthHistory: [{ stage: 0, timestamp: now - 5 * HOUR }],
    healthMetrics: { water: 60, sunlight: 100, care: 100, lastWatered: now, lastSunlight: now, lastCared: now },
    environmentalImpact: { carbonOffset: 0.02, oxygenProduced: 0.01, treesEquivalent: 0.0009 },
    location: null,
    photos: [],
    aiInsights: [],
    ...overrides,
  };
};
