import React from 'react';
import { SearchX } from 'lucide-react';

export const EmptyState: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-4 bg-white border border-gray-200 rounded-xl border-dashed">
      <div className="p-4 mb-4 bg-gray-50 rounded-full">
        <SearchX className="w-8 h-8 text-gray-400" />
      </div>
      <h3 className="text-lg font-medium text-gray-900 mb-1">没有找到匹配的账号</h3>
      <p className="text-sm text-gray-500 text-center max-w-sm">
        尝试调整搜索关键词或放宽筛选条件。
      </p>
    </div>
  );
};
