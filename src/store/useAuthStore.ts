// ==========================================
// Nature GO — Auth Store (Zustand)
// ==========================================
import { create } from "zustand";
import { User } from "../constants/types";
import * as storage from "../services/storage";

interface AuthState {
  user: User | null;
  isLoggedIn: boolean;
  isLoading: boolean;

  // Actions
  initialize: () => Promise<void>;
  login: (username: string, password: string) => Promise<boolean>;
  register: (
    name: string,
    login: string,
    password: string,
    avatar: string,
  ) => Promise<boolean>;
  logout: () => Promise<void>;
  addXp: (amount: number) => Promise<void>;
  addKm: (km: number) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isLoggedIn: false,
  isLoading: true,

  initialize: async () => {
    try {
      const hasSession = await storage.getSession();
      if (hasSession) {
        const user = await storage.getUser();
        if (user) {
          set({ user, isLoggedIn: true, isLoading: false });
          return;
        }
      }
    } catch {
      // AsyncStorage unavailable — treat as logged out
    }
    set({ isLoading: false });
  },

  login: async (username: string, password: string) => {
    const user = await storage.getUser();
    if (user && user.login === username && user.password === password) {
      await storage.setSession(true);
      set({ user, isLoggedIn: true });
      return true;
    }
    return false;
  },

  register: async (
    name: string,
    login: string,
    password: string,
    avatar: string,
  ) => {
    // Clear previous data
    await storage.clearAllData();

    const user: User = {
      login,
      password,
      name,
      avatar,
      registeredAt: new Date().toISOString(),
      xp: 0,
      level: 1,
      totalKmWalked: 0,
    };
    await storage.saveUser(user);
    await storage.setSession(true);
    set({ user, isLoggedIn: true });
    return true;
  },

  logout: async () => {
    await storage.setSession(false);
    set({ user: null, isLoggedIn: false });
  },

  addXp: async (amount: number) => {
    const { user } = get();
    if (!user) return;

    let newXp = user.xp + amount;
    let newLevel = user.level;
    const maxLevel = 40;

    // Level up check
    while (newLevel < maxLevel && newXp >= newLevel * 1000) {
      newXp -= newLevel * 1000;
      newLevel++;
    }

    const updatedUser = { ...user, xp: newXp, level: newLevel };
    await storage.saveUser(updatedUser);
    set({ user: updatedUser });
  },

  addKm: async (km: number) => {
    const { user } = get();
    if (!user || km <= 0) return;
    const updatedUser = {
      ...user,
      totalKmWalked: (user.totalKmWalked ?? 0) + km,
    };
    await storage.saveUser(updatedUser);
    set({ user: updatedUser });
  },
}));
