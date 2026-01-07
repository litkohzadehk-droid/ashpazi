
import { GoogleGenAI, Type } from "@google/genai";
import { Recipe } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateRecipeFromIngredients = async (ingredients: string[]): Promise<Recipe> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Generate a creative and delicious recipe in Persian (Farsi) using these primary ingredients: ${ingredients.join(', ')}. Include other common pantry items. Use metric units.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          ingredients: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                amount: { type: Type.STRING }
              },
              required: ["name", "amount"]
            }
          },
          instructions: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          prepTime: { type: Type.STRING },
          cookTime: { type: Type.STRING },
          difficulty: { type: Type.STRING },
          calories: { type: Type.NUMBER }
        },
        required: ["title", "description", "ingredients", "instructions", "prepTime", "cookTime", "difficulty"]
      }
    }
  });

  return JSON.parse(response.text) as Recipe;
};

export const analyzeIngredientsFromImage = async (base64Image: string): Promise<string[]> => {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-image",
    contents: {
      parts: [
        { inlineData: { data: base64Image, mimeType: "image/jpeg" } },
        { text: "Identify all the food ingredients visible in this image. Return a comma-separated list of ingredient names in Persian (Farsi) only." }
      ]
    }
  });

  return response.text?.split(',').map(item => item.trim()) || [];
};

export const getChefAdvice = async (message: string, history: any[]): Promise<string> => {
  const chat = ai.chats.create({
    model: 'gemini-3-flash-preview',
    config: {
      systemInstruction: 'You are a world-class executive chef speaking Persian (Farsi). Help users with cooking questions, substitutions, and techniques in a friendly, encouraging way. Always answer in Persian.'
    }
  });

  const response = await chat.sendMessage({ message });
  return response.text || "متاسفانه نتوانستم درخواست آشپزی شما را پردازش کنم.";
};
