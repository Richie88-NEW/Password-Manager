import React, { useMemo, useState } from 'react';
import { Account } from '../types/account';
import { Eye, EyeOff, GripVertical, Key, Mail, Tag, User } from 'lucide-react';

interface AccountListProps {
  accounts: Account[];
  onSelect?: (account: Account) => void;
  onReorder?: (ids: string[]) => void;
}

const statusColorMap: Record<string, string> = {
  active: 'bg-green-100 text-green-800',
  inactive: 'bg-gray-100 text-gray-800',
  suspended: 'bg-red-100 text-red-800'
};

const statusTextMap: Record<string, string> = {
  active: '正常',
  inactive: '停用',
  suspended: '封禁'
};

export const AccountList: React.FC<AccountListProps> = ({ accounts, onSelect, onReorder }) => {
  const [showPassword, setShowPassword] = useState<Record<string, boolean>>({});
  const masked = useMemo(() => '********', []);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
      {accounts.map(account => (
        <div
          key={account.id}
          className="p-5 bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-shadow cursor-pointer"
          onClick={() => onSelect?.(account)}
          onDragOver={(e) => {
            if (!onReorder) return;
            if (!draggingId) return;
            e.preventDefault();
          }}
          onDrop={(e) => {
            if (!onReorder) return;
            if (!draggingId) return;
            e.preventDefault();
            const targetId = account.id;
            if (targetId === draggingId) return;
            const ids = accounts.map(a => a.id);
            const from = ids.indexOf(draggingId);
            const to = ids.indexOf(targetId);
            if (from < 0 || to < 0) return;
            ids.splice(from, 1);
            ids.splice(from < to ? to - 1 : to, 0, draggingId);
            onReorder(ids);
          }}
        >
          <div className="flex justify-between items-start mb-4">
            <div>
              <h4 className="text-lg font-bold text-gray-900">{account.accountName}</h4>
              <span className="inline-block px-2 py-1 mt-1 text-xs font-medium text-blue-800 bg-blue-100 rounded-md">
                {account.platform}
              </span>
            </div>
            <div className="flex items-start gap-2">
              {onReorder && (
                <button
                  type="button"
                  className="inline-flex items-center justify-center w-8 h-8 rounded-md hover:bg-gray-100 cursor-grab active:cursor-grabbing"
                  draggable
                  onClick={(e) => e.stopPropagation()}
                  onDragStart={(e) => {
                    e.stopPropagation();
                    setDraggingId(account.id);
                    e.dataTransfer.effectAllowed = 'move';
                    e.dataTransfer.setData('text/plain', account.id);
                  }}
                  onDragEnd={(e) => {
                    e.stopPropagation();
                    setDraggingId(null);
                  }}
                  aria-label="拖拽排序"
                >
                  <GripVertical className="w-4 h-4 text-gray-500" />
                </button>
              )}
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColorMap[account.status] || 'bg-gray-100 text-gray-800'}`}>
                {statusTextMap[account.status] || account.status}
              </span>
            </div>
          </div>

          <div className="space-y-2 text-sm text-gray-600">
            {account.username && (
              <div className="flex items-center">
                <User className="w-4 h-4 mr-2 text-gray-400" />
                <span>{account.username}</span>
              </div>
            )}
            {account.email && (
              <div className="flex items-center">
                <Mail className="w-4 h-4 mr-2 text-gray-400" />
                <span>{account.email}</span>
              </div>
            )}
            {account.password && (
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center min-w-0">
                  <Key className="w-4 h-4 mr-2 text-gray-400" />
                  <span className="truncate">{showPassword[account.id] ? account.password : masked}</span>
                </div>
                <button
                  type="button"
                  className="shrink-0 inline-flex items-center justify-center w-8 h-8 rounded-md hover:bg-gray-100"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowPassword(prev => ({ ...prev, [account.id]: !prev[account.id] }));
                  }}
                  aria-label={showPassword[account.id] ? '隐藏密码' : '显示密码'}
                >
                  {showPassword[account.id] ? <EyeOff className="w-4 h-4 text-gray-500" /> : <Eye className="w-4 h-4 text-gray-500" />}
                </button>
              </div>
            )}
          </div>


          {account.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-4">
              {account.tags.map(tag => (
                <span key={tag} className="flex items-center px-2 py-1 text-xs text-gray-600 bg-gray-100 rounded-md">
                  <Tag className="w-3 h-3 mr-1" />
                  {tag}
                </span>
              ))}
            </div>
          )}

          {account.notes && (
            <p className="mt-3 text-sm text-gray-500 truncate">
              备注: {account.notes}
            </p>
          )}
        </div>
      ))}
    </div>
  );
};
