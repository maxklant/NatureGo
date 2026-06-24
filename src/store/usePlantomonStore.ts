// ==========================================
// Nature GO — Plantomon Store (Zustand)
// Candy system + evolution + Plantomon management
// ==========================================
import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { Plantomon, Rarity } from "../constants/types";
import { pickChargedMove, pickFastMove } from "../data/moves";
import { SPECIMENS_MAP } from "../data/specimens";

const STORAGE_KEY = "@naturego_plantomon";

// ---- Base stats by rarity ----
const BASE_STATS: Record<Rarity, { atk: number; def: number; sta: number }> = {
  C: { atk: 80, def: 80, sta: 100 },
  U: { atk: 110, def: 100, sta: 120 },
  R: { atk: 140, def: 130, sta: 150 },
  L: { atk: 180, def: 170, sta: 200 },
};

// ---- Candy cost to evolve ----
const EVOLVE_CANDY_COST: Record<Rarity, number> = {
  C: 25,
  U: 50,
  R: 100,
  L: 0, // legendaries are final
};

// ---- Candy gained per catch by rarity ----
const CANDY_PER_CATCH: Record<Rarity, number> = {
  C: 3,
  U: 5,
  R: 10,
  L: 25,
};

/** Calculate CP from stats */
function calculateCP(atk: number, def: number, sta: number): number {
  return Math.max(10, Math.floor((atk * Math.sqrt(def) * Math.sqrt(sta)) / 10));
}

/** Generate random IV (0-15) */
function randomIV(): number {
  return Math.floor(Math.random() * 16);
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

// ---- Store interface ----
interface PlantomonState {
  plantomons: Plantomon[];
  /** Key = seedFamilyId, value = candy count */
  candies: Record<number, number>;
  /** Set of caught spawn IDs (for removing from map) */
  caughtSpawnIds: string[];
  initialized: boolean;

  initialize: () => Promise<void>;

  /** Add candies when catching a specimen */
  addCandyForCatch: (specimenId: number) => number; // returns candy gained

  /** Get candy count for a seed family */
  getCandyCount: (seedFamilyId: number) => number;

  /** Get candy cost to evolve a specimen */
  getEvolveCost: (specimenId: number) => number;

  /** Can this specimen be evolved into a Plantomon? */
  canEvolve: (specimenId: number) => boolean;

  /** Evolve a collected specimen into a Plantomon */
  evolve: (specimenId: number) => Plantomon | null;

  /** Mark a spawn as caught (for map removal) */
  markSpawnCaught: (spawnId: string) => void;

  /** Check if a spawn was caught */
  isSpawnCaught: (spawnId: string) => boolean;

  /** Heal a Plantomon to full HP */
  healPlantomon: (plantomonId: string) => void;

  /** Update Plantomon HP after battle */
  updatePlantomonHp: (plantomonId: string, newHp: number) => void;
}

async function persist(
  plantomons: Plantomon[],
  candies: Record<number, number>,
  caughtSpawnIds: string[],
) {
  try {
    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ plantomons, candies, caughtSpawnIds }),
    );
  } catch {
    // ignore
  }
}

export const usePlantomonStore = create<PlantomonState>((set, get) => ({
  plantomons: [],
  candies: {},
  caughtSpawnIds: [],
  initialized: false,

  initialize: async () => {
    if (get().initialized) return;
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        set({
          plantomons: parsed.plantomons ?? [],
          candies: parsed.candies ?? {},
          caughtSpawnIds: parsed.caughtSpawnIds ?? [],
          initialized: true,
        });
        return;
      }
    } catch {
      // corrupt
    }
    set({ initialized: true });
  },

  addCandyForCatch: (specimenId: number) => {
    const specimen = SPECIMENS_MAP[specimenId];
    if (!specimen) return 0;
    const amount = CANDY_PER_CATCH[specimen.rarity];
    const candies = { ...get().candies };
    candies[specimen.seedFamilyId] =
      (candies[specimen.seedFamilyId] ?? 0) + amount;
    set({ candies });
    persist(get().plantomons, candies, get().caughtSpawnIds);
    return amount;
  },

  getCandyCount: (seedFamilyId: number) => {
    return get().candies[seedFamilyId] ?? 0;
  },

  getEvolveCost: (specimenId: number) => {
    const specimen = SPECIMENS_MAP[specimenId];
    if (!specimen) return 999;
    return EVOLVE_CANDY_COST[specimen.rarity];
  },

  canEvolve: (specimenId: number) => {
    const specimen = SPECIMENS_MAP[specimenId];
    if (!specimen) return false;
    if (!specimen.evolvesTo) return false; // final form can't evolve
    const cost = EVOLVE_CANDY_COST[specimen.rarity];
    const available = get().candies[specimen.seedFamilyId] ?? 0;
    return available >= cost;
  },

  evolve: (specimenId: number) => {
    const specimen = SPECIMENS_MAP[specimenId];
    if (!specimen || !specimen.evolvesTo) return null;

    const cost = EVOLVE_CANDY_COST[specimen.rarity];
    const candies = { ...get().candies };
    const available = candies[specimen.seedFamilyId] ?? 0;
    if (available < cost) return null;

    // Spend candies
    candies[specimen.seedFamilyId] = available - cost;

    // Get the evolved specimen
    const evolved = SPECIMENS_MAP[specimen.evolvesTo];
    if (!evolved) return null;

    // Generate IVs and stats
    const atkIV = randomIV();
    const defIV = randomIV();
    const staIV = randomIV();
    const base = BASE_STATS[evolved.rarity];
    const atk = base.atk + atkIV;
    const def = base.def + defIV;
    const sta = base.sta + staIV;
    const cp = calculateCP(atk, def, sta);
    const maxHp = sta; // HP = stamina stat

    // Pick moves based on kingdom
    const fastMove = pickFastMove(evolved.kingdom);
    const chargedMove = pickChargedMove(evolved.kingdom);

    const plantomon: Plantomon = {
      id: generateId(),
      specimenId: evolved.id,
      name: evolved.name,
      kingdom: evolved.kingdom,
      rarity: evolved.rarity,
      cp,
      atk,
      def,
      sta,
      atkIV,
      defIV,
      staIV,
      currentHp: maxHp,
      maxHp,
      fastMoveId: fastMove.id,
      chargedMoveId: chargedMove.id,
      evolvedAt: new Date().toISOString(),
    };

    const plantomons = [...get().plantomons, plantomon];
    set({ plantomons, candies });
    persist(plantomons, candies, get().caughtSpawnIds);
    return plantomon;
  },

  markSpawnCaught: (spawnId: string) => {
    const caughtSpawnIds = [...get().caughtSpawnIds, spawnId];
    // Keep at most 5000 old entries to avoid unbounded growth
    const trimmed = caughtSpawnIds.slice(-5000);
    set({ caughtSpawnIds: trimmed });
    persist(get().plantomons, get().candies, trimmed);
  },

  isSpawnCaught: (spawnId: string) => {
    return get().caughtSpawnIds.includes(spawnId);
  },

  healPlantomon: (plantomonId: string) => {
    const plantomons = get().plantomons.map((p) =>
      p.id === plantomonId ? { ...p, currentHp: p.maxHp } : p,
    );
    set({ plantomons });
    persist(plantomons, get().candies, get().caughtSpawnIds);
  },

  updatePlantomonHp: (plantomonId: string, newHp: number) => {
    const plantomons = get().plantomons.map((p) =>
      p.id === plantomonId ? { ...p, currentHp: Math.max(0, newHp) } : p,
    );
    set({ plantomons });
    persist(plantomons, get().candies, get().caughtSpawnIds);
  },
}));
