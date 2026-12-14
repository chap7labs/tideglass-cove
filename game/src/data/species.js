// 48 original coastal and pelagic species with anatomical traits, habitat windows, and fight profiles.

const S = { TP: 'timber_pier', KB: 'kelp_break', LS: 'lantern_shoal', SA: 'salt_arch', SB: 'sunken_bell', OS: 'outer_shelf' };
const T = { D: 'dawn_ebb', N: 'high_noon', A: 'amber_dusk', L: 'lantern_night' };

function sp(id, name, strata, spots, tides, minKg, maxKg, minCm, maxCm, baseValue, stamina, surgePower, breachRate, rarity, shape, jaw, pattern, bodyColor, bellyColor, accentColor, glow = false, extra = {}) {
  return { id, name, strata, spots, tides, minKg, maxKg, minCm, maxCm, baseValue, stamina, surgePower, breachRate, rarity, visual: { shape, jaw, pattern, bodyColor, bellyColor, accentColor, glow, ...extra } };
}

export const SPECIES = [
  // --- SURFACE (12 species) ---
  sp('harbor_smelt', 'Harbor Smelt', 'surface', [S.TP, S.KB], [T.D, T.N], 0.15, 0.45, 16, 26, 8, 18, 0.3, 0.12, 'common', 'fusiform', 'normal', 'stripes', '#7ca8b8', '#dce8ed', '#b4d6e0'),
  sp('silver_anchovy', 'Silver Anchovy', 'surface', [S.TP, S.LS], [T.D, T.N, T.A], 0.12, 0.38, 14, 23, 7, 15, 0.28, 0.1, 'common', 'fusiform', 'underslung', 'stripes', '#5b829c', '#e4eef2', '#a8cadb'),
  sp('tide_gar', 'Tide Gar', 'surface', [S.TP, S.KB, S.SA], [T.N, T.A], 0.8, 2.4, 48, 86, 22, 34, 0.58, 0.46, 'uncommon', 'elongated', 'elongated', 'stripes', '#4d826f', '#c9ded5', '#92c9b1'),
  sp('needle_saury', 'Needle Saury', 'surface', [S.KB, S.LS, S.OS], [T.D, T.N], 0.45, 1.3, 34, 58, 17, 28, 0.48, 0.38, 'common', 'elongated', 'elongated', 'bars', '#3b7391', '#d8ebf2', '#82c5de'),
  sp('crest_mackerel', 'Crest Mackerel', 'surface', [S.TP, S.KB, S.LS], [T.D, T.N, T.A], 0.6, 1.9, 28, 46, 16, 30, 0.52, 0.25, 'common', 'fusiform', 'normal', 'bars', '#2e5f80', '#d5e2eb', '#69b3d6'),
  sp('sunburst_mullet', 'Sunburst Mullet', 'surface', [S.TP, S.KB], [T.N, T.A], 0.7, 2.2, 30, 50, 15, 27, 0.44, 0.3, 'common', 'fusiform', 'normal', 'stripes', '#6d7b68', '#dedccf', '#d9b56c'),
  sp('opal_flyingfish', 'Opal Flyingfish', 'surface', [S.LS, S.SA, S.OS], [T.N, T.A], 0.5, 1.4, 26, 42, 26, 32, 0.55, 0.68, 'uncommon', 'fusiform', 'normal', 'stripes', '#326391', '#d9eef5', '#87d8eb'),
  sp('dusk_amberjack', 'Dusk Amberjack', 'surface', [S.LS, S.SA, S.OS], [T.A, T.D], 2.8, 7.6, 56, 94, 48, 62, 0.82, 0.36, 'rare', 'fusiform', 'normal', 'stripes', '#876342', '#e0d3be', '#e8a85a'),
  sp('moonlit_needlefish', 'Moonlit Needlefish', 'surface', [S.TP, S.LS, S.SB], [T.L], 0.7, 2.1, 44, 78, 28, 36, 0.6, 0.52, 'uncommon', 'elongated', 'elongated', 'biolum', '#294969', '#bad4e6', '#72e6d5', true),
  sp('cobalt_bonito', 'Cobalt Bonito', 'surface', [S.SA, S.SB, S.OS], [T.D, T.N, T.A], 1.8, 5.2, 44, 74, 38, 54, 0.76, 0.34, 'uncommon', 'fusiform', 'normal', 'stripes', '#204570', '#cbd9e3', '#5298d9'),
  sp('saffron_dorado', 'Saffron Dorado', 'surface', [S.SA, S.OS], [T.N, T.A], 3.4, 9.8, 66, 112, 64, 72, 0.88, 0.58, 'rare', 'deep', 'normal', 'spots', '#39807c', '#e6d687', '#f0c243'),
  sp('storm_marlin', 'Storm Marlin', 'surface', [S.OS], [T.D, T.A], 6.5, 16.5, 110, 175, 96, 94, 0.96, 0.74, 'trophy', 'elongated', 'elongated', 'bars', '#1c3b63', '#cfdce6', '#65b4f0'),

  // --- KELP (12 species) ---
  sp('kelp_perch', 'Kelp Perch', 'kelp', [S.TP, S.KB], [T.D, T.N, T.A], 0.35, 1.1, 20, 34, 12, 22, 0.38, 0.14, 'common', 'deep', 'normal', 'bars', '#6b7844', '#ccd1a9', '#b0bd5b'),
  sp('brass_greenling', 'Brass Greenling', 'kelp', [S.TP, S.KB, S.LS], [T.D, T.N], 0.6, 1.8, 26, 44, 18, 30, 0.48, 0.16, 'common', 'fusiform', 'normal', 'spots', '#6e643a', '#cfc69f', '#c99c4d'),
  sp('emerald_wrasse', 'Emerald Wrasse', 'kelp', [S.KB, S.LS], [T.N, T.A], 0.75, 2.3, 28, 48, 21, 33, 0.5, 0.18, 'common', 'deep', 'normal', 'stripes', '#2f755a', '#b6d9be', '#5cd19e'),
  sp('copper_bass', 'Copper Bass', 'kelp', [S.TP, S.KB, S.LS], [T.D, T.A, T.L], 1.4, 4.1, 36, 62, 32, 46, 0.68, 0.24, 'uncommon', 'deep', 'normal', 'bars', '#8c5335', '#e0c6ad', '#d6824b'),
  sp('ribbon_pipefish', 'Ribbon Pipefish', 'kelp', [S.TP, S.KB], [T.D, T.L], 0.25, 0.75, 28, 48, 22, 24, 0.34, 0.1, 'uncommon', 'eel', 'elongated', 'bars', '#4b7359', '#b9cfc0', '#8ec499'),
  sp('speckled_flounder', 'Speckled Flounder', 'kelp', [S.TP, S.KB, S.SA], [T.D, T.N, T.L], 0.9, 2.9, 30, 52, 24, 38, 0.54, 0.06, 'common', 'flat', 'normal', 'spots', '#6e5e4b', '#ded9cf', '#b58d63'),
  sp('jade_rockfish', 'Jade Rockfish', 'kelp', [S.KB, S.SA, S.SB], [T.D, T.N, T.A], 1.2, 3.6, 32, 54, 28, 44, 0.62, 0.15, 'uncommon', 'deep', 'normal', 'bars', '#366353', '#c2d6c8', '#78ba93'),
  sp('tiger_sculpin', 'Tiger Sculpin', 'kelp', [S.KB, S.LS, S.SA], [T.A, T.L], 1.1, 3.4, 30, 52, 30, 42, 0.66, 0.12, 'uncommon', 'deep', 'underslung', 'bars', '#7d4d32', '#d6bfae', '#e38746'),
  sp('lantern_filefish', 'Lantern Filefish', 'kelp', [S.LS, S.SB], [T.A, T.L], 0.65, 1.8, 24, 40, 34, 35, 0.5, 0.2, 'rare', 'deep', 'normal', 'biolum', '#344f66', '#b8cdd9', '#f0b856', true),
  sp('vermilion_sheephead', 'Vermilion Sheephead', 'kelp', [S.KB, S.SA], [T.N, T.A], 2.1, 5.8, 42, 72, 42, 56, 0.74, 0.2, 'rare', 'deep', 'normal', 'bars', '#993d3d', '#dec2bc', '#e0795a'),
  sp('velvet_moray', 'Velvet Moray', 'kelp', [S.KB, S.LS, S.SB], [T.L], 2.2, 6.2, 68, 118, 46, 60, 0.78, 0.08, 'rare', 'eel', 'fang', 'spots', '#3a4a3f', '#8fa394', '#b8cf7a'),
  sp('golden_kelp_king', 'Golden Kelp King', 'kelp', [S.KB, S.SA], [T.D, T.A], 3.8, 8.9, 58, 96, 66, 74, 0.85, 0.32, 'trophy', 'deep', 'normal', 'bars', '#9c782a', '#ede0b4', '#ffd059'),

  // --- REEF (12 species) ---
  sp('crimson_snapper', 'Crimson Snapper', 'reef', [S.LS, S.SA, S.SB], [T.D, T.A, T.L], 1.3, 4.2, 34, 58, 34, 48, 0.66, 0.2, 'common', 'deep', 'normal', 'stripes', '#a83c3c', '#e8c5be', '#eb7a67'),
  sp('reef_grouper', 'Reef Grouper', 'reef', [S.LS, S.SA, S.SB], [T.D, T.N, T.A], 2.6, 7.4, 46, 82, 44, 64, 0.8, 0.12, 'uncommon', 'deep', 'underslung', 'spots', '#5e493b', '#cfc0b4', '#bf885a'),
  sp('slate_halibut', 'Slate Halibut', 'reef', [S.KB, S.SA, S.SB], [T.D, T.N], 3.0, 8.2, 54, 96, 46, 62, 0.76, 0.08, 'uncommon', 'flat', 'normal', 'spots', '#535e66', '#e0e4e8', '#8ba0ad'),
  sp('coral_hawkfish', 'Coral Hawkfish', 'reef', [S.LS, S.SA], [T.N, T.A], 0.8, 2.2, 26, 42, 26, 36, 0.56, 0.22, 'common', 'fusiform', 'normal', 'bars', '#b35536', '#e8cbb7', '#f0945b'),
  sp('indigo_trigger', 'Indigo Triggerfish', 'reef', [S.LS, S.SA, S.OS], [T.N, T.A], 1.1, 3.1, 28, 48, 31, 44, 0.64, 0.24, 'uncommon', 'deep', 'normal', 'stripes', '#2d4675', '#b9c9e0', '#63a8e6'),
  sp('azure_hogfish', 'Azure Hogfish', 'reef', [S.KB, S.LS, S.SA], [T.D, T.N], 1.4, 3.9, 34, 56, 35, 47, 0.67, 0.19, 'uncommon', 'deep', 'elongated', 'bars', '#365a80', '#c7d8e6', '#e09d4a'),
  sp('bell_croaker', 'Bell Croaker', 'reef', [S.SB, S.SA], [T.A, T.L], 1.5, 4.4, 36, 60, 37, 50, 0.7, 0.16, 'uncommon', 'fusiform', 'underslung', 'bars', '#6b6575', '#d6d2db', '#c4a662'),
  sp('pyrite_bream', 'Pyrite Bream', 'reef', [S.LS, S.SB, S.OS], [T.D, T.A], 1.2, 3.5, 30, 50, 39, 49, 0.68, 0.22, 'rare', 'deep', 'normal', 'stripes', '#7d7443', '#e3dec1', '#ebd063'),
  sp('ghost_lionfish', 'Ghost Lionfish', 'reef', [S.LS, S.SB], [T.L], 0.9, 2.6, 28, 46, 44, 46, 0.65, 0.18, 'rare', 'deep', 'normal', 'biolum', '#613c59', '#dec8da', '#ff85b3', true),
  sp('banded_drum', 'Banded Drum', 'reef', [S.SA, S.SB], [T.D, T.N, T.A], 2.4, 6.8, 46, 78, 48, 63, 0.79, 0.14, 'rare', 'deep', 'underslung', 'bars', '#5c5852', '#d9d4cc', '#b8a993'),
  sp('silver_sturgeon', 'Silver Sturgeon', 'reef', [S.SA, S.SB], [T.D, T.N, T.A], 3.8, 9.2, 76, 124, 68, 82, 0.88, 0.24, 'trophy', 'sturgeon', 'underslung', 'scutes', '#7d94a3', '#dce4e8', '#c6d6e0', false, { barbels: true, altStrata: ['trench'] }),
  sp('ember_barracuda', 'Ember Barracuda', 'reef', [S.LS, S.SA, S.OS], [T.A, T.L], 3.2, 8.6, 74, 126, 62, 76, 0.9, 0.44, 'trophy', 'elongated', 'fang', 'bars', '#6e3b38', '#d9c5c3', '#f07154'),

  // --- TRENCH (12 species) ---
  sp('trench_hake', 'Trench Hake', 'trench', [S.SA, S.SB, S.OS], [T.D, T.N, T.L], 1.8, 4.8, 44, 72, 36, 52, 0.68, 0.08, 'common', 'fusiform', 'normal', 'stripes', '#475261', '#c2cad4', '#8ea0b5'),
  sp('basalt_cod', 'Basalt Cod', 'trench', [S.SA, S.SB, S.OS], [T.D, T.N, T.A], 2.4, 6.5, 48, 82, 42, 58, 0.74, 0.06, 'common', 'fusiform', 'underslung', 'spots', '#3e474f', '#bfc7cf', '#8c998f', false, { barbels: true }),
  sp('iron_lingcod', 'Iron Lingcod', 'trench', [S.SA, S.SB, S.OS], [T.D, T.A], 3.1, 8.4, 58, 96, 50, 68, 0.82, 0.14, 'uncommon', 'elongated', 'fang', 'spots', '#465459', '#c4cfd4', '#94b2bd'),
  sp('midnight_cusk', 'Midnight Cusk', 'trench', [S.SB, S.OS], [T.A, T.L], 2.0, 5.6, 52, 86, 46, 60, 0.75, 0.05, 'uncommon', 'eel', 'underslung', 'stripes', '#2d3345', '#9fa8bf', '#6d7fa8', false, { barbels: true }),
  sp('glacier_skate', 'Glacier Skate', 'trench', [S.SA, S.SB, S.OS], [T.N, T.A], 3.5, 9.6, 62, 104, 54, 72, 0.84, 0.05, 'uncommon', 'flat', 'underslung', 'spots', '#526778', '#dbe4eb', '#a3c6de'),
  sp('onyx_sablefish', 'Onyx Sablefish', 'trench', [S.SB, S.OS], [T.A, T.L], 2.6, 7.1, 50, 84, 52, 66, 0.8, 0.12, 'rare', 'fusiform', 'normal', 'stripes', '#232833', '#9aa3b2', '#5f7391'),
  sp('abyssal_lanternfish', 'Abyssal Lanternfish', 'trench', [S.OS, S.SB], [T.L], 1.6, 4.5, 36, 64, 58, 62, 0.78, 0.16, 'rare', 'deep', 'fang', 'biolum', '#182436', '#607896', '#59f2e0', true),
  sp('phosphor_fangtooth', 'Phosphor Fangtooth', 'trench', [S.OS], [T.L], 2.2, 5.9, 40, 68, 68, 70, 0.86, 0.14, 'rare', 'deep', 'fang', 'biolum', '#1b1d2e', '#5b6285', '#6df79c', true),
  sp('deep_ribbon_oar', 'Deep Ribbon Oar', 'trench', [S.SB, S.OS], [T.D, T.L], 4.2, 11.4, 96, 168, 78, 86, 0.9, 0.22, 'trophy', 'eel', 'normal', 'biolum', '#6f859c', '#dde7f0', '#f05959', true),
  sp('crimson_opah', 'Crimson Opah', 'trench', [S.OS], [T.D, T.N, T.A], 4.8, 12.6, 72, 116, 82, 88, 0.92, 0.18, 'trophy', 'deep', 'normal', 'spots', '#8c3241', '#e0b8bf', '#ff9f59'),
  sp('void_chimera', 'Void Chimera', 'trench', [S.OS], [T.L], 3.9, 10.2, 74, 122, 88, 84, 0.91, 0.1, 'trophy', 'sturgeon', 'underslung', 'biolum', '#292238', '#8d82a8', '#b57aff', true),
  sp('leviathan_tuna', 'Leviathan Tuna', 'trench', [S.OS], [T.D, T.A], 7.5, 18.0, 98, 158, 108, 98, 0.98, 0.36, 'trophy', 'fusiform', 'normal', 'bars', '#1c3454', '#cddbe6', '#f2bd41'),
];

export function getSpeciesById(speciesId) {
  return SPECIES.find((s) => s.id === speciesId) ?? SPECIES[0];
}

export function getSpeciesForContext({ spotId, tideId, strata }) {
  return SPECIES.filter((s) => {
    if (spotId && !s.spots.includes(spotId)) return false;
    if (tideId && !s.tides.includes(tideId)) return false;
    if (strata) {
      const alt = s.visual?.altStrata ?? [];
      if (s.strata !== strata && !alt.includes(strata)) return false;
    }
    return true;
  });
}
