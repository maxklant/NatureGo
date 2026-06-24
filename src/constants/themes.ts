// ==========================================
// Nature GO — Selectable Design Themes
// Three complete colour palettes + animation configs
// ==========================================

export type ThemeId = "forest" | "ocean" | "sakura";

export interface AppTheme {
  id: ThemeId;
  label: string;
  emoji: string;
  description: string;

  // Core palette
  primary: string;
  primaryLight: string;
  primaryDark: string;
  secondary: string;
  accent: string;
  accentLight: string;

  // Backgrounds
  background: string;
  surface: string;
  card: string;
  cardLight: string;

  // Text
  text: string;
  textSecondary: string;
  textMuted: string;

  // Map
  mapWater: string;
  mapTerrain: string;
  mapRoad: string;
  mapPark: string;

  // Gym
  gymMarker: string;
  gymGlow: string;

  // UI
  border: string;
  tabBar: string;
  tabActive: string;
  overlay: string;
  xpBar: string;

  // Status
  success: string;
  warning: string;
  error: string;

  // Animation config
  anim: {
    speed: number; // multiplier (1 = normal)
    particles: boolean;
    glows: boolean;
    buttonScale: number;
  };
}

export const THEMES: Record<ThemeId, AppTheme> = {
  // ==================== DEEP FOREST (default) ====================
  forest: {
    id: "forest",
    label: "Deep Forest",
    emoji: "🌲",
    description: "Dark greens and earthy tones",

    primary: "#4CAF50",
    primaryLight: "#81C784",
    primaryDark: "#2E7D32",
    secondary: "#8BC34A",
    accent: "#FFC107",
    accentLight: "#FFD54F",

    background: "#0D1B0E",
    surface: "#1A2E1B",
    card: "#1E3320",
    cardLight: "#243D26",

    text: "#F1F8E9",
    textSecondary: "#A5D6A7",
    textMuted: "#6A9E6C",

    mapWater: "#1a3d5c",
    mapTerrain: "#2a4a2c",
    mapRoad: "#3d6b3e",
    mapPark: "#355e38",

    gymMarker: "#FF8F00",
    gymGlow: "rgba(255,143,0,0.3)",

    border: "#2E4A2F",
    tabBar: "#0A1A0B",
    tabActive: "#4CAF50",
    overlay: "rgba(0,0,0,0.7)",
    xpBar: "#FFC107",

    success: "#66BB6A",
    warning: "#FFA726",
    error: "#EF5350",

    anim: { speed: 1, particles: true, glows: true, buttonScale: 1.05 },
  },

  // ==================== OCEAN DEPTHS ====================
  ocean: {
    id: "ocean",
    label: "Ocean Depths",
    emoji: "🌊",
    description: "Cool blues and aquatic vibes",

    primary: "#29B6F6",
    primaryLight: "#81D4FA",
    primaryDark: "#0277BD",
    secondary: "#26C6DA",
    accent: "#FFB74D",
    accentLight: "#FFE0B2",

    background: "#0A1929",
    surface: "#132F4C",
    card: "#173A5E",
    cardLight: "#1E4976",

    text: "#E3F2FD",
    textSecondary: "#90CAF9",
    textMuted: "#5C8DB8",

    mapWater: "#0D2847",
    mapTerrain: "#1A3652",
    mapRoad: "#2A5070",
    mapPark: "#1E4D40",

    gymMarker: "#FF7043",
    gymGlow: "rgba(255,112,67,0.3)",

    border: "#1E4976",
    tabBar: "#071326",
    tabActive: "#29B6F6",
    overlay: "rgba(0,0,0,0.75)",
    xpBar: "#FFB74D",

    success: "#66BB6A",
    warning: "#FFB74D",
    error: "#EF5350",

    anim: { speed: 0.9, particles: true, glows: true, buttonScale: 1.03 },
  },

  // ==================== SAKURA BLOOM ====================
  sakura: {
    id: "sakura",
    label: "Sakura Bloom",
    emoji: "🌸",
    description: "Warm pinks and cherry blossom hues",

    primary: "#F06292",
    primaryLight: "#F8BBD0",
    primaryDark: "#C2185B",
    secondary: "#CE93D8",
    accent: "#FFD54F",
    accentLight: "#FFF9C4",

    background: "#1A0A14",
    surface: "#2D1526",
    card: "#3A1A30",
    cardLight: "#4A2040",

    text: "#FCE4EC",
    textSecondary: "#F8BBD0",
    textMuted: "#A06080",

    mapWater: "#2A1B3D",
    mapTerrain: "#2D1526",
    mapRoad: "#4A2D50",
    mapPark: "#2D3A20",

    gymMarker: "#FFD54F",
    gymGlow: "rgba(255,213,79,0.3)",

    border: "#4A2040",
    tabBar: "#120812",
    tabActive: "#F06292",
    overlay: "rgba(0,0,0,0.7)",
    xpBar: "#FFD54F",

    success: "#81C784",
    warning: "#FFB74D",
    error: "#EF5350",

    anim: { speed: 1.1, particles: true, glows: true, buttonScale: 1.08 },
  },
};

/** Get theme or fallback to forest */
export function getTheme(id: ThemeId | null): AppTheme {
  return THEMES[id ?? "forest"] ?? THEMES.forest;
}
