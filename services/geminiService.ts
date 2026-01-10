
import { GoogleGenAI } from "@google/genai";
import { GameState } from "../types";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.error("API_KEY is missing");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const generateTeaReview = async (gameState: GameState): Promise<string> => {
  const ai = getClient();
  if (!ai) return "Oh no! I couldn't write a review due to a missing key. But it looks delicious!";

  const { selectedMatcha, selectedCup, selectedMilk, selectedTopping, whiskScore } = gameState;

  const prompt = `
    You are a cute, bubbly Japanese tea master character in a video game.
    The player has just made a matcha drink.
    
    Details:
    - Matcha: ${selectedMatcha?.name}
    - Cup: ${selectedCup?.name}
    - Milk: ${selectedMilk?.name}
    - Topping: ${selectedTopping?.name || 'None'}
    - Whisking Skill: ${whiskScore}/100
    
    Write a short, kawaii review (max 3 sentences). 
    Use 1 or 2 emojis.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "Yum! It looks tasty!";
  } catch (error) {
    console.error("Error generating review:", error);
    return "Your tea looks wonderful! 🍵";
  }
};

export const generateDrinkImage = async (gameState: GameState): Promise<string | null> => {
  const ai = getClient();
  if (!ai) return null;

  const { selectedMatcha, selectedCup, selectedMilk, selectedTopping } = gameState;

  const prompt = `A professional, high-quality food photography shot of a ${selectedMatcha?.name} latte. 
  It is served in a ${selectedCup?.name} cup. 
  The drink is made with ${selectedMilk?.name} and beautifully topped with ${selectedTopping?.id === 'none' ? 'a smooth green froth' : selectedTopping?.name}.
  The setting is a minimalist, zen Japanese tea house with soft natural lighting, some cherry blossoms in the background. 
  High resolution, aesthetic, warm and inviting, 4k.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts: [{ text: prompt }] },
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    console.error("Error generating drink image:", error);
    return null;
  }
};
