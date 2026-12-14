// Evaluates landed catches: weight, length, grade (STANDARD/PRIME/TROPHY), value, and order progress.

import { matchesOrder } from '../data/orders.js';
import { getTideById } from '../world/tideClock.js';

export function evaluateCatch({ species, weightRatio, spotId, tideId, strata, rodData, lureData, dayState, rng }) {
  const ratio = Math.min(1, Math.max(0.05, weightRatio ?? (0.25 + (rng ? rng() : Math.random()) * 0.72)));
  const gearQuality = Math.min(0.18, ((rodData?.castPower ?? 0.72) - 0.72) * 0.1 + (lureData?.attraction ?? 1.0 - 1.0) * 0.08);
  const adjustedRatio = Math.min(1, ratio + gearQuality * 0.45);

  const weightKg = Number((species.minKg + (species.maxKg - species.minKg) * adjustedRatio).toFixed(2));
  const lengthCm = Math.round(species.minCm + (species.maxCm - species.minCm) * adjustedRatio);

  let grade = 'STANDARD';
  if (adjustedRatio >= 0.84 || species.rarity === 'trophy' && adjustedRatio >= 0.68) {
    grade = 'TROPHY';
  } else if (adjustedRatio >= 0.56) {
    grade = 'PRIME';
  }

  const gradeMult = grade === 'TROPHY' ? 1.55 : grade === 'PRIME' ? 1.25 : 1.0;
  const tide = getTideById(tideId);
  const tideMult = tide.id === 'amber_dusk' || tide.id === 'lantern_night' ? 1.12 : 1.0;
  const value = Math.max(5, Math.round(species.baseValue * (0.75 + adjustedRatio * 0.65) * gradeMult * tideMult));

  const record = {
    uid: `catch_${Date.now()}_${Math.floor((rng ? rng() : Math.random()) * 10000)}`,
    speciesId: species.id,
    name: species.name,
    weightKg,
    lengthCm,
    grade,
    value,
    spotId,
    tideId,
    strata: strata ?? species.strata,
    rarity: species.rarity,
    visual: species.visual,
    isNewSpecies: dayState ? !dayState.discoveredIds.has(species.id) : false,
    completedOrders: [],
  };

  if (dayState) {
    dayState.recordCatch(record, matchesOrder);
  }

  return record;
}
