// ==========================================
// Nature GO — Theme & Font Preferences Store
// ==========================================
import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { AppTheme, ThemeId, getTheme } from "../constants/themes";

const STORAGE_KEY = "@naturego_theme_prefs";

export type FontChoice =
  | "System"
  | "SpaceMono"
  | "Inter"
  | "Poppins"
  | "Nunito"
  | "Raleway"
  | "Montserrat"
  | "Outfit"
  | "SpaceGrotesk"
  | "DMSans"
  | "Cabin";

export const FONT_OPTIONS: { label: string; value: FontChoice }[] = [
  { label: "System Default", value: "System" },
  { label: "Space Mono", value: "SpaceMono" },
  { label: "Inter", value: "Inter" },
  { label: "Poppins", value: "Poppins" },
  { label: "Nunito", value: "Nunito" },
  { label: "Raleway", value: "Raleway" },
  { label: "Montserrat", value: "Montserrat" },
  { label: "Outfit", value: "Outfit" },
  { label: "Space Grotesk", value: "SpaceGrotesk" },
  { label: "DM Sans", value: "DMSans" },
  { label: "Cabin", value: "Cabin" },
];

interface ThemeStoreState {
  themeId: ThemeId;
  font: FontChoice;
  initialized: boolean;

  /** Call once on app boot to hydrate from storage */
  initialize: () => Promise<void>;
  setTheme: (id: ThemeId) => void;
  setFont: (font: FontChoice) => void;

  /** Convenience — returns fully resolved theme object */
  theme: AppTheme;
}

async function persist(themeId: ThemeId, font: FontChoice) {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ themeId, font }));
  } catch {
    // ignore write failure
  }
}

export const useThemeStore = create<ThemeStoreState>((set, get) => ({
  themeId: "forest",
  font: "System",
  initialized: false,
  theme: getTheme("forest"),

  initialize: async () => {
    if (get().initialized) return;
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const themeId: ThemeId = parsed.themeId ?? "forest";
        const font: FontChoice = parsed.font ?? "System";
        set({
          themeId,
          font,
          theme: getTheme(themeId),
          initialized: true,
        });
        return;
      }
    } catch {
      // corrupted data — use defaults
    }
    set({ initialized: true });
  },

  setTheme: (id: ThemeId) => {
    set({ themeId: id, theme: getTheme(id) });
    persist(id, get().font);
  },

  setFont: (font: FontChoice) => {
    set({ font });
    persist(get().themeId, font);
  },
}));
