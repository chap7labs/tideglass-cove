// Tideglass Cove thin entrypoint: mounts canvas controller, handles ?shot=1..4 showcase presets, and starts the loop.

import { createGameController } from './world/gameState.js';

export function mountTideglassGame() {
  const api = createGameController({
    canvas: document.getElementById('tideglass-canvas'),
    stage: document.getElementById('stage'),
    ledgerEl: document.getElementById('ledger-overlay'),
  });
  if (!api) return null;

  window.tideglass = api;
  const shot = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('shot') : null;

  if (shot === '1') {
    api.seedDayProgress({
      spotId: 'lantern_shoal', tideId: 'amber_dusk', day: 4,
      catchesCount: 6, discoveredCount: 14, dayWorth: 248, bankroll: 248,
      rodId: 'shoal_seeker', lureId: 'amber_wakebait',
    });
    const fightCfg = { speciesId: 'dusk_amberjack', state: 'SURGE', breaching: true, tension: 0.82, stamina: 0.38, distanceM: 12.2, depthM: 3.2, rodLean: -0.35, weightRatio: 0.96, splash: true };
    api.setFightPhase(fightCfg);
    for (let i = 0; i < 6; i++) api.stepFrame(1 / 60);
    api.setFightPhase(fightCfg);
  } else if (shot === '2') {
    api.seedDayProgress({
      spotId: 'outer_shelf', tideId: 'lantern_night', day: 3,
      catchesCount: 4, discoveredCount: 11, dayWorth: 176, bankroll: 310,
      rodId: 'salt_fiberglass', lureId: 'phosphor_squid',
    });
    api.triggerBite({ xNorm: 0.62, depthM: 16.0, speciesId: 'abyssal_lanternfish', weightRatio: 0.85 });
    for (let i = 0; i < 16; i++) api.stepFrame(1 / 60);
    api.renderFrame();
  } else if (shot === '3') {
    api.setSpot('salt_arch');
    api.setTide('high_noon');
    api.landCatch({ speciesId: 'silver_sturgeon', weightRatio: 0.839, weightKg: 8.4, grade: 'TROPHY' });
  } else if (shot === '4') {
    api.seedDayProgress({
      spotId: 'outer_shelf', tideId: 'amber_dusk', day: 5,
      catchesCount: 8, discoveredCount: 18, bankroll: 640, completedOrdersCount: 3,
      rodId: 'shoal_seeker', lureId: 'amber_wakebait',
    });
    api.openLedger(true);
  } else {
    api.startLoop();
  }

  return api;
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => mountTideglassGame());
  else mountTideglassGame();
}
