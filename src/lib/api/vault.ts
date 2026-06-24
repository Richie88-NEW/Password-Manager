import { apiRequest } from './client';

export type VaultStatus = {
  initialized: boolean;
  unlocked: boolean;
  createdAt: string | null;
  unlockedAt: string | null;
};

export async function getVaultStatus() {
  return apiRequest<VaultStatus>('/vault/status');
}

export async function initVault(password: string) {
  return apiRequest<{ token: string }>('/vault/init', { method: 'POST', body: { password } });
}

export async function unlockVault(password: string) {
  return apiRequest<{ token: string }>('/vault/unlock', { method: 'POST', body: { password } });
}

export async function lockVault() {
  return apiRequest<{ ok: boolean }>('/vault/lock', { method: 'POST' });
}

