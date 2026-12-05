// Single source of truth for GrowDollar's plant rules.
// These values mirror the behaviour that shipped before the redesign;
// changing them changes game mechanics, so keep them in sync with docs.

export const HOURS_PER_STAGE = 2;
export const MAX_STAGE = 10;
export const MS_PER_HOUR = 1000 * 60 * 60;

export const STAGE_NAMES = [
  'Seed',
  'Sprout',
  'Young Plant',
  'Growing',
  'Budding',
  'Flowering',
  'Maturing',
  'Full Bloom',
  'Mature',
  'Fully Grown',
  'Masterpiece',
];

// Catalogue of purchasable plants. `color` is stored on the plant row and
// tints the bloom; `carbonPerStage` feeds computeEnvironmentalImpact.
export const PLANT_CATALOG = [
  {
    id: 1,
    name: 'Sunflower',
    color: '#FFD700',
    carbonPerStage: 0.1,
    tagline: 'Bright, bold and always facing the light.',
  },
  {
    id: 2,
    name: 'Rose',
    color: '#FF1493',
    carbonPerStage: 0.15,
    tagline: 'A classic bloom with layered petals.',
  },
  {
    id: 3,
    name: 'Tree',
    color: '#228B22',
    carbonPerStage: 2.5,
    tagline: 'Slow and steady, with the largest estimated footprint.',
  },
  {
    id: 4,
    name: 'Cactus',
    color: '#90EE90',
    carbonPerStage: 0.2,
    tagline: 'Resilient, sculptural and quietly flowering.',
  },
  {
    id: 5,
    name: 'Tulip',
    color: '#FF69B4',
    carbonPerStage: 0.1,
    tagline: 'Elegant cups of colour on slender stems.',
  },
  {
    id: 6,
    name: 'Cherry Blossom',
    color: '#FFB6C1',
    carbonPerStage: 1.0,
    tagline: 'A branching tree covered in soft pink blossom.',
  },
];

export const CARBON_PER_STAGE = PLANT_CATALOG.reduce((acc, p) => {
  acc[p.name] = p.carbonPerStage;
  return acc;
}, {});

export const DEFAULT_CARBON_PER_STAGE = 0.1;
export const OXYGEN_FACTOR = 0.73;
export const KG_CO2_PER_TREE = 22;

export const HEALTH_DECAY_PER_HOUR = { water: 2, sunlight: 1.5, care: 1 };
export const HEALTH_TIMESTAMP_KEYS = { water: 'lastWatered', sunlight: 'lastSunlight', care: 'lastCared' };
export const CARE_BOOST = 30;
export const NEEDS_CARE_THRESHOLD = 50;

export const getCatalogEntry = (type) => PLANT_CATALOG.find((p) => p.name === type) || null;

export const clampStage = (stage) => Math.max(0, Math.min(Number.isFinite(stage) ? stage : 0, MAX_STAGE));

export const getStageName = (stage) => STAGE_NAMES[clampStage(Math.floor(stage || 0))];

export const computeGrowthStage = (purchasedAt, now = Date.now()) => {
  const elapsed = now - (purchasedAt || now);
  const hoursElapsed = Math.max(0, elapsed) / MS_PER_HOUR;
  return Math.min(Math.floor(hoursElapsed / HOURS_PER_STAGE), MAX_STAGE);
};

export const computeEnvironmentalImpact = (type, growthStage) => {
  const baseCarbon = CARBON_PER_STAGE[type] || DEFAULT_CARBON_PER_STAGE;
  const carbonOffset = (baseCarbon * growthStage) / 10;
  return {
    carbonOffset: parseFloat(carbonOffset.toFixed(2)),
    oxygenProduced: parseFloat((carbonOffset * OXYGEN_FACTOR).toFixed(2)),
    treesEquivalent: parseFloat((carbonOffset / KG_CO2_PER_TREE).toFixed(4)),
  };
};

// Estimated impact once the plant reaches the final stage.
export const computeFullGrowthImpact = (type) => computeEnvironmentalImpact(type, MAX_STAGE);

export const hoursSince = (timestamp, now = Date.now()) => (now - timestamp) / MS_PER_HOUR;

// Progress within the whole life cycle, 0..1 (continuous, not stepped).
export const lifecycleProgress = (purchasedAt, now = Date.now()) => {
  const total = HOURS_PER_STAGE * MAX_STAGE;
  return Math.max(0, Math.min(hoursSince(purchasedAt, now) / total, 1));
};

// Progress towards the next stage, 0..1. Returns 1 when fully grown.
export const stageProgress = (purchasedAt, growthStage, now = Date.now()) => {
  if (growthStage >= MAX_STAGE) return 1;
  const intoStage = hoursSince(purchasedAt, now) - growthStage * HOURS_PER_STAGE;
  return Math.max(0, Math.min(intoStage / HOURS_PER_STAGE, 1));
};

// Milliseconds until the next stage; 0 when fully grown or overdue.
export const msToNextStage = (purchasedAt, growthStage, now = Date.now()) => {
  if (growthStage >= MAX_STAGE) return 0;
  const target = purchasedAt + (growthStage + 1) * HOURS_PER_STAGE * MS_PER_HOUR;
  return Math.max(0, target - now);
};

export const msToFullGrowth = (purchasedAt, now = Date.now()) =>
  Math.max(0, purchasedAt + MAX_STAGE * HOURS_PER_STAGE * MS_PER_HOUR - now);

export const formatDuration = (ms) => {
  if (ms <= 0) return 'now';
  const totalMinutes = Math.ceil(ms / 60000);
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
};

export const formatRelative = (timestamp, now = Date.now()) => {
  if (!timestamp) return 'Never';
  const hours = hoursSince(timestamp, now);
  if (hours < 1 / 60) return 'Just now';
  if (hours < 1) return `${Math.floor(hours * 60)}m ago`;
  if (hours < 24) return `${Math.floor(hours)}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
};

// Health decays linearly from the last stored value. This is a display-time
// calculation; stored values only change when the user performs a care action.
export const computeHealth = (plant, now = Date.now()) => {
  const stored = (plant && plant.healthMetrics) || {};
  const fallback = (plant && plant.purchasedAt) || now;
  const decayed = (metric) => {
    const base = stored[metric] ?? 100;
    const last = stored[HEALTH_TIMESTAMP_KEYS[metric]] || fallback;
    const hours = Math.max(0, now - last) / MS_PER_HOUR;
    return Math.max(0, Math.min(100, base - hours * HEALTH_DECAY_PER_HOUR[metric]));
  };
  const water = decayed('water');
  const sunlight = decayed('sunlight');
  const care = decayed('care');
  return {
    water,
    sunlight,
    care,
    overall: (water + sunlight + care) / 3,
    lastWatered: stored.lastWatered,
    lastSunlight: stored.lastSunlight,
    lastCared: stored.lastCared,
  };
};

export const healthStatus = (value) => {
  if (value >= 80) return 'thriving';
  if (value >= NEEDS_CARE_THRESHOLD) return 'okay';
  return 'thirsty';
};

export const HEALTH_STATUS_LABEL = {
  thriving: 'Thriving',
  okay: 'Doing okay',
  thirsty: 'Needs care',
};

export const needsCare = (plant, now = Date.now()) => {
  const h = computeHealth(plant, now);
  return Math.min(h.water, h.sunlight, h.care) < NEEDS_CARE_THRESHOLD;
};

// The value a care action writes (matches the pre-redesign behaviour).
export const careResultValue = (currentValue) => Math.min(100, (currentValue || 0) + CARE_BOOST);

export const isFullyGrown = (plant) => (plant?.growthStage ?? 0) >= MAX_STAGE;

export const summarizeGarden = (plants, now = Date.now()) => {
  const list = plants || [];
  const totals = list.reduce(
    (acc, p) => {
      const impact = p.environmentalImpact || {};
      acc.carbonOffset += impact.carbonOffset || 0;
      acc.oxygenProduced += impact.oxygenProduced || 0;
      acc.treesEquivalent += impact.treesEquivalent || 0;
      if (isFullyGrown(p)) acc.grown += 1;
      else acc.growing += 1;
      if (needsCare(p, now)) acc.needsCare += 1;
      return acc;
    },
    { carbonOffset: 0, oxygenProduced: 0, treesEquivalent: 0, grown: 0, growing: 0, needsCare: 0 }
  );
  return { total: list.length, ...totals };
};
