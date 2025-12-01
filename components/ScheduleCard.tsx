import React from 'react';
import { RefreshCw, ChefHat } from 'lucide-react';
import { DailyPlan } from '../types';

interface ScheduleCardProps {
  plan: DailyPlan;
  onSwap: (day: DailyPlan['day'], currentShop: string) => void;
  isSwapping: boolean;
}

const ScheduleCard: React.FC<ScheduleCardProps> = ({ plan, onSwap, isSwapping }) => {
  const getDayStyles = (day: string) => {
    switch (day) {
      case '周一': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case '周二': return 'bg-orange-100 text-orange-800 border-orange-200';
      case '周三': return 'bg-rose-100 text-rose-800 border-rose-200';
      case '周四': return 'bg-purple-100 text-purple-800 border-purple-200';
      case '周五': return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      default: return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  return (
    <div className="group flex items-center bg-white p-3 pr-4 rounded-xl border border-slate-200 hover:border-orange-300 transition-all shadow-sm hover:shadow-md gap-4">
      
      {/* Day Badge */}
      <div className={`w-28 py-3 rounded-lg flex items-center justify-center shrink-0 border ${getDayStyles(plan.day)}`}>
        <span className="font-bold text-sm tracking-wide">{plan.day}</span>
      </div>

      {/* Info Section */}
      <div className="flex-1 min-w-0 py-1">
        <div className="flex items-center gap-3 mb-1">
           <h3 className="text-base font-bold text-slate-900 truncate">{plan.shopName}</h3>
           <div className="h-1 w-1 bg-slate-300 rounded-full"></div>
           <div className="flex items-center text-slate-600 text-sm gap-1.5 min-w-0">
              <ChefHat size={14} className="text-orange-500 shrink-0"/>
              <span className="font-medium truncate">{plan.suggestedDish}</span>
           </div>
        </div>
        
        <p className="text-xs text-slate-400 italic truncate">
            "{plan.reason}"
        </p>
      </div>

      {/* Actions */}
      <button
        onClick={() => onSwap(plan.day, plan.shopName)}
        disabled={isSwapping}
        className="p-2 rounded-full text-slate-400 hover:text-orange-600 hover:bg-orange-50 transition-colors disabled:opacity-50 shrink-0"
        title="更换餐厅"
      >
        <RefreshCw size={18} className={isSwapping ? "animate-spin" : ""} />
      </button>
    </div>
  );
};

export default ScheduleCard;