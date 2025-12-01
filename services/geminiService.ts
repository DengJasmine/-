import { GoogleGenAI, Type, Schema } from "@google/genai";
import { DailyPlan, DayName } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_NAME = "gemini-2.5-flash";

const planSchema: Schema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      day: { type: Type.STRING, enum: ["周一", "周二", "周三", "周四", "周五"] },
      shopName: { type: Type.STRING, description: "从提供的列表中选择的餐厅名称。" },
      suggestedDish: { type: Type.STRING, description: "该餐厅的一道推荐菜品。" },
      reason: { type: Type.STRING, description: "推荐理由，简短有趣（例如：'周一吃顿好的提提神'）。" },
    },
    required: ["day", "shopName", "suggestedDish", "reason"],
  },
};

const singleDaySchema: Schema = {
  type: Type.OBJECT,
  properties: {
    day: { type: Type.STRING },
    shopName: { type: Type.STRING },
    suggestedDish: { type: Type.STRING },
    reason: { type: Type.STRING },
  },
  required: ["day", "shopName", "suggestedDish", "reason"],
};

export const generateWeeklySchedule = async (shops: string[]): Promise<DailyPlan[]> => {
  if (shops.length === 0) return [];

  const prompt = `
    我有以下喜欢的餐厅列表: ${JSON.stringify(shops)}。
    请帮我生成周一到周五的午餐外卖计划。
    
    规则:
    1. 只能从提供的列表中选择餐厅。
    2. 如果餐厅足够多，尽量每天选择不同的餐厅。
    3. 根据餐厅名字推荐一道具体的菜品 (如果不确定，可以根据菜系推断)。
    4. 保持语气乐于助人且令人食欲大开。
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: planSchema,
        temperature: 0.7, 
      },
    });

    if (response.text) {
      const data = JSON.parse(response.text) as DailyPlan[];
      // Sort strictly Mon-Fri
      const order: Record<string, number> = { "周一": 1, "周二": 2, "周三": 3, "周四": 4, "周五": 5 };
      return data.sort((a, b) => order[a.day] - order[b.day]);
    }
    throw new Error("No data returned from AI");
  } catch (error) {
    console.error("Failed to generate schedule:", error);
    throw error;
  }
};

export const swapSingleDay = async (
  currentDay: DayName,
  currentShop: string,
  allShops: string[]
): Promise<DailyPlan> => {
  
  const prompt = `
    我要更换 ${currentDay} 的午餐选择。
    之前的选择是 ${currentShop}，但我想要换一家。
    
    可用餐厅列表: ${JSON.stringify(allShops)}。
    
    请尽可能选择列表中的另一家不同餐厅。
    推荐一道菜并给出理由。
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: singleDaySchema,
      },
    });

    if (response.text) {
      const data = JSON.parse(response.text) as DailyPlan;
      // Enforce the day matches requested day just in case
      data.day = currentDay; 
      return data;
    }
    throw new Error("No data returned for swap");
  } catch (error) {
    console.error("Failed to swap day:", error);
    throw error;
  }
};