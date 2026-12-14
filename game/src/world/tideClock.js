// Tide and time-of-day cycle with palette tokens, celestial angle, and drift physics.

export const TIDE_ORDER = ['dawn_ebb', 'high_noon', 'amber_dusk', 'lantern_night'];

export const TIDES = {
  dawn_ebb: {
    id: 'dawn_ebb', name: 'Dawn Ebb', shortLabel: 'DAWN', sunElevation: 0.22, isNight: false, currentSpeed: 0.9, currentDir: -1, biteMultiplier: 1.15,
    palette: { skyTop: '#314c6b', skyBottom: '#d99a7c', horizonGlow: '#f2c18d', waterTop: '#2b5f73', waterDeep: '#0d2230', fogColor: '#8aa2ad', sunColor: '#ffd399' },
  },
  high_noon: {
    id: 'high_noon', name: 'High Noon', shortLabel: 'NOON', sunElevation: 0.85, isNight: false, currentSpeed: 0.65, currentDir: 1, biteMultiplier: 1.0,
    palette: { skyTop: '#2c6ea3', skyBottom: '#9fd0e6', horizonGlow: '#dcf0f7', waterTop: '#20728f', waterDeep: '#0b2d42', fogColor: '#9bc4d9', sunColor: '#fff5cc' },
  },
  amber_dusk: {
    id: 'amber_dusk', name: 'Amber Dusk', shortLabel: 'DUSK', sunElevation: 0.14, isNight: false, currentSpeed: 1.2, currentDir: 1, biteMultiplier: 1.25,
    palette: { skyTop: '#24294a', skyBottom: '#d46a4e', horizonGlow: '#f5a962', waterTop: '#26455c', waterDeep: '#0a1726', fogColor: '#6f5f73', sunColor: '#ff9452' },
  },
  lantern_night: {
    id: 'lantern_night', name: 'Lantern Night', shortLabel: 'NIGHT', sunElevation: -0.35, isNight: true, currentSpeed: 1.05, currentDir: -1, biteMultiplier: 1.2,
    palette: { skyTop: '#08101f', skyBottom: '#162944', horizonGlow: '#294866', waterTop: '#0f283d', waterDeep: '#040c14', fogColor: '#132438', sunColor: '#dce8ff' },
  },
};

export function getTideById(tideId) {
  return TIDES[tideId] ?? TIDES.amber_dusk;
}

export class TideClock {
  constructor(initialTide = 'amber_dusk', autoAdvanceSeconds = 180) {
    this.tideIndex = Math.max(0, TIDE_ORDER.indexOf(initialTide));
    this.elapsedInTide = 0;
    this.autoAdvanceSeconds = autoAdvanceSeconds;
  }

  get currentId() {
    return TIDE_ORDER[this.tideIndex];
  }

  get current() {
    return TIDES[this.currentId];
  }

  setTide(tideId) {
    const idx = TIDE_ORDER.indexOf(tideId);
    if (idx !== -1) {
      this.tideIndex = idx;
      this.elapsedInTide = 0;
    }
    return this.current;
  }

  cycleNext() {
    this.tideIndex = (this.tideIndex + 1) % TIDE_ORDER.length;
    this.elapsedInTide = 0;
    return this.current;
  }

  update(dt) {
    if (this.autoAdvanceSeconds <= 0) return false;
    this.elapsedInTide += dt;
    if (this.elapsedInTide >= this.autoAdvanceSeconds) {
      this.cycleNext();
      return true;
    }
    return false;
  }
}
