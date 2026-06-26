// ==========================================
// Nature GO — Bonsai Egg Store (Zustand)
// ==========================================
import { create } from "zustand";
import { GAME } from "../constants/game";
import { BonsaiEgg, CouponCode, Rarity } from "../constants/types";
import {
    getBonsaiEggs,
    getCoupons,
    saveBonsaiEggs,
    saveCoupons,
} from "../services/storage";

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function generateCouponCode(rarity: Rarity): string {
  const prefix = { C: "NGO-C", U: "NGO-U", R: "NGO-R", L: "NGO-L" }[rarity];
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = prefix + "-";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

interface BonsaiState {
  eggs: BonsaiEgg[];
  coupons: CouponCode[];
  initialized: boolean;

  initialize: () => Promise<void>;
  addEgg: (rarity: Rarity) => void;
  updateWalkedKm: (deltaKm: number) => void;
  hatchEgg: (eggId: string) => CouponCode | null;
  forceHatch: (eggId: string) => CouponCode | null;
}

export const useBonsaiStore = create<BonsaiState>((set, get) => ({
  eggs: [],
  coupons: [],
  initialized: false,

  initialize: async () => {
    if (get().initialized) return;
    try {
      const eggs = await getBonsaiEggs();
      const coupons = await getCoupons();
      set({ eggs, coupons, initialized: true });
    } catch {
      set({ initialized: true });
    }
  },

  addEgg: (rarity: Rarity) => {
    const { eggs } = get();
    if (eggs.filter((e) => !e.hatched).length >= GAME.MAX_EGGS) return;

    const newEgg: BonsaiEgg = {
      id: generateId(),
      rarity,
      requiredKm: GAME.EGG_KM_REQUIRED[rarity],
      walkedKm: 0,
      hatched: false,
      couponCode: null,
      createdAt: new Date().toISOString(),
    };

    const updated = [...eggs, newEgg];
    set({ eggs: updated });
    saveBonsaiEggs(updated);
  },

  updateWalkedKm: (deltaKm: number) => {
    const { eggs } = get();
    let changed = false;
    const updated = eggs.map((egg) => {
      if (egg.hatched) return egg;
      changed = true;
      return {
        ...egg,
        walkedKm: Math.min(egg.walkedKm + deltaKm, egg.requiredKm),
      };
    });
    if (changed) {
      set({ eggs: updated });
      saveBonsaiEggs(updated);
    }
  },

  hatchEgg: (eggId: string) => {
    const { eggs, coupons } = get();
    const egg = eggs.find((e) => e.id === eggId);
    if (!egg || egg.hatched || egg.walkedKm < egg.requiredKm) return null;

    const code = generateCouponCode(egg.rarity);
    const coupon: CouponCode = {
      id: generateId(),
      code,
      eggId: egg.id,
      rarity: egg.rarity,
      redeemedAt: new Date().toISOString(),
    };

    const updatedEggs = eggs.map((e) =>
      e.id === eggId ? { ...e, hatched: true, couponCode: code } : e,
    );
    const updatedCoupons = [...coupons, coupon];

    set({ eggs: updatedEggs, coupons: updatedCoupons });
    saveBonsaiEggs(updatedEggs);
    saveCoupons(updatedCoupons);
    return coupon;
  },

  forceHatch: (eggId: string) => {
    const { eggs, coupons } = get();
    const egg = eggs.find((e) => e.id === eggId);
    if (!egg || egg.hatched) return null;

    const code = generateCouponCode(egg.rarity);
    const coupon: CouponCode = {
      id: generateId(),
      code,
      eggId: egg.id,
      rarity: egg.rarity,
      redeemedAt: new Date().toISOString(),
    };

    const updatedEggs = eggs.map((e) =>
      e.id === eggId
        ? { ...e, hatched: true, walkedKm: e.requiredKm, couponCode: code }
        : e,
    );
    const updatedCoupons = [...coupons, coupon];

    set({ eggs: updatedEggs, coupons: updatedCoupons });
    saveBonsaiEggs(updatedEggs);
    saveCoupons(updatedCoupons);
    return coupon;
  },
}));
