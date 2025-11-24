import { GoogleGenAI } from "@google/genai";
import { KnowledgeItem, MeetingSummary } from '../types';

export const generateAnswer = async (
  question: string, 
  contextItems: KnowledgeItem[], 
  meetingNotes: MeetingSummary[]
): Promise<string> => {
  try {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      return "Erro: API Key do Gemini não encontrada. Verifique as configurações.";
    }

    const ai = new GoogleGenAI({ apiKey });

    // Prepare context from knowledge base
    const assetsContext = JSON.stringify(contextItems);
    const meetingsContext = JSON.stringify(meetingNotes);

    const prompt = `
      Você é um assistente especialista em Transferência de Conhecimento Técnica (Knowledge Transfer).
      Você tem acesso a duas fontes de informação:
      
      1. **Base Técnica (Ativos)**: Detalhes estruturados sobre Power BI, Power Apps, SQL, etc.
      2. **Notas de Reunião**: Resumos do que foi conversado verbalmente durante as reuniões de repasse.
      
      ---
      DADOS TÉCNICOS (ATIVOS):
      ${assetsContext}
      ---
      NOTAS DE REUNIÃO (CONTEXTO VERBAL):
      ${meetingsContext}
      ---
      
      O usuário fará perguntas.
      Use AS DUAS fontes de informação para responder. As notas de reunião podem conter detalhes sutis, senhas, macetes ou instruções que não estão nos campos técnicos.
      Se a informação não estiver na base de conhecimento ou nas notas, diga explicitamente.
      Seja técnico, preciso e direto. Formate a resposta usando Markdown.
      
      Pergunta do usuário: ${question}
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Desculpe, não consegui gerar uma resposta.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Ocorreu um erro ao consultar a IA. Tente novamente mais tarde.";
  }
};