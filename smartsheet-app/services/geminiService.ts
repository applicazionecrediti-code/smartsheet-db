
import { GoogleGenAI, Type } from "@google/genai";
import { DatabaseRecord } from "../types";

export const performAIQuery = async (query: string, data: DatabaseRecord[]): Promise<{ relevantIds: string[]; aiSummary: string }> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `Analizza questo database: ${JSON.stringify(data)}.
  Domanda utente: "${query}"
  Restituisci JSON con gli ID dei record rilevanti e un riassunto dell'analisi.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            relevantIds: { type: Type.ARRAY, items: { type: Type.STRING } },
            aiSummary: { type: Type.STRING }
          },
          required: ["relevantIds", "aiSummary"]
        }
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Gemini Error:", error);
    return { relevantIds: [], aiSummary: "Errore durante l'analisi IA." };
  }
};
