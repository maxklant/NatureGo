// ==========================================
// Nature GO — Utility Functions
// ==========================================

/** Haversine distance between two coordinates in meters */
export function distanceMeters(
  lat1: number, lng1: number,
  lat2: number, lng2: number
): number {
  const R = 6371000; // Earth radius in meters
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/** Random integer in [min, max] inclusive */
export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/** Random float in [min, max] */
export function randomFloat(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

/** Generate a short unique ID */
export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

/** Format a number as #001, #042, #151 etc. */
export function formatSpecimenNumber(id: number): string {
  return '#' + id.toString().padStart(3, '0');
}

/** Calculate XP needed for a given level */
export function xpForLevel(level: number): number {
  return level * 1000;
}
