// 24 rods & paired lines + 24 lures across surface, mid-depth, deep jig, and glow categories.

const makeRod = ([id, name, lineName, lineTestLb, castPower, rodFlex, tensionLimit, lineVisibility, cost, deltaSummary = '']) => ({
  id, name, lineName, lineTestLb, castPower, rodFlex, tensionLimit, lineVisibility, cost, deltaSummary,
});

const makeLure = ([id, name, category, targetStrata, castBonus, sinkRate, attraction, nightBonus, cost, deltaSummary = '']) => ({
  id, name, category, targetStrata, castBonus, sinkRate, attraction, nightBonus, cost, deltaSummary,
});

export const RODS = [
  ['cedar_cane', 'Cedar Pier Cane', '6lb Hemp Mono', 6, 0.72, 0.65, 0.78, 0.65, 0, 'Starter light pier rod'],
  ['birch_whip', 'Birch Harbor Whip', '8lb Clear Mono', 8, 0.77, 0.72, 0.82, 0.55, 45],
  ['reed_spincast', 'Reed Spincaster', '10lb Aqua Mono', 10, 0.82, 0.74, 0.86, 0.5, 85],
  ['ash_kelp_stick', 'Ash Kelp Stick', '12lb Kelp Braid', 12, 0.86, 0.78, 0.91, 0.48, 130],
  ['driftwood_light', 'Driftwood Light', '14lb Mist Fluoro', 14, 0.9, 0.82, 0.94, 0.32, 180, 'Low Visibility'],
  ['cove_trout_flex', 'Cove Trout Flex', '15lb Soft Fluoro', 15, 0.94, 0.88, 0.97, 0.3, 235, 'High Flex'],
  ['salt_fiberglass', 'Saltwater Glass', '18lb Sea Braid', 18, 0.98, 0.8, 1.02, 0.44, 290],
  ['shoal_seeker', 'Shoal Seeker', '20lb Amber Fluoro', 20, 1.03, 0.84, 1.06, 0.28, 350, 'Low Visibility'],
  ['harbor_graphite', 'Harbor Graphite', '22lb Slate Braid', 22, 1.08, 0.86, 1.11, 0.4, 420],
  ['ebbtide_surf', 'Ebbtide Surf Rod', '24lb Surge Braid', 24, 1.15, 0.82, 1.15, 0.42, 495],
  ['arch_breaker', 'Arch Breaker', '26lb Stealth Fluoro', 26, 1.18, 0.88, 1.19, 0.24, 575],
  ['coral_jigging', 'Coral Jigging Rod', '28lb Reef Core', 28, 1.21, 0.9, 1.24, 0.34, 660],
  ['lantern_taper', 'Lantern Taper', '30lb Moon Fluoro', 30, 1.25, 0.92, 1.28, 0.2, 750, 'Ultra-Clear Line'],
  ['basalt_caster', 'Basalt Caster', '32lb Basalt Braid', 32, 1.3, 0.87, 1.33, 0.36, 850],
  ['bell_harbor_heavy', 'Bell Harbor Heavy', '36lb Bronze Core', 36, 1.33, 0.9, 1.38, 0.32, 960],
  ['gale_carbon', 'Gale Carbon Pro', '38lb Ghost Fluoro', 38, 1.38, 0.94, 1.42, 0.18, 1080],
  ['reef_master', 'Reef Master XII', '40lb Titan Braid', 40, 1.42, 0.92, 1.47, 0.3, 1210],
  ['sturgeon_winch', 'Sturgeon Winch', '45lb River Steel', 45, 1.46, 0.95, 1.54, 0.28, 1360],
  ['trench_harpoon', 'Trench Harpoon', '50lb Trench Braid', 50, 1.5, 0.93, 1.6, 0.32, 1520],
  ['shelf_composite', 'Shelf Composite', '55lb Crystal Fluoro', 55, 1.55, 0.98, 1.66, 0.16, 1700],
  ['abyss_titanium', 'Abyss Titanium', '60lb Abyss Core', 60, 1.6, 1.0, 1.72, 0.24, 1900],
  ['pelagic_king', 'Pelagic King', '68lb Pelagic Braid', 68, 1.66, 1.02, 1.8, 0.22, 2150],
  ['beacon_sovereign', 'Beacon Sovereign', '75lb Phantom Fluoro', 75, 1.72, 1.05, 1.88, 0.14, 2450],
  ['tideglass_apex', 'Tideglass Apex', '85lb Prism Silk', 85, 1.8, 1.1, 1.98, 0.1, 2850, 'Max Clear'],
].map(makeRod);

export const LURES = [
  ['cork_popper', 'Cork Pier Popper', 'popper', 'surface', 0.04, 0.35, 1.0, 0.0, 0, 'Starter surface popper'],
  ['foam_skitter', 'Foam Skitter Bug', 'popper', 'surface', 0.07, 0.3, 1.1, 0.05, 35, 'Surface wakes'],
  ['cedar_chugger', 'Cedar Chugger', 'popper', 'surface', 0.1, 0.32, 1.18, 0.05, 80],
  ['pearl_dart', 'Pearl Surface Dart', 'popper', 'surface', 0.14, 0.28, 1.26, 0.1, 145],
  ['amber_wakebait', 'Amber Wakebait', 'popper', 'surface', 0.17, 0.34, 1.35, 0.15, 225, 'Dusk surface specialist'],
  ['crest_walk_plug', 'Crest Walk Plug', 'popper', 'surface', 0.22, 0.26, 1.44, 0.15, 340],
  ['tin_spoon', 'Tin Harbor Spoon', 'spoon', 'kelp', 0.06, 0.85, 1.08, 0.05, 25, 'Kelp zone sinker'],
  ['brass_wobbler', 'Brass Kelp Wobbler', 'spoon', 'kelp', 0.1, 0.95, 1.18, 0.08, 70, 'Kelp Flash'],
  ['copper_flutter', 'Copper Flutter', 'spoon', 'kelp', 0.13, 1.05, 1.26, 0.12, 130, 'Balanced kelp & reef'],
  ['emerald_blade', 'Emerald Willow Blade', 'spoon', 'kelp', 0.16, 1.12, 1.34, 0.12, 210],
  ['silver_herring_spoon', 'Silver Herring Spoon', 'spoon', 'reef', 0.2, 1.28, 1.4, 0.15, 310, 'Reaches upper reef fast'],
  ['prism_cast_spoon', 'Prism Cast Spoon', 'spoon', 'reef', 0.25, 1.35, 1.48, 0.2, 430],
  ['lead_bucktail', 'Leadhead Bucktail', 'jig', 'reef', 0.08, 1.55, 1.16, 0.05, 95, 'Reaches 9-15m Reef quickly'],
  ['iron_pilchard', 'Iron Pilchard Jig', 'jig', 'reef', 0.12, 1.85, 1.26, 0.08, 175, 'Fast reef drop'],
  ['basalt_dart_jig', 'Basalt Dart Jig', 'jig', 'reef', 0.15, 2.05, 1.35, 0.1, 275, 'Reef Specialist'],
  ['sturgeon_bell_jig', 'Sturgeon Bell Jig', 'jig', 'trench', 0.18, 2.35, 1.44, 0.12, 400, 'Drops to 18m+ Trench'],
  ['tungsten_drop', 'Tungsten Trench Drop', 'jig', 'trench', 0.22, 2.7, 1.52, 0.15, 560, 'Rapid trench sink'],
  ['abyss_flutter_iron', 'Abyss Flutter Iron', 'jig', 'trench', 0.26, 3.0, 1.62, 0.2, 740, 'Max depth speed'],
  ['lantern_shrimp', 'Lantern Glow Shrimp', 'glow', 'kelp', 0.08, 1.05, 1.15, 0.45, 120, '+45% Night/Dusk Attract'],
  ['phosphor_squid', 'Phosphor Mini Squid', 'glow', 'reef', 0.12, 1.65, 1.28, 0.6, 240, '+60% Night Glow'],
  ['opal_octopus', 'Opal Reef Octopus', 'glow', 'reef', 0.16, 1.9, 1.38, 0.72, 380, '+72% Night Beacon'],
  ['moon_cuttle', 'Moonbeam Cuttlejig', 'glow', 'trench', 0.2, 2.45, 1.48, 0.85, 540, '+85% Night Trench'],
  ['biolum_kraken', 'Biolum Kraken Skirt', 'glow', 'trench', 0.24, 2.8, 1.58, 0.98, 720, '+98% Night Predator'],
  ['starlight_lure', 'Starlight Sovereign', 'glow', 'trench', 0.28, 3.1, 1.7, 1.15, 950, '+115% Night Deep'],
].map(makeLure);

export function getRodById(rodId) {
  return RODS.find((r) => r.id === rodId) ?? RODS[0];
}

export function getLureById(lureId) {
  return LURES.find((l) => l.id === lureId) ?? LURES[0];
}
