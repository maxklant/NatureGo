// ==========================================
// Nature GO — Social Store (Zustand)
// ==========================================
import { create } from "zustand";
import { Club, Friend, Team } from "../constants/types";
import { getSocialProfile, saveSocialProfile } from "../services/storage";

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

interface SocialState {
  team: Team | null;
  friends: Friend[];
  clubs: Club[];
  initialized: boolean;

  initialize: () => Promise<void>;
  setTeam: (team: Team) => void;
  addFriend: (name: string) => void;
  removeFriend: (friendId: string) => void;
  joinClub: (name: string) => void;
  leaveClub: (clubId: string) => void;
}

export const useSocialStore = create<SocialState>((set, get) => ({
  team: null,
  friends: [],
  clubs: [],
  initialized: false,

  initialize: async () => {
    if (get().initialized) return;
    const profile = await getSocialProfile();
    if (profile) {
      set({
        team: profile.team,
        friends: profile.friends,
        clubs: profile.clubs,
        initialized: true,
      });
    } else {
      set({ initialized: true });
    }
  },

  setTeam: (team: Team) => {
    set({ team });
    const { friends, clubs } = get();
    saveSocialProfile({ team, friends, clubs });
  },

  addFriend: (name: string) => {
    const { team, friends, clubs } = get();
    const friend: Friend = {
      id: generateId(),
      name,
      avatar: "🌿",
      addedAt: new Date().toISOString(),
    };
    const updated = [...friends, friend];
    set({ friends: updated });
    saveSocialProfile({ team, friends: updated, clubs });
  },

  removeFriend: (friendId: string) => {
    const { team, friends, clubs } = get();
    const updated = friends.filter((f) => f.id !== friendId);
    set({ friends: updated });
    saveSocialProfile({ team, friends: updated, clubs });
  },

  joinClub: (name: string) => {
    const { team, friends, clubs } = get();
    const club: Club = {
      id: generateId(),
      name,
      memberCount: Math.floor(Math.random() * 50) + 1,
      joinedAt: new Date().toISOString(),
    };
    const updated = [...clubs, club];
    set({ clubs: updated });
    saveSocialProfile({ team, friends, clubs: updated });
  },

  leaveClub: (clubId: string) => {
    const { team, friends, clubs } = get();
    const updated = clubs.filter((c) => c.id !== clubId);
    set({ clubs: updated });
    saveSocialProfile({ team, friends, clubs: updated });
  },
}));
