// ==========================================
// Nature GO — Core TypeScript Interfaces
// ==========================================

export type Kingdom = "Tree" | "Plant";
export type Rarity = "C" | "U" | "R" | "L"; // Common, Uncommon, Rare, Legendary
export type Team = "Plant" | "Tree";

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
  /** URI of the user's scanned photo (optional, can be removed for storage) */
  photoUri?: string | null;
  /** Image URL from PlantNet API */
  apiImageUrl?: string | null;
}

// GrowthSlot replaces SeedPod — plant a caught specimen, walk to evolve it
export interface GrowthSlot {
  id: string;
  specimenId: number;
  targetSpecimenId: number;
  requiredKm: number;
  walkedKm: number;
  isGrown: boolean;
  isShown: boolean;
  plantedAt: string;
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

export type ChallengeType = "daily" | "weekly" | "monthly";

export interface MapMarker {
  id: string;
  type: "spawn" | "gym";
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

export interface BonsaiEgg {
  id: string;
  rarity: Rarity;
  requiredKm: number;
  walkedKm: number;
  hatched: boolean;
  couponCode: string | null;
  createdAt: string;
}

export interface CouponCode {
  id: string;
  code: string;
  eggId: string;
  rarity: Rarity;
  redeemedAt: string;
}

export interface Friend {
  id: string;
  name: string;
  avatar: string;
  addedAt: string;
}

export interface Club {
  id: string;
  name: string;
  memberCount: number;
  joinedAt: string;
}

export interface SocialProfile {
  team: Team | null;
  friends: Friend[];
  clubs: Club[];
}

export interface SeedFamily {
  id: number;
  name: string;
}

// ==========================================
// Plantomon — Evolved battle creatures
// ==========================================
export interface Plantomon {
  id: string;
  specimenId: number;
  name: string;
  nickname?: string;
  kingdom: Kingdom;
  rarity: Rarity;
  /** Combat Power — derived from stats */
  cp: number;
  /** Base + IV stats */
  atk: number;
  def: number;
  sta: number;
  /** Individual Values (0-15) */
  atkIV: number;
  defIV: number;
  staIV: number;
  /** Current HP (for battles) */
  currentHp: number;
  maxHp: number;
  /** Move IDs */
  fastMoveId: number;
  chargedMoveId: number;
  evolvedAt: string;
}

/** Individual values assigned on catch — stored on Collection */
export interface CatchIVs {
  atkIV: number;
  defIV: number;
  staIV: number;
}

/** Battle state for real-time Pokémon GO-style battles */
export interface BattleState {
  playerPlantomon: Plantomon;
  gymName: string;
  gymLevel: number;
  /** Player stats */
  playerHp: number;
  playerMaxHp: number;
  playerEnergy: number;
  /** Gym opponent stats */
  opponentHp: number;
  opponentMaxHp: number;
  opponentAtk: number;
  /** Timer remaining (seconds) */
  timerSeconds: number;
  /** Is battle active? */
  active: boolean;
}
