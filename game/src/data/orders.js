// 24 dock orders & challenges spanning species contracts, strata quotas, spot hauls, and weight targets.

function ord(id, label, kind, target, requiredCount, bonusPayout, minKg = 0) {
  return { id, label, kind, target, requiredCount, bonusPayout, minKg };
}

export const DOCK_ORDERS = [
  ord('ord_pier_smelt', 'Harbor Kitchen: 3 Harbor Smelt', 'species', 'harbor_smelt', 3, 28),
  ord('ord_pier_perch', 'Pier Smokehouse: 3 Kelp Perch', 'species', 'kelp_perch', 3, 36),
  ord('ord_surface_4', 'Skiff Galley: 4 Surface Catches', 'strata', 'surface', 4, 42),
  ord('ord_kelp_4', 'Botanist Order: 4 Kelp Fish', 'strata', 'kelp', 4, 52),
  ord('ord_copper_bass', 'Tavern Roast: 2 Copper Bass', 'species', 'copper_bass', 2, 65),
  ord('ord_dusk_amberjack', 'Lantern Grill: 2 Dusk Amberjack', 'species', 'dusk_amberjack', 2, 95),
  ord('ord_crimson_snapper', 'Fishmonger Special: 3 Crimson Snapper', 'species', 'crimson_snapper', 3, 88),
  ord('ord_reef_grouper', 'Harbor Master: 2 Reef Grouper', 'species', 'reef_grouper', 2, 90),
  ord('ord_flounder_pair', 'Flatfish Order: 2 Speckled Flounder', 'species', 'speckled_flounder', 2, 50),
  ord('ord_reef_4', 'Reef Survey: 4 Reef Catches', 'strata', 'reef', 4, 95),
  ord('ord_trench_3', 'Deep Core Log: 3 Trench Catches', 'strata', 'trench', 3, 125),
  ord('ord_silver_sturgeon', 'Guild Trophy: Land a Silver Sturgeon', 'species', 'silver_sturgeon', 1, 140),
  ord('ord_abyssal_lantern', 'Observatory: 1 Abyssal Lanternfish', 'species', 'abyssal_lanternfish', 1, 120),
  ord('ord_heavy_4kg', 'Scale Challenge: 2 Fish >= 4.0 kg', 'weight', 'any', 2, 110, 4.0),
  ord('ord_heavy_8kg', 'Monument Catch: 1 Fish >= 8.0 kg', 'weight', 'any', 1, 165, 8.0),
  ord('ord_spot_pier', 'Pier Regular: 4 Catches at Timber Pier', 'spot', 'timber_pier', 4, 45),
  ord('ord_spot_kelp', 'Kelp Runner: 4 Catches at Kelp Break', 'spot', 'kelp_break', 4, 60),
  ord('ord_spot_shoal', 'Shoal Watcher: 4 Catches at Lantern Shoal', 'spot', 'lantern_shoal', 4, 80),
  ord('ord_spot_arch', 'Arch Diver: 3 Catches at Salt Arch', 'spot', 'salt_arch', 3, 105),
  ord('ord_spot_bell', 'Bell Ringer: 3 Catches at Sunken Bell', 'spot', 'sunken_bell', 3, 115),
  ord('ord_spot_shelf', 'Shelf Voyager: 3 Catches at Outer Shelf', 'spot', 'outer_shelf', 3, 145),
  ord('ord_trophy_catch', 'Curator Bounty: 1 Trophy-Grade Catch', 'grade', 'TROPHY', 1, 130),
  ord('ord_night_shift', 'Night Watch: 3 Lantern Night Catches', 'tide', 'lantern_night', 3, 95),
  ord('ord_dusk_shift', 'Amber Hour: 3 Amber Dusk Catches', 'tide', 'amber_dusk', 3, 85),
];

export function matchesOrder(order, catchRecord) {
  if (!order || !catchRecord) return false;
  switch (order.kind) {
    case 'species':
      return catchRecord.speciesId === order.target;
    case 'strata':
      return catchRecord.strata === order.target;
    case 'spot':
      return catchRecord.spotId === order.target;
    case 'tide':
      return catchRecord.tideId === order.target;
    case 'grade':
      return catchRecord.grade === order.target;
    case 'weight':
      return catchRecord.weightKg >= order.minKg;
    default:
      return false;
  }
}

export function getActiveOrders(completedIds, count = 3) {
  const done = completedIds instanceof Set ? completedIds : new Set(completedIds ?? []);
  return DOCK_ORDERS.filter((o) => !done.has(o.id)).slice(0, count);
}
