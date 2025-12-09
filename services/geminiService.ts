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

  const { selectedMatcha, selectedCup, selectedMilk, whiskScore } = gameState;

  if (!selectedMatcha || !selectedCup || !selectedMilk) {
      return "An empty cup? How mysterious!";
  }

  const prompt = `
    You are a cute, bubbly Japanese tea master character in a video game.
    The player has just made a matcha drink.
    
    Here are the details:
    - Matcha Type: ${selectedMatcha.name}
    - Cup Style: ${selectedCup.name}
    - Liquid/Mix: ${selectedMilk.name}
    - Whisking Skill Score (0-100): ${whiskScore} (Higher is better, meaning frothier and smoother)
    
    Write a short, kawaii review (max 3 sentences). 
    If the whisk score is low (<50), gently encourage them to whisk faster next time to get more foam.
    If the score is high (>80), praise their frothiness!
    Use 1 or 2 emojis.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "Yum! It looks tasty!";
  } catch (error) {
    console.error("Error generating review:", error);
    return "The tea spirits are quiet today, but your tea looks wonderful! 🍵";
  }
};