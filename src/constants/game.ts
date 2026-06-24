// ==========================================
// Nature GO — Game Constants
// ==========================================

export const GAME = {
  // Spawn
  SPAWN_INTERVAL_MS: 60_000,
  SPAWN_COUNT: 10,
  SPAWN_RADIUS_M: 300,

  // Proximity — tighter for more immersive gameplay
  INTERACTION_RADIUS_M: 50,

  // Visible tree radius (nearby real trees)
  TREE_VISIBLE_RADIUS_M: 100,
  MAX_VISIBLE_SPAWNS: 15,

  // Random spawn chance (20%) — extra random plants/trees each refresh
  RANDOM_SPAWN_CHANCE: 0.2,
  RANDOM_SPAWN_MAX: 3, // max random spawns per tick
  // Rarity weights for random spawns (lower % for rarer specimens)
  RANDOM_SPAWN_RARITY: {
    C: 0.65, // 65% Common
    U: 0.87, // 22% Uncommon (cumulative 87%)
    R: 0.97, // 10% Rare    (cumulative 97%)
    L: 1.0, //  3% Legendary
  } as const,

  // Gyms
  GYM_VISIBLE_RADIUS_M: 2000,
  GYM_INTERACTION_RADIUS_M: 100,
  XP_GYM_WIN: 50,
  XP_GYM_LOSE: 10,
  XP_EVOLVE_CHARACTER: 300,

  // Team challenges
  CHALLENGE_DAILY_TARGET: 5,
  CHALLENGE_WEEKLY_TARGET: 25,
  CHALLENGE_MONTHLY_TARGET: 100,
  CHALLENGE_DAILY_XP: 100,
  CHALLENGE_WEEKLY_XP: 500,
  CHALLENGE_MONTHLY_XP: 2000,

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

  // Catch mini-game — taps required by rarity
  TRIM_TAPS: {
    C: 5,
    U: 8,
    R: 12,
    L: 18,
  } as const,

  // Catch mini-game — time limit in seconds by rarity
  TRIM_TIME_S: {
    C: 10,
    U: 12,
    R: 14,
    L: 16,
  } as const,

  // QTE events per catch by rarity
  QTE_COUNT: {
    C: 1,
    U: 2,
    R: 3,
    L: 4,
  } as const,

  // QTE reaction window in ms
  QTE_WINDOW_MS: 1500,

  // Bonsai Egg system
  EGG_KM_REQUIRED: { C: 1, U: 2, R: 4, L: 8 } as const,
  MAX_EGGS: 3,

  // PlantNet scan
  SCAN_CONFIDENCE_THRESHOLD: 0.1,

  // GPS
  GPS_UPDATE_INTERVAL_MS: 2000,

  // Compass movement threshold (ms) — freeze compass when stationary
  COMPASS_MOVE_THRESHOLD_MS: 500,
  // Min distance (km) to count as "moving"
  COMPASS_MOVE_MIN_KM: 0.005,
} as const;
