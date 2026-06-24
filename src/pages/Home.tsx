import React, { useEffect, useMemo, useState } from 'react';
import { useAccounts } from '../hooks/useAccounts';
import { SearchBar } from '../components/SearchBar';
import { FilterPanel } from '../components/FilterPanel';
import { AccountList } from '../components/AccountList';
import { EmptyState } from '../components/EmptyState';
import { VaultGate } from '@/components/VaultGate';
import { useVaultStore } from '@/store/vault';
import { AddAccountModal } from '@/components/AddAccountModal';
import { EditAccountModal } from '@/components/EditAccountModal';
import { Account } from '@/types/account';
import { reorderAccounts } from '@/lib/api/accounts';

export default function Home() {
  const token = useVaultStore(s => s.token);
  const lock = useVaultStore(s => s.lock);
  const { accounts, filter, updateFilter, options, totalCount, searchedCount, reload } = useAccounts();
  const [addOpen, setAddOpen] = useState(false);
  const [selected, setSelected] = useState<Account | null>(null);
  const [ordered, setOrdered] = useState<Account[]>([]);
  const [reorderError, setReorderError] = useState<string | null>(null);

  useEffect(() => {
    setOrdered(accounts);
  }, [accounts]);

  const canReorder = useMemo(() => {
    return (
      !filter.keyword &&
      !filter.category &&
      !filter.status &&
      !filter.platform &&
      (filter.tags?.length || 0) === 0
    );
  }, [filter]);

  if (!token) return <VaultGate />;

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
      {/* 顶部导航/标题区域 */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold text-gray-900">账号管理工具</h1>
            <div className="flex items-center gap-3">
              <div className="text-sm text-gray-500">
                共 <span className="font-semibold text-gray-900">{totalCount}</span> 个账号，当前匹配{' '}
                <span className="font-semibold text-gray-900">{searchedCount}</span> 个
              </div>
              <button
                type="button"
                className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
                onClick={() => setAddOpen(true)}
              >
                新增账号
              </button>
              <button
                type="button"
                className="rounded-lg bg-gray-900 px-3 py-1.5 text-sm text-white hover:bg-gray-800"
                onClick={lock}
              >
                锁定
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* 主内容区 */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row gap-6">
          {/* 左侧筛选面板 */}
          <FilterPanel 
            filter={filter} 
            options={options} 
            onChange={updateFilter} 
          />

          {/* 右侧内容区域 */}
          <div className="flex-1 min-w-0 flex flex-col gap-6">
            {/* 搜索栏 */}
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
              <SearchBar 
                value={filter.keyword} 
                onChange={(keyword) => updateFilter({ keyword })} 
              />
            </div>

            {/* 账号列表或空状态 */}
            <div>
              {reorderError && (
                <div className="mb-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">{reorderError}</div>
              )}
              {ordered.length > 0 ? (
                <AccountList
                  accounts={ordered}
                  onSelect={(a) => setSelected(a)}
                  onReorder={
                    canReorder
                      ? async (ids) => {
                          if (!token) return;
                          setReorderError(null);
                          const byId = new Map(ordered.map(a => [a.id, a]));
                          const next = ids.map(id => byId.get(id)).filter(Boolean) as Account[];
                          setOrdered(next);
                          try {
                            await reorderAccounts(token, ids);
                            reload();
                          } catch (e) {
                            setReorderError(e instanceof Error ? e.message : '排序保存失败');
                            reload();
                          }
                        }
                      : undefined
                  }
                />
              ) : (
                <EmptyState />
              )}
            </div>
          </div>
        </div>
      </main>

      <AddAccountModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onCreated={() => {
          reload();
        }}
        defaultCategory={filter.category || undefined}
        defaultPlatform={filter.platform || undefined}
      />

      <EditAccountModal
        open={Boolean(selected)}
        account={selected}
        onClose={() => setSelected(null)}
        onUpdated={() => {
          reload();
        }}
      />
    </div>
  );
}
