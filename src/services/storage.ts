// ==========================================
// Nature GO — AsyncStorage Service Layer
// ==========================================
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
    BonsaiEgg,
    Collection,
    CouponCode,
    GrowthSlot,
    SocialProfile,
    User,
} from "../constants/types";

// Storage Keys
const KEYS = {
  USER: "@naturego_user",
  SESSION: "@naturego_session",
  COLLECTIONS: "@naturego_collections",
  GROWTH_SLOTS: "@naturego_growth_slots",
  BONSAI_EGGS: "@naturego_bonsai_eggs",
  COUPONS: "@naturego_coupons",
  SOCIAL: "@naturego_social",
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
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore write failures — data is in memory even if storage fails
  }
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

// ---- Bonsai Eggs ----

export async function getBonsaiEggs(): Promise<BonsaiEgg[]> {
  return (await getJSON<BonsaiEgg[]>(KEYS.BONSAI_EGGS)) ?? [];
}

export async function saveBonsaiEggs(eggs: BonsaiEgg[]): Promise<void> {
  await setJSON(KEYS.BONSAI_EGGS, eggs);
}

// ---- Coupons ----

export async function getCoupons(): Promise<CouponCode[]> {
  return (await getJSON<CouponCode[]>(KEYS.COUPONS)) ?? [];
}

export async function saveCoupons(coupons: CouponCode[]): Promise<void> {
  await setJSON(KEYS.COUPONS, coupons);
}

// ---- Social ----

export async function getSocialProfile(): Promise<SocialProfile | null> {
  return getJSON<SocialProfile>(KEYS.SOCIAL);
}

export async function saveSocialProfile(profile: SocialProfile): Promise<void> {
  await setJSON(KEYS.SOCIAL, profile);
}

// ---- Full reset ----

export async function clearAllData(): Promise<void> {
  const allKeys = [
    ...Object.values(KEYS),
    "@naturego_plantomon",
    "@naturego_gym",
    "@naturego_theme_prefs",
  ];
  await AsyncStorage.multiRemove(allKeys);
}
