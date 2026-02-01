
import { GoogleGenAI } from "@google/genai";

export async function generateNewArgument(topic: string): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Gere um argumento político curto, incisivo e sarcástico contra o socialismo ou políticas de esquerda no Brasil, no estilo de 'PetistaKiller'. O tópico é: ${topic}. Limite-se a uma única frase curta e impactante.`,
      config: {
        temperature: 0.9,
        topP: 0.95,
      },
    });

    return response.text?.trim() || "Erro ao gerar argumento. Tente novamente.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Falha na conexão com o cérebro eletrônico (AI).";
  }
}

export async function generateCounterArgument(argument: string): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Analise este argumento e forneça uma réplica curta e afiada para debate: "${argument}"`,
      config: {
        temperature: 0.7,
      },
    });

    return response.text?.trim() || "Sem resposta.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Erro ao processar réplica.";
  }
}
