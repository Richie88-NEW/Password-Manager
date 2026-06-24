import { create } from 'zustand';
import { ApiError } from '@/lib/api/client';
import { getVaultStatus, initVault, lockVault, unlockVault, VaultStatus } from '@/lib/api/vault';

type VaultState = {
  status: VaultStatus | null;
  statusLoading: boolean;
  statusError: string | null;
  token: string | null;
  authError: string | null;
  fetchStatus: () => Promise<void>;
  init: (password: string) => Promise<void>;
  unlock: (password: string) => Promise<void>;
  lock: () => Promise<void>;
  clearSession: (message?: string) => void;
  clearAuthError: () => void;
};

function errorMessage(err: unknown) {
  if (err instanceof ApiError) return String(err.message || `HTTP ${err.status}`);
  if (err instanceof Error) return err.message;
  return 'Unknown error';
}

export const useVaultStore = create<VaultState>((set, get) => ({
  status: null,
  statusLoading: false,
  statusError: null,
  token: null,
  authError: null,
  fetchStatus: async () => {
    set({ statusLoading: true, statusError: null });
    try {
      const status = await getVaultStatus();
      set({ status, statusLoading: false });
    } catch (e) {
      set({ statusLoading: false, statusError: errorMessage(e) });
    }
  },
  init: async (password: string) => {
    set({ authError: null });
    try {
      const { token } = await initVault(password);
      set({ token });
      await get().fetchStatus();
    } catch (e) {
      set({ authError: errorMessage(e) });
    }
  },
  unlock: async (password: string) => {
    set({ authError: null });
    try {
      const { token } = await unlockVault(password);
      set({ token });
      await get().fetchStatus();
    } catch (e) {
      set({ authError: errorMessage(e) });
    }
  },
  lock: async () => {
    const token = get().token;
    set({ authError: null, token: null });
    try {
      if (token) await lockVault();
      await get().fetchStatus();
    } catch (e) {
      set({ authError: errorMessage(e) });
    }
  },
  clearSession: (message?: string) =>
    set(state => ({
      token: null,
      authError: message || null,
      status: state.status ? { ...state.status, unlocked: false, unlockedAt: null } : state.status
    })),
  clearAuthError: () => set({ authError: null })
}));

if (typeof window !== 'undefined') {
  const w = window as unknown as { __vaultUnauthorizedListenerInstalled?: boolean };
  if (!w.__vaultUnauthorizedListenerInstalled) {
    w.__vaultUnauthorizedListenerInstalled = true;
    window.addEventListener('vault:unauthorized', () => {
      const state = useVaultStore.getState();
      state.clearSession('需要重新解锁（后端已锁定或重启）');
      state.fetchStatus();
    });
  }
}

