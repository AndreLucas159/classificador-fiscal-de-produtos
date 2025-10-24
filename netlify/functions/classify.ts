import { Handler } from "@netlify/functions";
import { GoogleGenAI, Type } from "@google/genai";

const classificationSchema = {
    type: Type.OBJECT,
    properties: {
        item: { type: Type.STRING, description: "Número do item ou subitem do Ato Legal." },
        cest: { type: Type.STRING, description: "Código CEST (Código Especificador da Substituição Tributária). Se não aplicável, retornar 'N/A'." },
        ncm_sh: { type: Type.STRING, description: "Código NCM/SH do produto." },
        descricao: { type: Type.STRING, description: "Descrição do produto/NCM conforme legislação." },
        ato_legal: { type: Type.STRING, description: "Ato legal que rege a tributação (e.g., Convênio ICMS 142/18, Anexo X do RICMS-XX)." },
        mva_original: { type: Type.STRING, description: "MVA (Margem de Valor Agregado) Original em porcentagem (e.g., '40%'). Se não aplicável, retornar 'N/A'." },
        multiplicador_original: { type: Type.STRING, description: "Multiplicador para cálculo com MVA Original (e.g., '1.40'). Se não aplicável, retornar 'N/A'." },
        mva_ajustada: { type: Type.STRING, description: "MVA Ajustada em porcentagem (e.g., '49.27%'). Se não aplicável, retornar 'N/A'." },
        multiplicador_ajustado: { type: Type.STRING, description: "Multiplicador para cálculo com MVA Ajustada (e.g., '1.4927'). Se não aplicável, retornar 'N/A'." },
        aliquota_interna: { type: Type.STRING, description: "Alíquota de ICMS Interna no estado de destino em porcentagem (e.g., '18%')." },
        aliquota_interestadual: { type: Type.STRING, description: "Alíquota de ICMS Interestadual em porcentagem (e.g., '12%')." },
    },
    required: [
        'item', 'cest', 'ncm_sh', 'descricao', 'ato_legal', 
        'mva_original', 'multiplicador_original', 'mva_ajustada', 
        'multiplicador_ajustado', 'aliquota_interna', 'aliquota_interestadual'
    ],
};

const systemInstruction = `
    Você é um especialista em legislação tributária brasileira, focado em ICMS e Substituição Tributária (ST). Sua única função é analisar a descrição de um produto e retornar as informações de ST em formato JSON.

    Regras:
    1.  **Análise:** Analise a descrição do produto para encontrar o NCM/SH e CEST mais apropriados.
    2.  **Fonte de Dados:** Baseie-se no Convênio ICMS 142/18 e em anexos de ST dos regulamentos de ICMS (RICMS) dos estados brasileiros.
    3.  **MVA Ajustada:** Para o cálculo da MVA Ajustada, assuma uma alíquota interestadual padrão de 12% e uma alíquota interna padrão de 18%, a menos que a natureza do produto indique alíquotas diferentes (e.g., 4% para importados, 7% para Sul/Sudeste para Norte/Nordeste/Centro-Oeste/ES). A fórmula é: MVA Ajustada = {[(1 + MVA-ST original) * (1 - Alíquota ICMS interestadual) / (1 - Alíquota ICMS interna)] - 1} * 100.
    4.  **Multiplicadores:** O multiplicador é simplesmente (1 + MVA/100), formatado como string com até 4 casas decimais. Ex: MVA 49.27% -> Multiplicador '1.4927'.
    5.  **Não Sujeito a ST:** Se o produto não estiver sujeito ao regime de ST, preencha os campos 'cest', 'mva_original', 'multiplicador_original', 'mva_ajustada' e 'multiplicador_ajustado' com 'N/A'. No campo 'ato_legal', explique brevemente por que não se aplica (e.g., 'Produto não listado no Anexo XX do Convênio ICMS 142/18').
    6.  **Formato:** Responda estritamente no formato JSON definido pelo schema, sem nenhum texto, markdown ou explicação adicional.
`;

const handler: Handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method Not Allowed' }),
    };
  }

  if (!event.body) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: 'Missing request body' }),
    };
  }

  const { productDescription } = JSON.parse(event.body);

  if (!productDescription) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: 'Missing productDescription' }),
    };
  }

  if (!process.env.API_KEY) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "A variável de ambiente API_KEY não está configurada." }),
    };
  }
  
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Classifique o seguinte produto para ICMS-ST: "${productDescription}"`,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: classificationSchema,
        temperature: 0.1
      },
    });

    const jsonText = response.text.trim();
    return {
      statusCode: 200,
      body: jsonText,
    };
  } catch (err) {
    console.error("Erro na chamada da API Gemini:", err);
    let errorMessage = "Não foi possível obter a classificação. Verifique a descrição do produto e tente novamente.";
    if (err instanceof Error) {
        if (err.message.includes('429')) {
             errorMessage = "A API está sobrecarregada. Por favor, tente novamente em alguns instantes.";
        }
        if (err.message.toLowerCase().includes('json')) {
            errorMessage = "A resposta da IA não estava no formato esperado. Tente refazer a pergunta.";
        }
    }
    return {
      statusCode: 500,
      body: JSON.stringify({ error: errorMessage }),
    };
  }
};

export { handler };
