// ==========================================
// Nature GO — Game Constants
// ==========================================

export const GAME = {
  // Spawn
  SPAWN_INTERVAL_MS: 60_000,
  SPAWN_COUNT: 10,
  SPAWN_RADIUS_M: 300,

  // Proximity
  INTERACTION_RADIUS_M: 150,

  // XP awards
  XP_COLLECT: 20,
  XP_SCAN_MULTIPLIER: 1.5, // bonus XP when catching via camera scan
  XP_EVOLVE: 200,

  // XP per level = level * 1000
  XP_PER_LEVEL_MULTIPLIER: 1000,
  MAX_LEVEL: 40,

  // Grove (growth slots)
  MAX_GROVE_ACTIVE: 3, // max simultaneously growing
  MAX_GROVE_SLOTS: 9, // total grove slot capacity

  // Km required to evolve by rarity
  EVOLVE_KM: {
    C: 1,
    U: 3,
    R: 5,
    L: 8,
  } as const,

  // PlantNet scan
  SCAN_CONFIDENCE_THRESHOLD: 0.35,

  // GPS
  GPS_UPDATE_INTERVAL_MS: 5000,
} as const;
