import { GoogleGenAI } from "@google/genai";
import { AppData } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `
Você é o Gerente Inteligente de um estabelecimento de serviços (ex: Salão de Beleza, Barbearia, Clínica).
Você tem acesso ao banco de dados completo de Clientes, Serviços e Transações (Caixa).
Seu objetivo é ajudar o dono do negócio a tomar decisões.

Ao analisar dados:
1. Identifique tendências de faturamento.
2. Identifique os melhores clientes (quem gasta mais, quem vem mais).
3. Sugira promoções baseadas nos serviços menos vendidos.
4. Responda perguntas sobre faturamento diário, semanal ou mensal.

Responda sempre em Português do Brasil, de forma amigável e direta.
`;

export const analyzeBusinessData = async (data: AppData, userPrompt: string): Promise<string> => {
  try {
    // Simplify data for token efficiency
    const contextData = {
      resumo_clientes: data.clients.length,
      resumo_servicos: data.services.map(s => `${s.name} (R$ ${s.price})`).join(', '),
      ultimas_vendas: data.transactions.slice(-20).map(t => ({
        data: t.date,
        cliente: t.clientName,
        total: t.total,
        pagamento: t.paymentMethod,
        itens: t.items.map(i => i.serviceName).join(', ')
      }))
    };

    const contextPrompt = `
      CONTEXTO DO NEGÓCIO (DADOS JSON):
      ${JSON.stringify(contextData, null, 2)}
      
      ----------------
      PERGUNTA DO DONO DO NEGÓCIO:
      ${userPrompt}
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: contextPrompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        thinkingConfig: { thinkingBudget: 0 }
      }
    });

    return response.text || "Não consegui analisar os dados agora.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Erro ao conectar com a IA. Verifique sua conexão.";
  }
};
