import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { getAccount, getAuth, simulateLogin, simulateRegister, logout, isLoggedIn } from "@/services/account";
import type { AccountData, AuthState } from "@/services/account";

interface AccountStoreState {
  account: AccountData | null;
  auth: AuthState | null;
  isLoading: boolean;
  isDemo: boolean;

  load: () => Promise<void>;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (data: { firstName: string; lastName: string; email: string; password: string; confirmPassword: string }) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateProfile: (profile: Partial<AccountData["profile"]>) => Promise<void>;
  refresh: () => Promise<void>;
}

export const useAccountStore = create<AccountStoreState>()(
  persist(
    (set, get) => ({
      account: null,
      auth: null,
      isLoading: false,
      isDemo: false,

      load: async () => {
        set({ isLoading: true });
        try {
          const [account, auth] = await Promise.all([getAccount(), getAuth()]);
          set({ account, auth, isDemo: auth?.token === "demo-token" });
        } catch {
          set({ account: null, auth: null, isDemo: false });
        } finally {
          set({ isLoading: false });
        }
      },

      login: async (email, password) => {
        set({ isLoading: true });
        const result = await simulateLogin(email, password);
        if (result.success) {
          const [account, auth] = await Promise.all([getAccount(), getAuth()]);
          set({ account, auth, isDemo: auth?.token === "demo-token" });
        }
        set({ isLoading: false });
        return { success: result.success, error: result.error };
      },

      register: async (data) => {
        set({ isLoading: true });
        const result = await simulateRegister(data);
        if (result.success) {
          const loginResult = await simulateLogin(data.email, data.password);
          if (loginResult.success) {
            const [account, auth] = await Promise.all([getAccount(), getAuth()]);
            set({ account, auth, isDemo: auth?.token === "demo-token" });
          }
        }
        set({ isLoading: false });
        return { success: result.success, error: result.error };
      },

      logout: async () => {
        await logout();
        set({ account: null, auth: null, isDemo: false });
      },

      updateProfile: async (profile) => {
        const { account } = get();
        if (!account) return;
        // In a real app, this would call the API
        // For now, just update locally
        set({ account: { ...account, profile: { ...account.profile, ...profile } } });
      },

      refresh: async () => {
        const [account, auth] = await Promise.all([getAccount(), getAuth()]);
        set({ account, auth, isDemo: auth?.token === "demo-token" });
      },
    }),
    {
      name: "dh:accountStore",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        // Only persist demo status to restore auth on reload
        isDemo: state.isDemo,
      }),
    },
  ),
);