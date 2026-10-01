"use client";

import { create } from "zustand";
import { User } from "../db/types";
import { getCurrentUser, setCurrentUser, clearCurrentUser, getUsers, updateUser } from "../db/storage";

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, pass: string, keepConnected?: boolean) => Promise<{ success: boolean; error?: string }>;
  switchUser: (userId: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isLoading: true,
  isAuthenticated: false,

  refreshUser: async () => {
    try {
      set({ isLoading: true });
      const user = await getCurrentUser();
      set({
        user,
        isAuthenticated: !!user,
        isLoading: false,
      });
    } catch {
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },

  login: async (email: string, pass: string, keepConnected: boolean = true) => {
    const users = await getUsers();
    const found = users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && (u.password ? u.password === pass : true)
    );

    if (!found) {
      return { success: false, error: "E-mail ou senha incorretos. Use 123 como senha padrão para os usuários de teste." };
    }

    await setCurrentUser(found.id);
    set({ user: found, isAuthenticated: true });
    return { success: true };
  },

  switchUser: async (userId: string) => {
    await setCurrentUser(userId);
    const user = await getCurrentUser();
    set({ user, isAuthenticated: !!user });
  },

  logout: async () => {
    await clearCurrentUser();
    set({ user: null, isAuthenticated: false });
  },

  updateProfile: async (data: Partial<User>) => {
    const currentUser = get().user;
    if (!currentUser) return;
    const updated = await updateUser(currentUser.id, data);
    set({ user: updated });
  },
}));
