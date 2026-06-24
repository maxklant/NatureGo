// ==========================================
// NatureGo — Real Tree Data Loader
// Reads tiled GeoJSON (from Dutch shapefile), filters by radius,
// and converts matching trees to catchable Spawn objects.
// ==========================================

import { GAME } from "../constants/game";
import { Spawn } from "../constants/types";
import { DEFAULT_SEED_FAMILY_ID, GENUS_TO_SEED_FAMILY } from "./speciesMapping";
import { SPECIMENS } from "./specimens";

// ---- Tiled data shape ----
// Tile key = `${Math.floor(lat*100)}_${Math.floor(lng*100)}` ≈ 1.1 km × 0.7 km cell
// Each entry: [lat4dp, lng4dp, speciesIdx]
interface TreeTileData {
  tiles: Record<string, Array<[number, number, number]>>;
  species: string[]; // index → genus name
}

// Lazy singleton — loaded once per session
let _treeData: TreeTileData | null = null;

function loadTreeData(): TreeTileData {
  if (!_treeData) {
    // Metro bundles JSON natively; 1.4 MB parses in <100 ms on modern hardware
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    _treeData = require("@/assets/data/trees-geo.json") as TreeTileData;
  }
  return _treeData;
}

// ---- Haversine distance (meters) ----
function haversineM(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// ---- Deterministic specimen from position + genus ----
// Same lat/lng always gives the same specimen; feels like a "real" tree.
function selectSpecimen(tLat: number, tLng: number, genus: string) {
  const seedFamilyId = GENUS_TO_SEED_FAMILY[genus] ?? DEFAULT_SEED_FAMILY_ID;
  const candidates = SPECIMENS.filter(
    (s) => s.seedFamilyId === seedFamilyId && s.kingdom === "Tree",
  );
  const pool =
    candidates.length > 0
      ? candidates
      : SPECIMENS.filter((s) => s.kingdom === "Tree" && s.rarity === "C");
  if (pool.length === 0) return SPECIMENS[0];
  // Spread over all stages; use position hash for determinism
  const hash =
    Math.abs(Math.round(tLat * 9973 + tLng * 9967) * 1000) % pool.length;
  return pool[hash];
}

// ---- Public API ----

/**
 * Return up to `limit` Spawn objects for real trees within `radiusM`
 * meters of (lat, lng). Loads tiles lazily on first call.
 * Default: 25m radius, max 10 — very tight proximity spawning.
 */
export function getTreeSpawnsNear(
  lat: number,
  lng: number,
  radiusM: number = 25,
  limit = 10,
): Spawn[] {
  const data = loadTreeData();
  const spawns: { spawn: Spawn; dist: number }[] = [];
  let spawnIdx = 0;

  // Sample a 3×3 grid of tiles around the user (covers ~3.3 km × 2 km)
  const cLat = Math.floor(lat * 100);
  const cLng = Math.floor(lng * 100);

  for (let dlat = -1; dlat <= 1; dlat++) {
    for (let dlng = -1; dlng <= 1; dlng++) {
      const key = `${cLat + dlat}_${cLng + dlng}`;
      const entries = data.tiles[key];
      if (!entries) continue;

      for (const [tLat, tLng, sIdx] of entries) {
        const dist = haversineM(lat, lng, tLat, tLng);
        if (dist > radiusM) continue;

        const genus = data.species[sIdx] ?? "Quercus";
        const specimen = selectSpecimen(tLat, tLng, genus);

        spawns.push({
          spawn: {
            id: `tree_${tLat}_${tLng}_${spawnIdx++}`,
            specimenId: specimen.id,
            lat: tLat,
            lng: tLng,
            spawnedAt: Date.now(),
          },
          dist,
        });
      }
    }
  }

  // Sort by distance, closest first
  spawns.sort((a, b) => a.dist - b.dist);
  return spawns.slice(0, limit).map((s) => s.spawn);
}

/**
 * Generate random fallback spawns when no real trees are nearby.
 * Creates `count` spawns in a circle around the user with weighted
 * rarity distribution from GAME constants: C 65%, U 22%, R 10%, L 3%.
 */
export function generateRandomSpawns(
  lat: number,
  lng: number,
  count: number = 10,
  radiusM: number = 100,
): Spawn[] {
  const spawns: Spawn[] = [];

  for (let i = 0; i < count; i++) {
    // Uniform distribution in a circle using sqrt(random)
    const angle = Math.random() * 2 * Math.PI;
    const distance = Math.sqrt(Math.random()) * radiusM;

    // Convert meters to approximate lat/lng offset
    const dLat = (distance * Math.cos(angle)) / 111320;
    const dLng =
      (distance * Math.sin(angle)) / (111320 * Math.cos((lat * Math.PI) / 180));

    const sLat = lat + dLat;
    const sLng = lng + dLng;

    // Rarity distribution from game constants (lower % for rarer)
    const roll = Math.random();
    let rarity: "C" | "U" | "R" | "L";
    if (roll < GAME.RANDOM_SPAWN_RARITY.C) rarity = "C";
    else if (roll < GAME.RANDOM_SPAWN_RARITY.U) rarity = "U";
    else if (roll < GAME.RANDOM_SPAWN_RARITY.R) rarity = "R";
    else rarity = "L";

    // Alternate between Tree and Plant kingdoms
    const kingdom = i % 2 === 0 ? "Tree" : "Plant";

    // Find a matching specimen
    const candidates = SPECIMENS.filter(
      (s) => s.kingdom === kingdom && s.rarity === rarity,
    );
    const specimen =
      candidates.length > 0
        ? candidates[Math.floor(Math.random() * candidates.length)]
        : SPECIMENS[0];

    spawns.push({
      id: `rand_${sLat.toFixed(6)}_${sLng.toFixed(6)}_${i}`,
      specimenId: specimen.id,
      lat: sLat,
      lng: sLng,
      spawnedAt: Date.now(),
    });
  }

  return spawns;
}

/** Pre-warm the data loader (call once on app mount to avoid first-tap lag). */
export function prewarmTreeData(): void {
  loadTreeData();
}
