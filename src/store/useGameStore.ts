// ==========================================
// Nature GO — Game Store (Zustand)
// ==========================================
import { create } from "zustand";
import { GAME } from "../constants/game";
import { Collection, Rarity, Spawn } from "../constants/types";
import { SPECIMENS_BY_RARITY } from "../data/specimens";
import * as storage from "../services/storage";

interface GameState {
  collections: Collection[];
  spawns: Spawn[];

  // Actions
  loadCollections: () => Promise<void>;
  addCollection: (
    specimenId: number,
    lat: number,
    lng: number,
    photoUri?: string | null,
    apiImageUrl?: string | null,
  ) => Promise<void>;
  removePhoto: (collectionId: string) => Promise<void>;
  setSpawns: (spawns: Spawn[]) => void;
  clearSpawns: () => void;
  getCollectionCount: (specimenId: number) => number;
  hasCollected: (specimenId: number) => boolean;
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export const useGameStore = create<GameState>((set, get) => ({
  collections: [],
  spawns: [],

  loadCollections: async () => {
    try {
      const collections = await storage.getCollections();
      set({ collections });
    } catch {
      set({ collections: [] });
    }
  },

  addCollection: async (
    specimenId: number,
    lat: number,
    lng: number,
    photoUri?: string | null,
    apiImageUrl?: string | null,
  ) => {
    const collection: Collection = {
      id: generateId(),
      specimenId,
      lat,
      lng,
      collectedAt: new Date().toISOString(),
      photoUri: photoUri ?? null,
      apiImageUrl: apiImageUrl ?? null,
    };
    const updated = [...get().collections, collection];
    await storage.saveCollections(updated);
    set({ collections: updated });
  },

  removePhoto: async (collectionId: string) => {
    const updated = get().collections.map((c) =>
      c.id === collectionId ? { ...c, photoUri: null } : c,
    );
    await storage.saveCollections(updated);
    set({ collections: updated });
  },

  setSpawns: (spawns: Spawn[]) => set({ spawns }),
  clearSpawns: () => set({ spawns: [] }),

  getCollectionCount: (specimenId: number) =>
    get().collections.filter((c) => c.specimenId === specimenId).length,

  hasCollected: (specimenId: number) =>
    get().collections.some((c) => c.specimenId === specimenId),
}));

// ==========================================
// Spawn algorithm (pure function)
// ==========================================
export function generateSpawns(lat: number, lng: number): Spawn[] {
  const spawns: Spawn[] = [];
  const radiusDeg = GAME.SPAWN_RADIUS_M / 111_000;

  const now = new Date();
  const minute = now.getMinutes();
  const second = now.getSeconds();
  const r1 = Math.floor(Math.random() * 100);
  const r2 = Math.floor(Math.random() * 100);
  const isLegendary =
    r1 % 2 === 0 && r2 % 2 === 0 && (minute + second) % 2 !== 0;

  const distribution: Rarity[] = isLegendary
    ? ["C", "C", "C", "C", "C", "U", "U", "U", "R", "L"]
    : ["C", "C", "C", "C", "C", "C", "U", "U", "U", "R"];

  for (const rarity of distribution) {
    const pool = SPECIMENS_BY_RARITY[rarity];
    if (!pool.length) continue;
    const specimen = pool[Math.floor(Math.random() * pool.length)];
    const spawnLat = lat + (Math.random() * 2 - 1) * radiusDeg;
    const spawnLng =
      lng +
      ((Math.random() * 2 - 1) * radiusDeg) / Math.cos((lat * Math.PI) / 180);

    spawns.push({
      id: generateId(),
      specimenId: specimen.id,
      lat: spawnLat,
      lng: spawnLng,
      spawnedAt: Date.now(),
    });
  }

  return spawns;
}
