import React, { useState, useEffect } from 'react';
import { Sparkles, Loader2, Utensils } from 'lucide-react';
import ShopManager from './components/ShopManager';
import ScheduleCard from './components/ScheduleCard';
import { Shop, DailyPlan, DayName } from './types';
import { generateWeeklySchedule, swapSingleDay } from './services/geminiService';

// Initial dummy data to make it look nice on first load if empty
const DEFAULT_SHOPS = [
  "麦当劳", 
  "星巴克", 
  "真功夫", 
  "必胜客", 
  "老乡鸡", 
  "沙县小吃",
  "瑞幸咖啡"
];

const App: React.FC = () => {
  const [shops, setShops] = useState<Shop[]>(() => {
    // Try to load from localStorage
    const saved = localStorage.getItem('my-shops');
    if (saved) return JSON.parse(saved);
    return DEFAULT_SHOPS.map(name => ({ id: Math.random().toString(36).substr(2, 9), name }));
  });

  const [schedule, setSchedule] = useState<DailyPlan[] | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [swappingDay, setSwappingDay] = useState<DayName | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Save shops whenever they change
  useEffect(() => {
    localStorage.setItem('my-shops', JSON.stringify(shops));
  }, [shops]);

  const handleAddShop = (name: string) => {
    setShops(prev => [...prev, { id: Math.random().toString(36).substr(2, 9), name }]);
  };

  const handleRemoveShop = (id: string) => {
    setShops(prev => prev.filter(shop => shop.id !== id));
  };

  const handleGenerate = async () => {
    if (shops.length === 0) {
      setError("请至少添加一家餐厅！");
      return;
    }
    setError(null);
    setIsGenerating(true);
    setSchedule(null); // Clear previous schedule for dramatic effect
    
    try {
      const shopNames = shops.map(s => s.name);
      const newSchedule = await generateWeeklySchedule(shopNames);
      setSchedule(newSchedule);
    } catch (err) {
      setError("生成计划失败，请重试。");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSwap = async (day: DayName, currentShop: string) => {
    if (shops.length < 2) {
      setError("至少需要两家餐厅才能更换！");
      return;
    }
    setSwappingDay(day);
    try {
      const shopNames = shops.map(s => s.name);
      const newPlan = await swapSingleDay(day, currentShop, shopNames);
      
      setSchedule(prev => {
        if (!prev) return null;
        return prev.map(p => p.day === day ? newPlan : p);
      });
    } catch (err) {
      console.error(err);
      // Optional: Toast error here
    } finally {
      setSwappingDay(null);
    }
  };

  return (
    <div className="min-h-screen pb-20">
      {/* Header Hero */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-orange-500 p-2 rounded-xl text-white shadow-lg shadow-orange-500/30">
                <Utensils size={24} />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900 tracking-tight">每周外卖计划</h1>
                <p className="text-xs text-slate-500 font-medium">AI 帮你做决定</p>
              </div>
            </div>
            
            <button
              onClick={handleGenerate}
              disabled={isGenerating || shops.length === 0}
              className="bg-slate-900 text-white px-6 py-2.5 rounded-xl font-semibold shadow-lg shadow-slate-900/20 hover:bg-slate-800 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-70 disabled:active:scale-100 whitespace-nowrap"
            >
              {isGenerating ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  生成中...
                </>
              ) : (
                <>
                  <Sparkles size={18} className="text-orange-300" />
                  一键生成
                </>
              )}
            </button>
        </div>
      </div>

      <main className="max-w-3xl mx-auto px-4 py-8 space-y-8">
        
        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-100 text-sm font-medium animate-fadeIn">
            {error}
          </div>
        )}

        {/* Top Section: Shop Management */}
        <section>
          <ShopManager 
            shops={shops} 
            onAddShop={handleAddShop} 
            onRemoveShop={handleRemoveShop} 
          />
        </section>

        {/* Results Section */}
        {schedule && (
          <section className="space-y-4 animate-slideUp">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-lg font-semibold text-slate-800">本周菜单</h2>
              <span className="text-xs font-medium bg-green-100 text-green-700 px-2 py-1 rounded-md">
                已生成
              </span>
            </div>
            
            <div className="flex flex-col gap-3">
              {schedule.map((plan) => (
                <ScheduleCard 
                  key={plan.day}
                  plan={plan}
                  onSwap={handleSwap}
                  isSwapping={swappingDay === plan.day}
                />
              ))}
            </div>
          </section>
        )}

        {/* Empty State / Intro */}
        {!schedule && !isGenerating && (
          <div className="text-center py-12 px-4">
            <div className="inline-block p-4 rounded-full bg-slate-100 mb-4 text-slate-400">
              <Sparkles size={32} />
            </div>
            <h3 className="text-xl font-bold text-slate-700 mb-2">不知道吃什么？</h3>
            <p className="text-slate-500 max-w-sm mx-auto">
              在上方添加你喜欢的餐厅，点击“一键生成”，AI 会帮你安排好每天的午餐和推荐菜品。
            </p>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;