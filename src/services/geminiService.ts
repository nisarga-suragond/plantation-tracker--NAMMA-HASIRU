import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export interface PlantRecommendation {
  species: string;
  reason: string;
  survivalProbability: number;
}

export async function getPlantRecommendations(location: string, history: string): Promise<PlantRecommendation[]> {
  const prompt = `Based on the location "${location}" and plantation history "${history}", suggest 3 best tree species to plant. 
  Focus on the state of Karnataka, India. 
  Include a reason for each and a predicted survival probability (0-100).`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              species: { type: Type.STRING },
              reason: { type: Type.STRING },
              survivalProbability: { type: Type.NUMBER }
            },
            required: ['species', 'reason', 'survivalProbability']
          }
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Gemini Error:", error);
    return [
      { species: "Neem", reason: "Resilient in local climate", survivalProbability: 95 },
      { species: "Banyan", reason: "High biodiversity value", survivalProbability: 90 },
      { species: "Pongamia", reason: "Excellent for soil health", survivalProbability: 88 }
    ];
  }
}
