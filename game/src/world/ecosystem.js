// Seeded PRNG and underwater school ecosystem driven by spot, tide, depth strata, and lure attraction.

import { getSpeciesForContext, SPECIES } from '../data/species.js';
import { getSpotById, STRATA_BANDS } from '../data/spots.js';
import { getTideById } from './tideClock.js';

export function createRng(seed = 0x54494445) {
  let state = (seed >>> 0) || 1;
  return function next() {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };
}

export class Ecosystem {
  constructor(seed = 20261213) {
    this.rng = createRng(seed);
    this.fishes = [];
    this.spotId = 'timber_pier';
    this.tideId = 'amber_dusk';
    this.time = 0;
  }

  populate(spotId, tideId, count = 16) {
    this.spotId = spotId;
    this.tideId = tideId;
    const spot = getSpotById(spotId);
    const tide = getTideById(tideId);
    const candidates = getSpeciesForContext({ spotId, tideId });
    const fallbackPool = candidates.length > 0 ? candidates : getSpeciesForContext({ spotId });
    const pool = fallbackPool.length > 0 ? fallbackPool : SPECIES.slice(0, 12);

    this.fishes = [];
    for (let i = 0; i < count; i++) {
      const species = pool[Math.floor(this.rng() * pool.length)];
      const band = spot.strataBands[species.strata] ?? STRATA_BANDS[species.strata] ?? [0.8, spot.maxDepth];
      const minD = Array.isArray(band) ? band[0] : band.minM;
      const maxD = Math.min(spot.maxDepth, Array.isArray(band) ? band[1] : band.maxM);
      const depthM = minD + this.rng() * Math.max(0.8, maxD - minD);
      const dir = this.rng() < 0.5 ? -1 : 1;
      const baseSpeed = (0.35 + this.rng() * 0.65) * (species.strata === 'surface' ? 1.25 : 0.95);
      const weightRatio = 0.25 + this.rng() * 0.72;

      this.fishes.push({
        uid: `fish_${i}_${species.id}`,
        species,
        x: 0.12 + this.rng() * 0.78, // normalized horizontal water coordinate [0..1]
        depthM,
        baseDepthM: depthM,
        dir,
        speed: baseSpeed * (0.9 + tide.currentSpeed * 0.15),
        phase: this.rng() * Math.PI * 2,
        ampM: 0.25 + this.rng() * 0.55,
        sizeScale: 0.75 + weightRatio * 0.55,
        weightRatio,
        interest: 0, // 0..1 attraction toward active lure
        state: 'cruising', // 'cruising' | 'approaching' | 'nibbling' | 'spooked'
      });
    }
    return this.fishes;
  }

  update(dt, lureState, lureData, rodData) {
    this.time += dt;
    const spot = getSpotById(this.spotId);
    const tide = getTideById(this.tideId);
    const lureActive = lureState && (lureState.phase === 'sinking' || lureState.phase === 'waiting' || lureState.phase === 'bite');
    const nightBoost = tide.isNight ? (lureData?.nightBonus ?? 0) : 0;
    const visibilityPenalty = Math.max(0.4, 1 - (rodData?.lineVisibility ?? 0.3) * 0.45);
    const lurePower = ((lureData?.attraction ?? 1) + nightBoost) * visibilityPenalty * tide.biteMultiplier;

    let closestCandidate = null;
    let bestScore = 0;

    for (const f of this.fishes) {
      const wave = Math.sin(this.time * 1.4 + f.phase) * f.ampM;
      const targetDepth = Math.max(0.4, Math.min(spot.maxDepth - 0.3, f.baseDepthM + wave));

      if (lureActive) {
        const dx = lureState.xNorm - f.x;
        const dd = (lureState.depthM - f.depthM) / Math.max(4, spot.maxDepth);
        const dist = Math.hypot(dx, dd * 1.4);
        const strataBonus = f.species.strata === lureData?.targetStrata || f.species.visual?.altStrata?.includes(lureData?.targetStrata) ? 1.35 : 0.75;

        if (dist < 0.38 && f.state !== 'spooked') {
          const gain = (0.42 - dist) * dt * 0.85 * lurePower * strataBonus;
          f.interest = Math.min(1, f.interest + gain);
          f.state = f.interest > 0.65 ? 'nibbling' : 'approaching';
          f.dir = dx >= 0 ? 1 : -1;
          f.x += Math.sign(dx) * Math.min(Math.abs(dx), dt * 0.14);
          f.depthM += (lureState.depthM - f.depthM) * Math.min(1, dt * 1.6);

          const score = f.interest * (f.species.rarity === 'trophy' ? 1.2 : 1.0);
          if (score > bestScore) {
            bestScore = score;
            closestCandidate = f;
          }
          continue;
        }
      }

      f.interest = Math.max(0, f.interest - dt * 0.35);
      if (f.interest <= 0.05) f.state = 'cruising';
      f.x += f.dir * f.speed * dt * 0.045;
      f.depthM += (targetDepth - f.depthM) * Math.min(1, dt * 2.2);

      if (f.x < 0.08) {
        f.x = 0.08;
        f.dir = 1;
      } else if (f.x > 0.94) {
        f.x = 0.94;
        f.dir = -1;
      }
    }

    return closestCandidate;
  }

  pickCatchCandidate(lureDepthM, spotId, tideId, lureData) {
    const spot = getSpotById(spotId);
    let best = null;
    let bestScore = -1;
    for (const f of this.fishes) {
      const depthDiff = Math.abs(f.depthM - lureDepthM);
      const strataMatch = f.species.strata === lureData?.targetStrata ? 1.25 : 1.0;
      const score = (1 / (1 + depthDiff * 0.45)) * (0.4 + f.interest) * strataMatch;
      if (score > bestScore) {
        bestScore = score;
        best = f;
      }
    }
    if (best) return best;

    const pool = getSpeciesForContext({ spotId, tideId });
    const species = pool[Math.floor(this.rng() * pool.length)] ?? SPECIES[0];
    return {
      uid: `spawn_${Date.now()}`,
      species,
      x: 0.5,
      depthM: Math.min(spot.maxDepth, lureDepthM),
      weightRatio: 0.3 + this.rng() * 0.65,
    };
  }
}
