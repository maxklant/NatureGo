// ==========================================
// Nature GO — AsyncStorage Service Layer
// ==========================================
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Collection, GrowthSlot, User } from "../constants/types";

// Storage Keys
const KEYS = {
  USER: "@naturego_user",
  SESSION: "@naturego_session",
  COLLECTIONS: "@naturego_collections",
  GROWTH_SLOTS: "@naturego_growth_slots",
} as const;

// ---- Generic helpers ----

async function getJSON<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

async function setJSON<T>(key: string, value: T): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

// ---- User ----

export async function getUser(): Promise<User | null> {
  return getJSON<User>(KEYS.USER);
}

export async function saveUser(user: User): Promise<void> {
  await setJSON(KEYS.USER, user);
}

export async function clearUser(): Promise<void> {
  await AsyncStorage.removeItem(KEYS.USER);
}

// ---- Session ----

export async function getSession(): Promise<boolean> {
  const raw = await AsyncStorage.getItem(KEYS.SESSION);
  return raw === "true";
}

export async function setSession(active: boolean): Promise<void> {
  await AsyncStorage.setItem(KEYS.SESSION, active ? "true" : "false");
}

// ---- Collections ----

export async function getCollections(): Promise<Collection[]> {
  return (await getJSON<Collection[]>(KEYS.COLLECTIONS)) ?? [];
}

export async function saveCollections(
  collections: Collection[],
): Promise<void> {
  await setJSON(KEYS.COLLECTIONS, collections);
}

// ---- Growth Slots (Grove / sapling system) ----

export async function getGrowthSlots(): Promise<GrowthSlot[]> {
  return (await getJSON<GrowthSlot[]>(KEYS.GROWTH_SLOTS)) ?? [];
}

export async function saveGrowthSlots(slots: GrowthSlot[]): Promise<void> {
  await setJSON(KEYS.GROWTH_SLOTS, slots);
}

// ---- Full reset ----

export async function clearAllData(): Promise<void> {
  await AsyncStorage.multiRemove(Object.values(KEYS));
}
