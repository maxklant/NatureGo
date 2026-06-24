// ==========================================
// Nature GO — Move Pool for Plantomons
// Fast moves: quick damage, gain energy
// Charged moves: powerful, cost energy
// ==========================================
import { Kingdom } from "../constants/types";

export type MoveCategory = "fast" | "charged";

export interface PlantMove {
  id: number;
  name: string;
  category: MoveCategory;
  power: number;
  /** Energy gained (fast) or energy cost (charged) */
  energy: number;
  /** Cooldown in ms (fast moves only) */
  cooldownMs: number;
  kingdom: Kingdom | "both"; // tree, plant or universal
}

export const FAST_MOVES: PlantMove[] = [
  {
    id: 1,
    name: "Vine Whip",
    category: "fast",
    power: 7,
    energy: 8,
    cooldownMs: 600,
    kingdom: "Plant",
  },
  {
    id: 2,
    name: "Branch Slash",
    category: "fast",
    power: 8,
    energy: 7,
    cooldownMs: 700,
    kingdom: "Tree",
  },
  {
    id: 3,
    name: "Thorn Jab",
    category: "fast",
    power: 6,
    energy: 10,
    cooldownMs: 500,
    kingdom: "Plant",
  },
  {
    id: 4,
    name: "Root Strike",
    category: "fast",
    power: 9,
    energy: 6,
    cooldownMs: 800,
    kingdom: "Tree",
  },
  {
    id: 5,
    name: "Leaf Blade",
    category: "fast",
    power: 7,
    energy: 9,
    cooldownMs: 550,
    kingdom: "both",
  },
  {
    id: 6,
    name: "Petal Slap",
    category: "fast",
    power: 5,
    energy: 11,
    cooldownMs: 450,
    kingdom: "Plant",
  },
  {
    id: 7,
    name: "Bark Slam",
    category: "fast",
    power: 10,
    energy: 5,
    cooldownMs: 900,
    kingdom: "Tree",
  },
  {
    id: 8,
    name: "Seed Shot",
    category: "fast",
    power: 6,
    energy: 9,
    cooldownMs: 500,
    kingdom: "both",
  },
  {
    id: 9,
    name: "Needle Poke",
    category: "fast",
    power: 5,
    energy: 12,
    cooldownMs: 400,
    kingdom: "Tree",
  },
  {
    id: 10,
    name: "Stem Whack",
    category: "fast",
    power: 8,
    energy: 7,
    cooldownMs: 650,
    kingdom: "Plant",
  },
];

export const CHARGED_MOVES: PlantMove[] = [
  {
    id: 101,
    name: "Solar Beam",
    category: "charged",
    power: 80,
    energy: 100,
    cooldownMs: 0,
    kingdom: "both",
  },
  {
    id: 102,
    name: "Root Crush",
    category: "charged",
    power: 60,
    energy: 50,
    cooldownMs: 0,
    kingdom: "Tree",
  },
  {
    id: 103,
    name: "Pollen Burst",
    category: "charged",
    power: 45,
    energy: 35,
    cooldownMs: 0,
    kingdom: "Plant",
  },
  {
    id: 104,
    name: "Timber Slam",
    category: "charged",
    power: 70,
    energy: 75,
    cooldownMs: 0,
    kingdom: "Tree",
  },
  {
    id: 105,
    name: "Sap Drain",
    category: "charged",
    power: 40,
    energy: 30,
    cooldownMs: 0,
    kingdom: "both",
  },
  {
    id: 106,
    name: "Bloom Cannon",
    category: "charged",
    power: 65,
    energy: 60,
    cooldownMs: 0,
    kingdom: "Plant",
  },
  {
    id: 107,
    name: "Ancient Growth",
    category: "charged",
    power: 90,
    energy: 100,
    cooldownMs: 0,
    kingdom: "Tree",
  },
  {
    id: 108,
    name: "Razor Leaf Storm",
    category: "charged",
    power: 55,
    energy: 45,
    cooldownMs: 0,
    kingdom: "both",
  },
  {
    id: 109,
    name: "Spore Cloud",
    category: "charged",
    power: 35,
    energy: 25,
    cooldownMs: 0,
    kingdom: "Plant",
  },
  {
    id: 110,
    name: "Forest Fury",
    category: "charged",
    power: 75,
    energy: 80,
    cooldownMs: 0,
    kingdom: "Tree",
  },
  {
    id: 111,
    name: "Thorn Volley",
    category: "charged",
    power: 50,
    energy: 40,
    cooldownMs: 0,
    kingdom: "Plant",
  },
  {
    id: 112,
    name: "Earthquake Root",
    category: "charged",
    power: 85,
    energy: 90,
    cooldownMs: 0,
    kingdom: "both",
  },
];

/** Pick a random fast move appropriate for the kingdom */
export function pickFastMove(kingdom: Kingdom): PlantMove {
  const pool = FAST_MOVES.filter(
    (m) => m.kingdom === kingdom || m.kingdom === "both",
  );
  return pool[Math.floor(Math.random() * pool.length)];
}

/** Pick a random charged move appropriate for the kingdom */
export function pickChargedMove(kingdom: Kingdom): PlantMove {
  const pool = CHARGED_MOVES.filter(
    (m) => m.kingdom === kingdom || m.kingdom === "both",
  );
  return pool[Math.floor(Math.random() * pool.length)];
}
