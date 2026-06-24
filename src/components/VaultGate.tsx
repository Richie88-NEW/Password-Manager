import { useEffect, useMemo, useState } from 'react';
import { useVaultStore } from '@/store/vault';

export function VaultGate() {
  const status = useVaultStore(s => s.status);
  const statusLoading = useVaultStore(s => s.statusLoading);
  const statusError = useVaultStore(s => s.statusError);
  const token = useVaultStore(s => s.token);
  const authError = useVaultStore(s => s.authError);
  const fetchStatus = useVaultStore(s => s.fetchStatus);
  const init = useVaultStore(s => s.init);
  const unlock = useVaultStore(s => s.unlock);
  const clearAuthError = useVaultStore(s => s.clearAuthError);

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  useEffect(() => {
    clearAuthError();
  }, [clearAuthError, password, confirm]);

  const initialized = status?.initialized ?? false;
  const needsAuth = !token;

  const mode = useMemo(() => {
    if (statusLoading) return 'loading';
    if (!initialized) return 'init';
    if (needsAuth) return 'unlock';
    return 'ready';
  }, [initialized, needsAuth, statusLoading]);

  if (mode === 'ready') return null;

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white border border-gray-200 rounded-xl shadow-sm p-6">
        <h1 className="text-xl font-bold mb-2">账号管理工具</h1>
        <p className="text-sm text-gray-600 mb-6">
          {mode === 'init' ? '首次使用需要设置主密码，用于加密保存你的账号数据。' : '请输入主密码解锁本地账号库。'}
        </p>

        {statusError && (
          <div className="mb-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
            {statusError}
          </div>
        )}
        {authError && (
          <div className="mb-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
            {authError}
          </div>
        )}

        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">主密码</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="至少 6 位"
              autoFocus
            />
          </div>

          {mode === 'init' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">确认主密码</label>
              <input
                type="password"
                value={confirm}
                onChange={e => setConfirm(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="再次输入"
              />
            </div>
          )}

          <button
            type="button"
            className="w-full rounded-lg bg-blue-600 text-white py-2 font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={
              statusLoading ||
              password.length < 6 ||
              (mode === 'init' && (confirm.length < 6 || confirm !== password))
            }
            onClick={() => {
              if (mode === 'init') init(password);
              else unlock(password);
            }}
          >
            {mode === 'init' ? '设置并解锁' : '解锁'}
          </button>

          <div className="text-xs text-gray-500 leading-relaxed">
            主密码不会上传到任何地方。忘记主密码将无法解密已有账号数据。
          </div>
        </div>
      </div>
    </div>
  );
}

