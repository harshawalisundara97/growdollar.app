import {
  STAGE_NAMES,
  MAX_STAGE,
  MS_PER_HOUR,
  PLANT_CATALOG,
  computeGrowthStage,
  computeEnvironmentalImpact,
  computeFullGrowthImpact,
  computeHealth,
  careResultValue,
  needsCare,
  healthStatus,
  lifecycleProgress,
  stageProgress,
  msToNextStage,
  msToFullGrowth,
  formatDuration,
  formatRelative,
  getStageName,
  isFullyGrown,
  summarizeGarden,
} from '../utils/plantMath';

const T0 = 1_700_000_000_000;
const h = (n) => n * MS_PER_HOUR;

describe('growth (unchanged game rules: 2 h per stage, 11 stages)', () => {
  it('has 11 stage names from Seed to Masterpiece', () => {
    expect(STAGE_NAMES).toHaveLength(11);
    expect(STAGE_NAMES[0]).toBe('Seed');
    expect(STAGE_NAMES[10]).toBe('Masterpiece');
  });

  it.each([
    [0, 0],
    [1.99, 0],
    [2, 1],
    [5, 2],
    [19.99, 9],
    [20, 10],
    [500, 10],
  ])('after %p hours the stage is %p', (hours, stage) => {
    expect(computeGrowthStage(T0, T0 + h(hours))).toBe(stage);
  });

  it('computes progress and countdowns', () => {
    expect(lifecycleProgress(T0, T0 + h(10))).toBeCloseTo(0.5);
    expect(lifecycleProgress(T0, T0 + h(40))).toBe(1);
    expect(stageProgress(T0, 2, T0 + h(5))).toBeCloseTo(0.5);
    expect(msToNextStage(T0, 2, T0 + h(5))).toBe(h(1));
    expect(msToFullGrowth(T0, T0 + h(5))).toBe(h(15));
    expect(msToFullGrowth(T0, T0 + h(25))).toBe(0);
  });

  it('clamps stage names and detects full growth', () => {
    expect(getStageName(-3)).toBe('Seed');
    expect(getStageName(99)).toBe('Masterpiece');
    expect(isFullyGrown({ growthStage: MAX_STAGE })).toBe(true);
    expect(isFullyGrown({ growthStage: 9 })).toBe(false);
  });
});

describe('environmental impact (unchanged formula)', () => {
  it('uses the per-type carbon figures', () => {
    const rates = Object.fromEntries(PLANT_CATALOG.map((p) => [p.name, p.carbonPerStage]));
    expect(rates).toEqual({ Sunflower: 0.1, Rose: 0.15, Tree: 2.5, Cactus: 0.2, Tulip: 0.1, 'Cherry Blossom': 1.0 });
  });

  it('carbon = base × stage / 10, oxygen = carbon × 0.73, trees = carbon / 22', () => {
    expect(computeEnvironmentalImpact('Tree', 4)).toEqual({ carbonOffset: 1, oxygenProduced: 0.73, treesEquivalent: 0.0455 });
    expect(computeFullGrowthImpact('Tree').carbonOffset).toBe(2.5);
    expect(computeEnvironmentalImpact('Unknown', 10).carbonOffset).toBe(0.1);
    expect(computeEnvironmentalImpact('Rose', 0).carbonOffset).toBe(0);
  });
});

describe('health and care', () => {
  const plant = {
    purchasedAt: T0,
    healthMetrics: { water: 100, sunlight: 100, care: 100, lastWatered: T0, lastSunlight: T0, lastCared: T0 },
  };

  it('decays water 2/h, sunlight 1.5/h, care 1/h', () => {
    const health = computeHealth(plant, T0 + h(10));
    expect(health.water).toBe(80);
    expect(health.sunlight).toBe(85);
    expect(health.care).toBe(90);
    expect(health.overall).toBeCloseTo(85);
  });

  it('never drops below 0 and defaults missing metrics to 100 from purchase', () => {
    expect(computeHealth(plant, T0 + h(1000)).water).toBe(0);
    expect(computeHealth({ purchasedAt: T0 }, T0).water).toBe(100);
  });

  it('a care action adds 30, capped at 100', () => {
    expect(careResultValue(40)).toBe(70);
    expect(careResultValue(85)).toBe(100);
    expect(careResultValue(undefined)).toBe(30);
  });

  it('flags care when any metric is under 50', () => {
    expect(needsCare(plant, T0 + h(10))).toBe(false);
    expect(needsCare(plant, T0 + h(30))).toBe(true); // water 40
    expect(healthStatus(90)).toBe('thriving');
    expect(healthStatus(60)).toBe('okay');
    expect(healthStatus(20)).toBe('thirsty');
  });
});

describe('formatting', () => {
  it('formats durations', () => {
    expect(formatDuration(0)).toBe('now');
    expect(formatDuration(h(1.5))).toBe('1h 30m');
    expect(formatDuration(h(2))).toBe('2h');
    expect(formatDuration(60_000 * 5)).toBe('5m');
  });

  it('formats relative times', () => {
    expect(formatRelative(null)).toBe('Never');
    expect(formatRelative(T0, T0 + 1000)).toBe('Just now');
    expect(formatRelative(T0, T0 + h(5))).toBe('5h ago');
    expect(formatRelative(T0, T0 + h(50))).toBe('2d ago');
  });
});

describe('summarizeGarden', () => {
  it('totals stored impact and counts states without inventing data', () => {
    const now = T0 + h(30);
    const plants = [
      { growthStage: 10, purchasedAt: T0, environmentalImpact: { carbonOffset: 2.5, oxygenProduced: 1.83, treesEquivalent: 0.1136 }, healthMetrics: { water: 100, sunlight: 100, care: 100, lastWatered: now, lastSunlight: now, lastCared: now } },
      { growthStage: 3, purchasedAt: T0, environmentalImpact: { carbonOffset: 0.03 }, healthMetrics: { water: 100, lastWatered: T0 } },
    ];
    const s = summarizeGarden(plants, now);
    expect(s.total).toBe(2);
    expect(s.grown).toBe(1);
    expect(s.growing).toBe(1);
    expect(s.needsCare).toBe(1);
    expect(s.carbonOffset).toBeCloseTo(2.53);
    expect(summarizeGarden([], now)).toMatchObject({ total: 0, carbonOffset: 0 });
  });
});
