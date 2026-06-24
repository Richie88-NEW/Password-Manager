import { useEffect, useMemo, useRef, useState } from 'react';
import { Account, FilterState } from '../types/account';
import { getAccountsMeta, listAccounts } from '@/lib/api/accounts';
import { ApiError } from '@/lib/api/client';
import { useVaultStore } from '@/store/vault';

export const useAccounts = () => {
  const token = useVaultStore(s => s.token);
  const clearSession = useVaultStore(s => s.clearSession);
  const [filter, setFilter] = useState<FilterState>({
    keyword: '',
    category: '',
    status: '',
    platform: '',
    tags: []
  });

  const [accounts, setAccounts] = useState<Account[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [reloadSeq, setReloadSeq] = useState(0);
  const [options, setOptions] = useState({
    categories: [] as string[],
    platforms: [] as string[],
    tags: [] as string[],
    statuses: [] as string[]
  });
  const [loading, setLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    let mounted = true;
    if (!token) {
      setAccounts([]);
      setTotalCount(0);
      setOptions({ categories: [], platforms: [], tags: [], statuses: [] });
      return;
    }
    getAccountsMeta(token)
      .then(meta => {
        if (!mounted) return;
        setTotalCount(meta.totalCount);
        setOptions({
          categories: meta.categories,
          platforms: meta.platforms,
          tags: meta.tags,
          statuses: meta.statuses
        });
      })
      .catch(e => {
        if (e instanceof ApiError && e.status === 401) {
          clearSession('账号库已锁定，请重新输入主密码。');
        }
      });
    return () => {
      mounted = false;
    };
  }, [token, reloadSeq, clearSession]);

  useEffect(() => {
    if (!token) return;
    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;
    setLoading(true);
    listAccounts(token, filter, ac.signal)
      .then(r => {
        setAccounts(r.accounts);
      })
      .catch(e => {
        if (e instanceof ApiError && e.status === 401) {
          clearSession('账号库已锁定，请重新输入主密码。');
        }
      })
      .finally(() => setLoading(false));
  }, [token, filter, reloadSeq, clearSession]);

  const canSearch = Boolean(token);
  const searchedCount = useMemo(() => accounts.length, [accounts.length]);

  const updateFilter = (updates: Partial<FilterState>) => {
    setFilter(prev => ({ ...prev, ...updates }));
  };

  return {
    accounts,
    filter,
    updateFilter,
    options,
    totalCount,
    searchedCount,
    canSearch,
    loading,
    reload: () => setReloadSeq(x => x + 1)
  };
};
