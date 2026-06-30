// ==========================================
// Nature GO — Location Tracking Service
// ==========================================
import * as Location from "expo-location";
import { GAME } from "../constants/game";
import { distanceMeters } from "../utils/helpers";

export interface LocationCoords {
  latitude: number;
  longitude: number;
}

let locationSubscription: Location.LocationSubscription | null = null;
let lastPosition: LocationCoords | null = null;
let totalWalkedKm = 0;

/**
 * Request location permissions and return whether granted.
 */
export async function requestLocationPermission(): Promise<boolean> {
  const { status: foreground } =
    await Location.requestForegroundPermissionsAsync();
  if (foreground !== "granted") {
    return false;
  }
  return true;
}

/**
 * Get current location once, with a timeout to avoid hanging on emulators.
 */
export async function getCurrentLocation(
  timeoutMs = 8000,
): Promise<LocationCoords | null> {
  try {
    const locationPromise = Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });

    const timeoutPromise = new Promise<null>((resolve) =>
      setTimeout(() => {
        console.warn("[Location] getCurrentPosition timed out");
        resolve(null);
      }, timeoutMs),
    );

    const location = await Promise.race([locationPromise, timeoutPromise]);
    if (!location) return null;

    return {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
    };
  } catch (error) {
    console.warn("[Location] Error getting current location:", error);
    return null;
  }
}

/**
 * Start watching location for walking distance tracking.
 * Returns a cleanup function to stop watching.
 */
export function startLocationTracking(
  onLocationUpdate: (coords: LocationCoords, distanceWalkedKm: number) => void,
): () => void {
  // Clean up any existing subscription before starting a new one.
  // This prevents orphaned subscriptions when the Android Activity restarts
  // after the user grants location permission.
  if (locationSubscription) {
    locationSubscription.remove();
    locationSubscription = null;
  }

  totalWalkedKm = 0;
  lastPosition = null;

  const startWatching = async () => {
    try {
      locationSubscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.Balanced,
          timeInterval: GAME.GPS_UPDATE_INTERVAL_MS,
          distanceInterval: 5, // minimum 5m movement to trigger update
        },
        (location) => {
          const newPosition: LocationCoords = {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          };

          if (lastPosition) {
            const distM = distanceMeters(
              lastPosition.latitude,
              lastPosition.longitude,
              newPosition.latitude,
              newPosition.longitude,
            );

            // Ignore unrealistic jumps (> 50m/s ≈ 180km/h — likely GPS glitch)
            const timeDiff = GAME.GPS_UPDATE_INTERVAL_MS / 1000;
            const speedMs = distM / Math.max(timeDiff, 1);
            if (speedMs < 50 && distM > 1) {
              totalWalkedKm += distM / 1000;
            }
          }

          lastPosition = newPosition;
          onLocationUpdate(newPosition, totalWalkedKm);
        },
      );
    } catch (error) {
      console.warn("[Location] Watch error:", error);
    }
  };

  startWatching();

  return () => {
    if (locationSubscription) {
      locationSubscription.remove();
      locationSubscription = null;
    }
  };
}

/**
 * Get the total walked distance in km since tracking started.
 */
export function getWalkedKm(): number {
  return totalWalkedKm;
}

/**
 * Reset walked distance counter.
 */
export function resetWalkedKm(): void {
  totalWalkedKm = 0;
}
