import { apiRequest } from './client';
import { Account, FilterState } from '@/types/account';

export type AccountsMeta = {
  totalCount: number;
  categories: string[];
  platforms: string[];
  tags: string[];
  statuses: string[];
};

export async function getAccountsMeta(token: string) {
  return apiRequest<AccountsMeta>('/accounts/meta', { token });
}

export async function listAccounts(token: string, filter: FilterState, signal?: AbortSignal) {
  const params = new URLSearchParams();
  if (filter.keyword) params.set('keyword', filter.keyword);
  if (filter.category) params.set('category', filter.category);
  if (filter.status) params.set('status', filter.status);
  if (filter.platform) params.set('platform', filter.platform);
  if (filter.tags.length > 0) params.set('tags', filter.tags.join(','));

  const qs = params.toString();
  const path = qs ? `/accounts?${qs}` : '/accounts';
  return apiRequest<{ accounts: Account[] }>(path, { token, signal });
}

export type CreateAccountInput = Omit<Account, 'id' | 'createdAt' | 'updatedAt'>;

export async function createAccount(token: string, input: CreateAccountInput) {
  return apiRequest<{ account: Account }>('/accounts', { method: 'POST', token, body: input });
}

export async function getAccount(token: string, id: string) {
  return apiRequest<{ account: Account }>(`/accounts/${encodeURIComponent(id)}`, { token });
}

export async function updateAccount(token: string, id: string, input: CreateAccountInput) {
  return apiRequest<{ account: Account }>(`/accounts/${encodeURIComponent(id)}`, { method: 'PUT', token, body: input });
}

export async function reorderAccounts(token: string, ids: string[]) {
  return apiRequest<{ ok: boolean }>('/accounts/reorder', { method: 'POST', token, body: { ids } });
}
