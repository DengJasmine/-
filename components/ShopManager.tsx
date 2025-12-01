import React, { useState } from 'react';
import { Plus, X, Store } from 'lucide-react';
import { Shop } from '../types';

interface ShopManagerProps {
  shops: Shop[];
  onAddShop: (name: string) => void;
  onRemoveShop: (id: string) => void;
}

const ShopManager: React.FC<ShopManagerProps> = ({ shops, onAddShop, onRemoveShop }) => {
  const [inputValue, setInputValue] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      onAddShop(inputValue.trim());
      setInputValue('');
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
      <div className="flex items-center gap-2 mb-4">
        <div className="bg-orange-100 p-2 rounded-lg text-orange-600">
          <Store size={20} />
        </div>
        <h2 className="text-lg font-semibold text-slate-800">我的餐厅列表</h2>
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2 mb-6">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="例如：肯德基, 必胜客, 楼下快餐..."
          className="flex-1 px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all placeholder:text-slate-400"
        />
        <button
          type="submit"
          disabled={!inputValue.trim()}
          className="bg-slate-900 text-white px-4 py-2 rounded-xl hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-1 font-medium whitespace-nowrap"
        >
          <Plus size={18} />
          添加
        </button>
      </form>

      {shops.length === 0 ? (
        <div className="text-center py-8 text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
          <p>暂无餐厅。请添加您喜欢的餐厅开始！</p>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {shops.map((shop) => (
            <div
              key={shop.id}
              className="group flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 rounded-full text-slate-700 shadow-sm hover:border-orange-200 hover:text-orange-700 transition-all"
            >
              <span className="text-sm font-medium">{shop.name}</span>
              <button
                onClick={() => onRemoveShop(shop.id)}
                className="text-slate-400 hover:text-red-500 transition-colors p-0.5"
                aria-label={`Remove ${shop.name}`}
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ShopManager;