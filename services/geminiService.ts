
import { GoogleGenAI, Type } from "@google/genai";
import { SYSTEM_INSTRUCTION } from "../constants";

// Helper to get a fresh AI instance strictly following coding guidelines
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const chatWithAgent = async (history: { role: 'user' | 'model', parts: { text: string }[] }[]) => {
  const ai = getAI();
  // Primary model is Pro, fallback is Flash for maximum reliability
  const models = ['gemini-3-pro-preview', 'gemini-3-flash-preview'];
  let lastError = null;

  for (const modelName of models) {
    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: history,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          temperature: 0.7,
          topP: 0.95,
        }
      });

      // Handle safety blocks explicitly
      if (response.candidates?.[0]?.finishReason === 'SAFETY') {
        return "I apologize, but I cannot fulfill that specific request due to safety guidelines. Please try rephrasing your description focusing only on the medication names, times, and current routine.";
      }

      const text = response.text;
      if (text) return text;
    } catch (error: any) {
      console.error(`CareRemind Service: Error with model ${modelName}:`, error);
      lastError = error;
      
      // If it's a 429 (Rate Limit) or 500 (Internal Error), we definitely want to try the fallback
      if (error.status === 429 || error.status >= 500) {
        continue;
      }
      
      // For other errors, we still try the fallback once
      continue;
    }
  }

  // If we reach here, both models failed
  throw lastError || new Error("Failed to generate response");
};

export const parseRoutine = async (text: string) => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview', // Use flash for high-speed parsing
      contents: `Parse this medication routine and return a JSON object with senior details and medications: "${text}"`,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            senior: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                timezone: { type: Type.STRING },
                autonomy: { type: Type.STRING, enum: ['LOW', 'MEDIUM', 'HIGH'] }
              },
              required: ["name"]
            },
            medications: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  purpose: { type: Type.STRING },
                  time: { type: Type.STRING, description: "HH:mm format" },
                  risk: { type: Type.STRING, enum: ['CRITICAL', 'STANDARD', 'SUPPLEMENT'] },
                  frequency_per_day: { type: Type.NUMBER },
                  duration_days: { type: Type.NUMBER },
                  start_date: { type: Type.STRING }
                },
                required: ["name", "time", "risk", "frequency_per_day", "duration_days"]
              }
            }
          }
        }
      }
    });

    return JSON.parse(response.text || '{}');
  } catch (e) {
    console.error("CareRemind Parser: JSON interpretation failed", e);
    return null;
  }
};
