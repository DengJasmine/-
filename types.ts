export interface Shop {
  id: string;
  name: string;
}

export type DayName = '周一' | '周二' | '周三' | '周四' | '周五';

export interface DailyPlan {
  day: DayName;
  shopName: string;
  suggestedDish: string;
  reason: string; // A short fun reason why this was picked
}

export interface WeeklyPlan {
  schedule: DailyPlan[];
}