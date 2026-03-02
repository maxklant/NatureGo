// ==========================================
// Nature GO — Core TypeScript Interfaces
// ==========================================

export type Kingdom = "Tree" | "Plant";
export type Rarity = "C" | "U" | "R" | "L"; // Common, Uncommon, Rare, Legendary

export interface User {
  login: string;
  password: string;
  name: string;
  avatar: string;
  registeredAt: string;
  xp: number;
  level: number;
  totalKmWalked: number;
}

export interface Collection {
  id: string;
  specimenId: number;
  lat: number;
  lng: number;
  collectedAt: string;
}

// GrowthSlot replaces SeedPod — plant a caught specimen, walk to evolve it
export interface GrowthSlot {
  id: string;
  specimenId: number;          // current specimen in slot
  targetSpecimenId: number;    // what it evolves into (evolvesTo)
  requiredKm: number;
  walkedKm: number;
  isGrown: boolean;            // reached required km
  isShown: boolean;            // reveal animation played
  plantedAt: string;           // ISO date
}

export interface Spawn {
  id: string;
  specimenId: number;
  lat: number;
  lng: number;
  spawnedAt: number;
}

export interface PlantNetInfo {
  scientificName: string;
  commonNames: string[];
  family: string;
  genus: string;
  imageUrl: string | null;
  confidence: number;
}

export interface MapMarker {
  id: string;
  type: "spawn";
  lat: number;
  lng: number;
  specimenId: number;
  kingdom: Kingdom;
  rarity: Rarity;
}

export interface Habitat {
  id: number;
  name: string;
  color: string;
}

export interface Specimen {
  id: number;
  name: string;
  scientificName?: string;
  kingdom: Kingdom;
  rarity: Rarity;
  description: string;
  habitats: number[];
  seedFamilyId: number;
  evolvesTo: number | null;
}

export interface SeedFamily {
  id: number;
  name: string;
