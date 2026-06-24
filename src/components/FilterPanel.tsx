import React from 'react';
import { FilterState } from '../types/account';

interface FilterPanelProps {
  filter: FilterState;
  options: {
    categories: string[];
    platforms: string[];
    tags: string[];
    statuses: string[];
  };
  onChange: (updates: Partial<FilterState>) => void;
}

const statusTextMap: Record<string, string> = {
  active: '正常',
  inactive: '停用',
  suspended: '封禁'
};

export const FilterPanel: React.FC<FilterPanelProps> = ({ filter, options, onChange }) => {
  const handleTagToggle = (tag: string) => {
    const newTags = filter.tags.includes(tag)
      ? filter.tags.filter(t => t !== tag)
      : [...filter.tags, tag];
    onChange({ tags: newTags });
  };

  const handleReset = () => {
    onChange({
      category: '',
      status: '',
      platform: '',
      tags: []
    });
  };

  return (
    <div className="w-full md:w-64 p-4 bg-white border border-gray-200 rounded-xl shadow-sm h-fit shrink-0">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold text-gray-900">筛选条件</h3>
        <button 
          onClick={handleReset}
          className="text-sm text-blue-600 hover:text-blue-800"
        >
          重置
        </button>
      </div>

      <div className="space-y-6">
        {/* 分类筛选 */}
        <div>
          <label className="block mb-2 text-sm font-medium text-gray-700">分类</label>
          <select 
            className="w-full p-2 text-sm border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
            value={filter.category}
            onChange={(e) => onChange({ category: e.target.value })}
          >
            <option value="">全部</option>
            {options.categories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </div>

        {/* 状态筛选 */}
        <div>
          <label className="block mb-2 text-sm font-medium text-gray-700">状态</label>
          <select 
            className="w-full p-2 text-sm border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
            value={filter.status}
            onChange={(e) => onChange({ status: e.target.value })}
          >
            <option value="">全部</option>
            {options.statuses.map(status => (
              <option key={status} value={status}>{statusTextMap[status] || status}</option>
            ))}
          </select>
        </div>

        {/* 平台筛选 */}
        <div>
          <label className="block mb-2 text-sm font-medium text-gray-700">平台</label>
          <select 
            className="w-full p-2 text-sm border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
            value={filter.platform}
            onChange={(e) => onChange({ platform: e.target.value })}
          >
            <option value="">全部</option>
            {options.platforms.map(platform => (
              <option key={platform} value={platform}>{platform}</option>
            ))}
          </select>
        </div>

        {/* 标签筛选 */}
        <div>
          <label className="block mb-2 text-sm font-medium text-gray-700">标签 (多选)</label>
          <div className="flex flex-wrap gap-2">
            {options.tags.map(tag => {
              const isSelected = filter.tags.includes(tag);
              return (
                <button
                  key={tag}
                  onClick={() => handleTagToggle(tag)}
                  className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${
                    isSelected 
                      ? 'bg-blue-600 text-white hover:bg-blue-700' 
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
