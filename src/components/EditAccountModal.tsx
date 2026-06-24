import { useEffect, useMemo, useState } from 'react';
import { updateAccount, CreateAccountInput } from '@/lib/api/accounts';
import { Account } from '@/types/account';
import { useVaultStore } from '@/store/vault';
import { Check, Copy, Eye, EyeOff } from 'lucide-react';

type Props = {
  open: boolean;
  account: Account | null;
  onClose: () => void;
  onUpdated: () => void;
};

export function EditAccountModal({ open, account, onClose, onUpdated }: Props) {
  const token = useVaultStore(s => s.token);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);
  const [apiKeyCopied, setApiKeyCopied] = useState(false);

  const [form, setForm] = useState({
    platform: '',
    category: '',
    status: 'active',
    accountName: '',
    username: '',
    email: '',
    password: '',
    apiKey: '',
    tagsText: '',
    notes: ''
  });

  useEffect(() => {
    if (!open || !account) return;
    setError(null);
    setShowPassword(false);
    setShowApiKey(false);
    setApiKeyCopied(false);
    setForm({
      platform: account.platform || '',
      category: account.category || '',
      status: account.status || 'active',
      accountName: account.accountName || '',
      username: account.username || '',
      email: account.email || '',
      password: account.password || '',
      apiKey: account.apiKey || '',
      tagsText: (account.tags || []).join(','),
      notes: account.notes || ''
    });
  }, [account, open]);

  const tags = useMemo(
    () =>
      form.tagsText
        .split(',')
        .map(s => s.trim())
        .filter(Boolean),
    [form.tagsText]
  );

  const canSubmit = Boolean(token && account && form.platform.trim() && form.category.trim() && form.status && !saving);

  if (!open || !account) return null;

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <div className="relative w-full max-w-xl bg-white rounded-xl border border-gray-200 shadow-lg p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold">账号详情</h3>
          <button className="text-gray-500 hover:text-gray-700" onClick={onClose} type="button">
            关闭
          </button>
        </div>

        {error && (
          <div className="mb-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">{error}</div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">平台</label>
            <input
              value={form.platform}
              onChange={e => setForm(v => ({ ...v, platform: e.target.value }))}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="例如 GitHub / Steam"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">分类</label>
            <input
              value={form.category}
              onChange={e => setForm(v => ({ ...v, category: e.target.value }))}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="例如 开发工具 / 金融支付"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">状态</label>
            <select
              value={form.status}
              onChange={e => setForm(v => ({ ...v, status: e.target.value }))}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="active">正常</option>
              <option value="inactive">停用</option>
              <option value="suspended">封禁</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">账号名称</label>
            <input
              value={form.accountName}
              onChange={e => setForm(v => ({ ...v, accountName: e.target.value }))}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="例如 我的主账号"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">用户名</label>
            <input
              value={form.username}
              onChange={e => setForm(v => ({ ...v, username: e.target.value }))}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">邮箱</label>
            <input
              value={form.email}
              onChange={e => setForm(v => ({ ...v, email: e.target.value }))}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">密码</label>
            <div className="relative">
              <input
                value={form.password}
                onChange={e => setForm(v => ({ ...v, password: e.target.value }))}
                type={showPassword ? 'text' : 'password'}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 pr-10 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="button"
                className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-8 h-8 rounded-md hover:bg-gray-100"
                onClick={() => setShowPassword(v => !v)}
                aria-label={showPassword ? '隐藏密码' : '显示密码'}
              >
                {showPassword ? <EyeOff className="w-4 h-4 text-gray-500" /> : <Eye className="w-4 h-4 text-gray-500" />}
              </button>
            </div>
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">API Key</label>
            <div className="relative">
              <input
                value={form.apiKey}
                onChange={e => setForm(v => ({ ...v, apiKey: e.target.value }))}
                type={showApiKey ? 'text' : 'password'}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 pr-20 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <div className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex items-center gap-1">
                <button
                  type="button"
                  className="inline-flex items-center justify-center w-8 h-8 rounded-md hover:bg-gray-100"
                  onClick={() => setShowApiKey(v => !v)}
                  aria-label={showApiKey ? '隐藏API Key' : '显示API Key'}
                >
                  {showApiKey ? <EyeOff className="w-4 h-4 text-gray-500" /> : <Eye className="w-4 h-4 text-gray-500" />}
                </button>
                <button
                  type="button"
                  className="inline-flex items-center justify-center w-8 h-8 rounded-md hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={!form.apiKey}
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(form.apiKey);
                      setApiKeyCopied(true);
                      window.setTimeout(() => setApiKeyCopied(false), 1200);
                    } catch (e) {
                      setError(e instanceof Error ? e.message : '复制失败');
                    }
                  }}
                  aria-label="复制API Key"
                >
                  {apiKeyCopied ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4 text-gray-500" />}
                </button>
              </div>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">标签（逗号分隔）</label>
            <input
              value={form.tagsText}
              onChange={e => setForm(v => ({ ...v, tagsText: e.target.value }))}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="例如 工作,开发,邮箱"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">备注</label>
            <textarea
              value={form.notes}
              onChange={e => setForm(v => ({ ...v, notes: e.target.value }))}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-24"
            />
          </div>
        </div>

        <div className="flex justify-between items-center gap-2 mt-5">
          <div className="text-xs text-gray-500">
            创建时间：{new Date(account.createdAt).toLocaleString()}，更新时间：{new Date(account.updatedAt).toLocaleString()}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              className="rounded-lg border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-50"
              onClick={onClose}
            >
              取消
            </button>
            <button
              type="button"
              className="rounded-lg bg-blue-600 px-4 py-2 text-white font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={!canSubmit}
              onClick={async () => {
                if (!token) return;
                setSaving(true);
                setError(null);
                try {
                  const input: CreateAccountInput = {
                    platform: form.platform.trim(),
                    category: form.category.trim(),
                    status: form.status as CreateAccountInput['status'],
                    accountName: form.accountName,
                    username: form.username,
                    email: form.email,
                    password: form.password,
                    apiKey: form.apiKey,
                    tags,
                    notes: form.notes
                  };
                  await updateAccount(token, account.id, input);
                  onUpdated();
                  onClose();
                } catch (e) {
                  setError(e instanceof Error ? e.message : '保存失败');
                } finally {
                  setSaving(false);
                }
              }}
            >
              {saving ? '保存中...' : '保存修改'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
