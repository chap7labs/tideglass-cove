// Tension-driven fish fight state machine: SURGE, TIRED, BREACH, LANDED, SNAPPED.

export class FishFight {
  constructor() {
    this.active = false; this.state = 'TIRED'; // 'SURGE' | 'TIRED' | 'BREACH' | 'LANDED' | 'SNAPPED'
    this.species = null; this.candidate = null; this.rodData = null; this.lureData = null;
    this.tension = 0.25; this.distanceM = 18; this.maxDistanceM = 24; this.depthM = 4;
    this.fishStamina = 50; this.maxStamina = 50; this.rodBend = 0.25; this.rodLean = 0; // -1..+1
    this.breachSide = 1; this.breachCountered = false; this.breaching = false; this.phaseTimer = 2.0; this.elapsed = 0; this.events = [];
  }

  start({ candidate, species, distanceM, depthM, rodData, lureData, rng }) {
    this.active = true; this.candidate = candidate; this.species = species; this.rodData = rodData; this.lureData = lureData;
    this.distanceM = Math.max(8, distanceM || 18); this.maxDistanceM = this.distanceM; this.depthM = Math.max(1.0, depthM || 4);
    this.maxStamina = species.stamina ?? 45; this.fishStamina = this.maxStamina;
    this.tension = 0.34; this.rodBend = 0.35; this.rodLean = 0;
    this.breachSide = (rng && rng() < 0.5) ? -1 : 1; this.breachCountered = false; this.breaching = false;
    this.state = 'SURGE'; this.phaseTimer = 1.4 + (species.surgePower ?? 0.5) * 1.1; this.elapsed = 0;
    this.events = [{ type: 'fight_start', speciesId: species.id }];
  }

  consumeEvents() { const out = this.events; this.events = []; return out; }

  update(dt, input, rng) {
    if (!this.active) return this.state;
    this.elapsed += dt;
    this.phaseTimer -= dt;

    const reeling = Boolean(input?.reel);
    const lean = Number(input?.lean ?? 0); // -1 left, 0 neutral, +1 right
    const spaceTap = Boolean(input?.counterTap);
    this.rodLean = lean;

    const tensionCap = this.rodData?.tensionLimit ?? 0.85;
    const rodFlex = this.rodData?.rodFlex ?? 0.72;
    const surgePower = this.species?.surgePower ?? 0.6;

    if (this.state === 'SURGE') {
      // During SURGE, reeling spikes tension sharply; easing drag lets tension drop safely.
      const pullForce = (0.36 + surgePower * 0.42) / Math.max(0.65, tensionCap);
      const reelPenalty = reeling ? (0.72 / Math.max(0.7, rodFlex)) : -0.32;
      this.tension += (pullForce * 0.42 + reelPenalty) * dt;
      this.distanceM = Math.min(this.maxDistanceM + 6, this.distanceM + (reeling ? 0.4 : 1.55 * surgePower) * dt);
      this.fishStamina = Math.max(0, this.fishStamina - (reeling ? 4.5 : 8.5) * dt);
    } else if (this.state === 'TIRED') {
      // During TIRED, reeling pulls the fish closer while building moderate tension.
      if (reeling) {
        const pullSpeed = (4.2 + (this.rodData?.castPower ?? 0.8) * 2.4) / (0.8 + surgePower * 0.45);
        this.distanceM = Math.max(0, this.distanceM - pullSpeed * dt);
        this.depthM = Math.max(0.2, this.depthM - dt * 1.8);
        this.tension += (0.28 / Math.max(0.7, tensionCap)) * dt;
        this.fishStamina = Math.max(0, this.fishStamina - 6.0 * dt);
      } else {
        this.tension -= 0.45 * dt;
      }
    } else if (this.state === 'BREACH') {
      // Fish leaps at surface; lean rod opposite breach or tap Space to counter.
      const counteredByLean = lean !== 0 && lean !== this.breachSide;
      if (counteredByLean || spaceTap) {
        this.breachCountered = true;
      }
      if (this.breachCountered) {
        this.tension -= 0.34 * dt;
        this.distanceM = Math.max(0, this.distanceM - 2.6 * dt);
        this.fishStamina = Math.max(0, this.fishStamina - 14.0 * dt);
      } else {
        this.tension += (0.48 + surgePower * 0.26) * dt;
      }
    }

    this.tension = Math.max(0.05, this.tension);
    this.rodBend = Math.min(1.0, Math.max(0.15, this.tension * 1.05));

    if (this.tension >= 1.0) {
      this.state = 'SNAPPED'; this.active = false; this.events.push({ type: 'line_snapped', species: this.species }); return this.state;
    }
    if (this.distanceM <= 1.2) {
      this.state = 'LANDED'; this.active = false; this.events.push({ type: 'fish_landed', species: this.species, candidate: this.candidate }); return this.state;
    }
    if (this.phaseTimer <= 0) this.transitionNextPhase(rng);
    return this.state;
  }

  transitionNextPhase(rng) {
    const r = rng ? rng() : Math.random(), breachChance = this.species?.breachRate ?? 0.2;
    const staminaFactor = this.fishStamina / Math.max(1, this.maxStamina);
    const enterBreach = () => {
      this.state = 'BREACH'; this.breachSide = (rng ? rng() : Math.random()) < 0.5 ? -1 : 1;
      this.breachCountered = false; this.depthM = 0.2; this.phaseTimer = 1.25;
      this.events.push({ type: 'breach_leap', side: this.breachSide });
    };

    if (this.state === 'SURGE') {
      if (r < breachChance * 0.95) enterBreach();
      else { this.state = 'TIRED'; this.phaseTimer = 1.9 + (1 - staminaFactor) * 1.1; this.events.push({ type: 'phase_tired' }); }
    } else if (this.state === 'BREACH') {
      this.state = 'TIRED'; this.phaseTimer = 2.0 + (1 - staminaFactor) * 0.9; this.events.push({ type: 'phase_tired' });
    } else if (r < 0.22 && staminaFactor > 0.25) {
      enterBreach();
    } else {
      this.state = 'SURGE'; this.phaseTimer = 1.1 + staminaFactor * 1.1; this.events.push({ type: 'phase_surge' });
    }
  }
}
