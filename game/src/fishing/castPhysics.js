// Casting state machine, parabolic lure arc, depth strata tracking, current drift, and bite strike window.

import { classifyDepthStrata, getSpotById } from '../data/spots.js';
import { getTideById } from '../world/tideClock.js';

export function formatDepthBadge(depthM, strata) {
  const labels = { surface: 'SHALLOW', kelp: 'KELP', reef: 'REEF', trench: 'TRENCH' };
  return `${Math.round(depthM)}m ${labels[strata] ?? 'SHALLOW'}`;
}

export class CastPhysics {
  constructor() { this.reset(); }

  reset() {
    this.phase = 'idle'; // 'idle' | 'charging' | 'airborne' | 'sinking' | 'waiting' | 'bite'
    this.chargePower = 0; this.chargeDir = 1; this.airTime = 0; this.airDuration = 0.7;
    this.xNorm = 0.16; this.startXNorm = 0.16; this.targetXNorm = 0.5; this.lureYNorm = 0;
    this.depthM = 0; this.strata = 'surface'; this.depthBadge = '0m SHALLOW'; this.targetDepthM = 4;
    this.waitTimer = 0; this.biteThreshold = 2.6; this.biteWindow = 0; this.maxBiteWindow = 1.65;
    this.hookedCandidate = null; this.events = [];
  }

  consumeEvents() { const out = this.events; this.events = []; return out; }

  startCharge() {
    if (this.phase !== 'idle') return false;
    this.phase = 'charging'; this.chargePower = 0.08; this.chargeDir = 1;
    return true;
  }

  releaseCast(rodData, lureData, spotId) {
    if (this.phase !== 'charging') return false;
    const spot = getSpotById(spotId);
    const effectivePower = Math.min(1.0, (0.25 + this.chargePower * 0.75) * (0.65 + (rodData?.castPower ?? 0.8) * 0.25 + (lureData?.castBonus ?? 0)));
    this.startXNorm = 0.16;
    this.targetXNorm = Math.min(0.92, 0.28 + effectivePower * 0.62);
    this.airDuration = 0.55 + effectivePower * 0.42;
    this.airTime = 0;
    this.phase = 'airborne';
    this.targetDepthM = Math.min(spot.maxDepth - 0.4, Math.max(1.2, (lureData?.sinkRate ?? 1.0) * 6.2 + effectivePower * 3.5));
    this.events.push({ type: 'cast_released', power: effectivePower });
    return true;
  }

  reelNudge(dt, lureData, spotId) {
    if (this.phase !== 'sinking' && this.phase !== 'waiting') return;
    const spot = getSpotById(spotId);
    this.xNorm = Math.max(0.2, this.xNorm - dt * 0.06);
    this.depthM = Math.min(spot.maxDepth - 0.5, Math.max(0.5, this.depthM - dt * 1.4));
    this.strata = classifyDepthStrata(this.depthM);
    this.depthBadge = formatDepthBadge(this.depthM, this.strata);
    if (this.xNorm <= 0.21) { this.reset(); this.events.push({ type: 'retrieved' }); }
    void lureData;
  }

  attemptStrike() {
    if (this.phase === 'bite') {
      const caught = this.hookedCandidate;
      this.events.push({ type: 'hook_set', candidate: caught });
      return { hit: true, candidate: caught };
    }
    if (this.phase === 'waiting' || this.phase === 'sinking') {
      this.reset(); this.events.push({ type: 'early_pull' });
    }
    return { hit: false, candidate: null };
  }

  update(dt, { rodData, lureData, spotId, tideId, ecosystem, rng }) {
    const spot = getSpotById(spotId);
    const tide = getTideById(tideId);

    if (this.phase === 'charging') {
      this.chargePower += this.chargeDir * dt * 1.25;
      if (this.chargePower >= 1) {
        this.chargePower = 1;
        this.chargeDir = -1;
      } else if (this.chargePower <= 0.05) {
        this.chargePower = 0.05;
        this.chargeDir = 1;
      }
      return;
    }

    if (this.phase === 'airborne') {
      this.airTime += dt;
      const t = Math.min(1, this.airTime / this.airDuration);
      this.xNorm = this.startXNorm + (this.targetXNorm - this.startXNorm) * t;
      this.lureYNorm = -0.34 * Math.sin(Math.PI * t);
      if (t >= 1) {
        this.phase = 'sinking';
        this.lureYNorm = 0;
        this.depthM = 0.4;
        this.strata = classifyDepthStrata(this.depthM);
        this.depthBadge = formatDepthBadge(this.depthM, this.strata);
        this.waitTimer = 0;
        const speedFactor = 1 / Math.max(0.6, (lureData?.attraction ?? 1) * tide.biteMultiplier);
        this.biteThreshold = (1.8 + (rng ? rng() : Math.random()) * 2.2) * speedFactor;
        this.events.push({ type: 'splash', xNorm: this.xNorm });
      }
      return;
    }

    if (this.phase === 'sinking' || this.phase === 'waiting') {
      const sinkSpeed = lureData?.sinkRate ?? 1.0;
      const maxReach = Math.min(spot.maxDepth - 0.4, Math.max(2.0, sinkSpeed * 7.2));
      if (this.phase === 'sinking') {
        this.depthM = Math.min(maxReach, this.depthM + sinkSpeed * dt * 2.1);
        if (this.depthM >= maxReach - 0.05) {
          this.phase = 'waiting';
        }
      }
      const drift = tide.currentDir * tide.currentSpeed * spot.currentMultiplier * dt * 0.014;
      this.xNorm = Math.max(0.22, Math.min(0.94, this.xNorm + drift));
      this.strata = classifyDepthStrata(this.depthM);
      this.depthBadge = formatDepthBadge(this.depthM, this.strata);

      const interested = ecosystem?.fishes?.find((f) => f.interest > 0.72) ?? null;
      this.waitTimer += dt * (interested ? 1.85 : 1.0);
      if (this.waitTimer >= this.biteThreshold) {
        this.phase = 'bite';
        this.biteWindow = this.maxBiteWindow;
        this.hookedCandidate = interested ?? ecosystem?.pickCatchCandidate(this.depthM, spotId, tideId, lureData) ?? null;
        this.events.push({ type: 'bite_alert', xNorm: this.xNorm, depthM: this.depthM, candidate: this.hookedCandidate });
      }
      return;
    }

    if (this.phase === 'bite') {
      this.biteWindow -= dt;
      if (this.biteWindow <= 0) {
        this.phase = 'waiting';
        this.waitTimer = 0;
        this.biteThreshold = 2.2 + (rng ? rng() : Math.random()) * 1.8;
        this.hookedCandidate = null;
        this.events.push({ type: 'bite_missed' });
      }
    }
    void rodData;
  }
}
