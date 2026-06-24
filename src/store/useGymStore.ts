// ==========================================
// Nature GO — Gym Battle & Team Challenge Store
// ==========================================
import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { Kingdom, Rarity, Team } from "../constants/types";
import { SPECIMENS_MAP } from "../data/specimens";

const STORAGE_KEY = "@naturego_gym";

// ---------- Types ----------

export interface GymCharacter {
  id: string;
  specimenId: number;
  name: string;
  kingdom: Kingdom;
  rarity: Rarity;
  power: number;
  evolvedAt: string;
}

export interface GymBattleResult {
  id: string;
  gymId: string;
  characterId: string;
  won: boolean;
  xpEarned: number;
  battledAt: string;
}

export type ChallengeType = "daily" | "weekly" | "monthly";

export interface TeamChallenge {
  id: string;
  type: ChallengeType;
  title: string;
  description: string;
  target: number;
  progress: number;
  xpReward: number;
  createdAt: string;
  expiresAt: string;
  completed: boolean;
}

// Power by rarity
const RARITY_POWER: Record<Rarity, number> = {
  C: 100,
  U: 250,
  R: 500,
  L: 1000,
};

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

// ---------- Store ----------

interface GymStoreState {
  characters: GymCharacter[];
  battleHistory: GymBattleResult[];
  challenges: TeamChallenge[];
  initialized: boolean;

  initialize: () => Promise<void>;

  /** Evolve a collected specimen into a gym battle character */
  evolveToCharacter: (specimenId: number) => GymCharacter | null;

  /** Battle a gym. Returns result with XP earned. */
  battleGym: (
    gymId: string,
    characterId: string,
    gymLevel: number,
  ) => GymBattleResult | null;

  /** Generate a daily challenge */
  generateDailyChallenge: (team: Team) => void;

  /** Generate a weekly challenge */
  generateWeeklyChallenge: (team: Team) => void;

  /** Generate a monthly challenge */
  generateMonthlyChallenge: (team: Team) => void;

  /** Increment progress on all active challenges of a given type-action */
  incrementChallengeProgress: (amount?: number) => void;

  /** Remove expired challenges */
  cleanupExpired: () => void;
}

async function persistGym(
  characters: GymCharacter[],
  battleHistory: GymBattleResult[],
  challenges: TeamChallenge[],
) {
  try {
    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ characters, battleHistory, challenges }),
    );
  } catch {
    // ignore
  }
}

// ---- Challenge templates ----
const DAILY_CHALLENGES = [
  {
    title: "Catch 5 specimens",
    description: "Catch any 5 specimens today",
    target: 5,
    xpReward: 100,
  },
  {
    title: "Win 2 gym battles",
    description: "Win 2 gym battles today",
    target: 2,
    xpReward: 150,
  },
  {
    title: "Walk 1 km",
    description: "Walk at least 1 km today",
    target: 1,
    xpReward: 80,
  },
];
const WEEKLY_CHALLENGES = [
  {
    title: "Catch 25 specimens",
    description: "Catch 25 specimens this week",
    target: 25,
    xpReward: 500,
  },
  {
    title: "Win 10 gym battles",
    description: "Earn 10 gym victories this week",
    target: 10,
    xpReward: 600,
  },
  {
    title: "Discover 5 new species",
    description: "Find 5 species new to your collection",
    target: 5,
    xpReward: 400,
  },
];
const MONTHLY_CHALLENGES = [
  {
    title: "Catch 100 specimens",
    description: "Catch 100 specimens this month",
    target: 100,
    xpReward: 2000,
  },
  {
    title: "Evolve 10 characters",
    description: "Create 10 gym characters",
    target: 10,
    xpReward: 1500,
  },
  {
    title: "Walk 20 km",
    description: "Walk 20 km this month",
    target: 20,
    xpReward: 1800,
  },
];

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function addHours(h: number): string {
  return new Date(Date.now() + h * 3600_000).toISOString();
}

export const useGymStore = create<GymStoreState>((set, get) => ({
  characters: [],
  battleHistory: [],
  challenges: [],
  initialized: false,

  initialize: async () => {
    if (get().initialized) return;
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        set({
          characters: parsed.characters ?? [],
          battleHistory: parsed.battleHistory ?? [],
          challenges: parsed.challenges ?? [],
          initialized: true,
        });
        return;
      }
    } catch {
      // corrupted
    }
    set({ initialized: true });
  },

  evolveToCharacter: (specimenId: number) => {
    const specimen = SPECIMENS_MAP[specimenId];
    if (!specimen) return null;

    // Don't allow duplicate character for same specimen
    if (get().characters.some((c) => c.specimenId === specimenId)) return null;

    const char: GymCharacter = {
      id: generateId(),
      specimenId,
      name: specimen.name,
      kingdom: specimen.kingdom,
      rarity: specimen.rarity,
      power: RARITY_POWER[specimen.rarity],
      evolvedAt: new Date().toISOString(),
    };

    const characters = [...get().characters, char];
    const { battleHistory, challenges } = get();
    set({ characters });
    persistGym(characters, battleHistory, challenges);
    return char;
  },

  battleGym: (gymId: string, characterId: string, gymLevel: number) => {
    const char = get().characters.find((c) => c.id === characterId);
    if (!char) return null;

    // Battle formula: threshold = min(90, 30 + power/10)
    // Roll 1-100; if roll <= threshold => win
    const threshold = Math.min(90, 30 + char.power / 10);
    // Gym level reduces threshold
    const adjustedThreshold = Math.max(10, threshold - gymLevel * 3);
    const roll = Math.random() * 100;
    const won = roll <= adjustedThreshold;

    const xpEarned = won ? 50 : 10;

    const result: GymBattleResult = {
      id: generateId(),
      gymId,
      characterId,
      won,
      xpEarned,
      battledAt: new Date().toISOString(),
    };

    const battleHistory = [...get().battleHistory.slice(-99), result]; // keep last 100
    const { characters, challenges } = get();
    set({ battleHistory });
    persistGym(characters, battleHistory, challenges);
    return result;
  },

  generateDailyChallenge: (team: Team) => {
    const tmpl = pickRandom(DAILY_CHALLENGES);
    const challenge: TeamChallenge = {
      id: generateId(),
      type: "daily",
      title: `[${team}] ${tmpl.title}`,
      description: tmpl.description,
      target: tmpl.target,
      progress: 0,
      xpReward: tmpl.xpReward,
      createdAt: new Date().toISOString(),
      expiresAt: addHours(24),
      completed: false,
    };
    const challenges = [...get().challenges, challenge];
    const { characters, battleHistory } = get();
    set({ challenges });
    persistGym(characters, battleHistory, challenges);
  },

  generateWeeklyChallenge: (team: Team) => {
    const tmpl = pickRandom(WEEKLY_CHALLENGES);
    const challenge: TeamChallenge = {
      id: generateId(),
      type: "weekly",
      title: `[${team}] ${tmpl.title}`,
      description: tmpl.description,
      target: tmpl.target,
      progress: 0,
      xpReward: tmpl.xpReward,
      createdAt: new Date().toISOString(),
      expiresAt: addHours(24 * 7),
      completed: false,
    };
    const challenges = [...get().challenges, challenge];
    const { characters, battleHistory } = get();
    set({ challenges });
    persistGym(characters, battleHistory, challenges);
  },

  generateMonthlyChallenge: (team: Team) => {
    const tmpl = pickRandom(MONTHLY_CHALLENGES);
    const challenge: TeamChallenge = {
      id: generateId(),
      type: "monthly",
      title: `[${team}] ${tmpl.title}`,
      description: tmpl.description,
      target: tmpl.target,
      progress: 0,
      xpReward: tmpl.xpReward,
      createdAt: new Date().toISOString(),
      expiresAt: addHours(24 * 30),
      completed: false,
    };
    const challenges = [...get().challenges, challenge];
    const { characters, battleHistory } = get();
    set({ challenges });
    persistGym(characters, battleHistory, challenges);
  },

  incrementChallengeProgress: (amount: number = 1) => {
    const { characters, battleHistory } = get();
    const challenges = get().challenges.map((c) => {
      if (c.completed || new Date(c.expiresAt) < new Date()) return c;
      const newProgress = Math.min(c.target, c.progress + amount);
      return {
        ...c,
        progress: newProgress,
        completed: newProgress >= c.target,
      };
    });
    set({ challenges });
    persistGym(characters, battleHistory, challenges);
  },

  cleanupExpired: () => {
    const now = new Date();
    const { characters, battleHistory } = get();
    const challenges = get().challenges.filter(
      (c) => c.completed || new Date(c.expiresAt) > now,
    );
    set({ challenges });
    persistGym(characters, battleHistory, challenges);
  },
}));
