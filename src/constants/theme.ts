// ==========================================
// Nature GO — Theme & Colors (Gamey/Colorful)
// ==========================================

export const COLORS = {
  // Brand — vibrant nature gamey palette
  primary: "#4CAF50", // Bright green
  primaryLight: "#81C784",
  primaryDark: "#2E7D32",
  secondary: "#8BC34A", // Lime
  accent: "#FFC107", // Amber/gold
  accentLight: "#FFD54F",

  // Backgrounds — dark immersive
  background: "#0D1B0E", // Very dark green-black
  surface: "#1A2E1B", // Dark surface
  card: "#1E3320", // Card bg
  cardLight: "#243D26",

  // Text
  textPrimary: "#F1F8E9", // Near-white with green tint
  text: "#F1F8E9", // alias for textPrimary
  textSecondary: "#A5D6A7",
  textLight: "#FFFFFF",
  textMuted: "#6A9E6C",

  // Status
  success: "#66BB6A",
  warning: "#FFA726",
  error: "#EF5350",
  info: "#42A5F5",

  // Rarity colors — bright and distinct
  rarityCommon: "#B0BEC5", // silver-grey
  rarityUncommon: "#66BB6A", // green
  rarityRare: "#42A5F5", // blue
  rarityLegendary: "#FF8F00", // deep amber/gold

  // Kingdom colors
  kingdomTree: "#8D6030", // warm bark brown
  kingdomPlant: "#4CAF50", // bright green

  // Grove / XP
  groveActive: "#FFC107",
  groveReady: "#66BB6A",
  xpBar: "#FFC107",

  // UI
  border: "#2E4A2F",
  borderLight: "#3D6B3E",
  disabled: "#37553A",
  overlay: "rgba(0,0,0,0.7)",
  shadow: "#000000",
  tabBar: "#0A1A0B",
  tabActive: "#4CAF50",
};

export const RARITY_COLORS = {
  C: COLORS.rarityCommon,
  U: COLORS.rarityUncommon,
  R: COLORS.rarityRare,
  L: COLORS.rarityLegendary,
};

export const RARITY_LABELS = {
  C: "Common",
  U: "Uncommon",
  R: "Rare",
  L: "Legendary",
};

export const RARITY_STARS = {
  C: "★☆☆☆",
  U: "★★☆☆",
  R: "★★★☆",
  L: "★★★★",
};

export const KINGDOM_COLORS = {
  Tree: COLORS.kingdomTree,
  Plant: COLORS.kingdomPlant,
};

export const KINGDOM_EMOJI = {
  Tree: "🌳",
  Plant: "🌿",
};

// Unique emoji per seed family — gives each species its own map icon
export const SEED_FAMILY_EMOJI: Record<number, string> = {
  // Trees (1–20, 78)
  1: "🌳", // Oak
  2: "🌲", // Birch
  3: "🎄", // Pine
  4: "🌸", // Cherry
  5: "🍃", // Willow
  6: "🍁", // Maple
  7: "🪵", // Redwood
  8: "🌴", // Palm
  9: "🎋", // Bamboo Tree
  10: "🏜️", // Baobab
  11: "🌳", // Elm (same as oak — large deciduous)
  12: "🍂", // Ash
  13: "🟤", // Beech
  14: "🌲", // Cedar (conifer)
  15: "🎍", // Cypress
  16: "🪷", // Magnolia (flower tree)
  17: "🍎", // Apple
  18: "🍇", // Fig
  19: "🫒", // Olive
  20: "🌿", // Eucalyptus
  78: "🎑", // Bonsai
  // Plants (50–77)
  50: "🌻", // Sunflower
  51: "💜", // Lavender
  52: "🌹", // Rose
  53: "🌿", // Fern
  54: "🪻", // Orchid
  55: "🌼", // Daisy
  56: "🌷", // Tulip
  57: "⚜️", // Lily
  58: "🌵", // Cactus
  59: "🪴", // Venus Flytrap
  60: "🍀", // Ivy
  61: "🟢", // Moss
  62: "🦁", // Dandelion
  63: "☘️", // Clover
  64: "🌺", // Poppy
  65: "🔔", // Bluebell
  66: "🦔", // Thistle
  67: "🎋", // Bamboo Plant
  68: "🪴", // Aloe
  69: "🪷", // Lotus
  70: "🤍", // Jasmine
  71: "🌱", // Mint
  72: "💐", // Wisteria
  73: "🪸", // Coral
  74: "🌊", // Kelp
  75: "🍄", // Mushroom
  76: "🧩", // Lichen
  77: "🏵️", // Rafflesia
};

/**
 * Get the unique emoji for a specimen based on its seed family.
 * Falls back to kingdom emoji if family not mapped.
 */
export function getSpecimenEmoji(
  seedFamilyId: number,
  kingdom: "Tree" | "Plant",
): string {
  return SEED_FAMILY_EMOJI[seedFamilyId] ?? KINGDOM_EMOJI[kingdom];
}

export const HABITAT_COLORS: Record<string, string> = {
  Forest: "#2E7D32",
  Meadow: "#8BC34A",
  Mountain: "#795548",
  Wetland: "#00838F",
  Desert: "#F9A825",
  Urban: "#607D8B",
  Coastal: "#0288D1",
  Tropical: "#FF7043",
  Arctic: "#B3E5FC",
  Freshwater: "#4FC3F7",
  Grassland: "#AED581",
  Cave: "#424242",
};

export const FONTS = {
  regular: "SpaceMono",
  bold: "SpaceMono",
};
