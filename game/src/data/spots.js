// Coastal fishing spots, depth strata bands, and landmark metadata for Tideglass Cove.

export const STRATA_BANDS = {
  surface: { id: 'surface', label: 'SURFACE', minM: 0, maxM: 4 },
  kelp: { id: 'kelp', label: 'KELP', minM: 4, maxM: 9 },
  reef: { id: 'reef', label: 'REEF', minM: 9, maxM: 15 },
  trench: { id: 'trench', label: 'TRENCH', minM: 15, maxM: 22 },
};

export const SPOTS = [
  { id: 'timber_pier', name: 'Timber Pier', maxDepth: 8, currentMultiplier: 0.75, strataBands: { surface: [0, 3.5], kelp: [3.5, 8], reef: null, trench: null } },
  { id: 'kelp_break', name: 'Kelp Break', maxDepth: 12, currentMultiplier: 1.0, strataBands: { surface: [0, 3.5], kelp: [3.5, 9], reef: [9, 12], trench: null } },
  { id: 'lantern_shoal', name: 'Lantern Shoal', maxDepth: 14, currentMultiplier: 1.1, strataBands: { surface: [0, 4], kelp: [4, 9], reef: [9, 14], trench: null } },
  { id: 'salt_arch', name: 'Salt Arch', maxDepth: 17, currentMultiplier: 1.25, strataBands: { surface: [0, 4], kelp: [4, 9], reef: [9, 14.5], trench: [14.5, 17] } },
  { id: 'sunken_bell', name: 'Sunken Bell', maxDepth: 19, currentMultiplier: 1.35, strataBands: { surface: [0, 4], kelp: [4, 9], reef: [9, 15], trench: [15, 19] } },
  { id: 'outer_shelf', name: 'Outer Shelf', maxDepth: 22, currentMultiplier: 1.5, strataBands: { surface: [0, 4], kelp: [4, 9], reef: [9, 15], trench: [15, 22] } },
];

export function getSpotById(spotId) {
  return SPOTS.find((s) => s.id === spotId) ?? SPOTS[0];
}

export function classifyDepthStrata(depthM) {
  if (depthM < 4) return 'surface';
  if (depthM < 9) return 'kelp';
  if (depthM < 15) return 'reef';
  return 'trench';
}
