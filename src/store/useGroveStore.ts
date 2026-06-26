// ==========================================
// Nature GO — Grove Store (Zustand)
// Walking sapling evolution system
// ==========================================
import { create } from "zustand";
import { GAME } from "../constants/game";
import { GrowthSlot } from "../constants/types";
import { SPECIMENS_MAP } from "../data/specimens";
import * as storage from "../services/storage";

interface GroveState {
  slots: GrowthSlot[];

  // Setup
  loadSlots: () => Promise<void>;

  // Adding / planting
  addSlot: (
    specimenId: number,
  ) => Promise<{ success: boolean; reason?: string }>;
  removeSlot: (slotId: string) => Promise<void>;

  // Progress
  updateWalkedKm: (deltaKm: number) => Promise<void>;

  // Evolving
  evolveSlot: (slotId: string) => Promise<number | null>; // returns targetSpecimenId

  // Mark reveal shown
  markShown: (slotId: string) => Promise<void>;

  // Computed
  activeCount: () => number;
  grownCount: () => number;
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export const useGroveStore = create<GroveState>((set, get) => ({
  slots: [],

  loadSlots: async () => {
    try {
      const slots = await storage.getGrowthSlots();
      set({ slots });
    } catch {
      set({ slots: [] });
    }
  },

  addSlot: async (specimenId: number) => {
    const { slots } = get();
    const specimen = SPECIMENS_MAP[specimenId];

    if (!specimen) return { success: false, reason: "Unknown specimen" };
    if (!specimen.evolvesTo)
      return { success: false, reason: "This species cannot evolve further" };

    // Check active limit
    const activeSlots = slots.filter((s) => !s.isGrown);
    if (activeSlots.length >= GAME.MAX_GROVE_ACTIVE) {
      return {
        success: false,
        reason: `Can only grow ${GAME.MAX_GROVE_ACTIVE} species at once`,
      };
    }

    // Check total limit
    if (slots.length >= GAME.MAX_GROVE_SLOTS) {
      return { success: false, reason: "Grove is full" };
    }

    // Already in grove?
    if (slots.some((s) => s.specimenId === specimenId && !s.isGrown)) {
      return { success: false, reason: "Already growing this species" };
    }

    const rarity = specimen.rarity;
    const requiredKm = GAME.EVOLVE_KM[rarity];

    const newSlot: GrowthSlot = {
      id: generateId(),
      specimenId,
      targetSpecimenId: specimen.evolvesTo,
      requiredKm,
      walkedKm: 0,
      isGrown: false,
      isShown: false,
      plantedAt: new Date().toISOString(),
    };

    const updated = [...slots, newSlot];
    await storage.saveGrowthSlots(updated);
    set({ slots: updated });
    return { success: true };
  },

  removeSlot: async (slotId: string) => {
    const updated = get().slots.filter((s) => s.id !== slotId);
    await storage.saveGrowthSlots(updated);
    set({ slots: updated });
  },

  updateWalkedKm: async (deltaKm: number) => {
    if (deltaKm <= 0) return;
    const updated = get().slots.map((slot) => {
      if (slot.isGrown) return slot;
      const newKm = Math.min(slot.walkedKm + deltaKm, slot.requiredKm);
      const isGrown = newKm >= slot.requiredKm;
      return { ...slot, walkedKm: newKm, isGrown };
    });
    set({ slots: updated });
    try {
      await storage.saveGrowthSlots(updated);
    } catch {
      // in-memory update already applied
    }
  },

  evolveSlot: async (slotId: string) => {
    const slot = get().slots.find((s) => s.id === slotId);
    if (!slot || !slot.isGrown) return null;

    // Remove the slot (evolution complete)
    const updated = get().slots.filter((s) => s.id !== slotId);
    await storage.saveGrowthSlots(updated);
    set({ slots: updated });

    return slot.targetSpecimenId;
  },

  markShown: async (slotId: string) => {
    const updated = get().slots.map((s) =>
      s.id === slotId ? { ...s, isShown: true } : s,
    );
    await storage.saveGrowthSlots(updated);
    set({ slots: updated });
  },

  activeCount: () => get().slots.filter((s) => !s.isGrown).length,
  grownCount: () => get().slots.filter((s) => s.isGrown).length,
}));
