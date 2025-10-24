<template>
  <div class="min-h-screen bg-slate-900 flex flex-col items-center p-4 sm:p-6 lg:p-8">
    <div class="w-full max-w-4xl mx-auto">
      
      <header class="text-center p-4">
        <div class="inline-block bg-sky-500/10 p-2 rounded-lg mb-4">
          <svg xmlns="http://www.w.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-10 h-10 text-sky-400">
            <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 18.75a60.07 60.07 0 0 1 15.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 0 1 3 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414-.336.75-.75.75h-.75m0-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 0 0 .75-.75v-.75m0 0H3.75m0 0h-.375a1.125 1.125 0 0 1-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 0 0 3 15h-.75M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm3 0h.008v.008H18V10.5Zm-12 0h.008v.008H6V10.5Z" />
          </svg>
        </div>
        <h1 class="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-cyan-400">
          Analisador de ICMS-ST
        </h1>
        <p class="text-slate-400 mt-2 max-w-2xl mx-auto">
          Descreva um produto para obter a classificação de ICMS-ST, incluindo NCM, CEST, MVA e Ato Legal, com o poder da IA Gemini.
        </p>
      </header>

      <main class="mt-8 space-y-6">
        <form @submit.prevent="handleClassify" class="space-y-4">
          <div>
            <label for="product-description" class="block text-sm font-medium text-slate-300 mb-2">
              Descrição do Produto
            </label>
            <textarea
              id="product-description"
              rows="4"
              v-model="description"
              class="w-full bg-slate-800 border border-slate-600 rounded-lg p-3 text-slate-200 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition duration-200 placeholder:text-slate-500"
              placeholder="Ex: Cerveja pilsen em lata de 350ml"
              :disabled="isLoading"
            ></textarea>
          </div>
          <button
            type="submit"
            :disabled="isLoading || !description"
            class="w-full flex items-center justify-center bg-sky-600 hover:bg-sky-700 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition duration-300 ease-in-out transform hover:scale-105 disabled:scale-100"
          >
            <span v-if="!isLoading">Analisar Produto</span>
            <span v-else class="flex items-center">
              <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Analisando...
            </span>
          </button>
        </form>

        <div class="pt-4">
          <div class="w-full bg-slate-800/50 border border-slate-700 rounded-xl p-6 min-h-[250px] flex items-center justify-center transition-all duration-300">
            <div v-if="isLoading" class="flex flex-col items-center justify-center space-y-3 text-slate-400">
                <svg class="animate-spin h-8 w-8 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <p>Consultando legislação e calculando tributos...</p>
            </div>

            <div v-else-if="error" class="flex flex-col items-center justify-center space-y-3 text-red-400 bg-red-500/10 p-6 rounded-lg">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-12 h-12">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
                </svg>
                <p class="font-semibold">Ocorreu um Erro</p>
                <p class="text-center">{{ error }}</p>
            </div>
            
            <div v-else-if="classification" class="w-full space-y-6 animate-fadeIn">
              <div class="p-4 bg-slate-700/50 rounded-lg">
                <p class="text-sm text-sky-300 font-medium">Descrição do Produto/NCM</p>
                <p class="text-lg text-slate-100 font-semibold">{{ classification.descricao }}</p>
              </div>

              <div class="grid grid-cols-2 md:grid-cols-3 gap-4 text-center">
                  <div class="bg-slate-700/50 p-3 rounded-lg"><p class="text-xs text-sky-300">ITEM</p><p class="font-mono text-lg">{{ classification.item }}</p></div>
                  <div class="bg-slate-700/50 p-3 rounded-lg"><p class="text-xs text-sky-300">CEST</p><p class="font-mono text-lg">{{ classification.cest }}</p></div>
                  <div class="bg-slate-700/50 p-3 rounded-lg"><p class="text-xs text-sky-300">NCM/SH</p><p class="font-mono text-lg">{{ classification.ncm_sh }}</p></div>
              </div>

               <div class="bg-slate-800 border border-slate-700 p-4 rounded-lg">
                  <p class="text-sm text-amber-300 font-medium">Ato Legal</p>
                  <p class="text-slate-300 mt-1">{{ classification.ato_legal }}</p>
              </div>

              <div class="overflow-x-auto bg-slate-700/50 rounded-lg border border-slate-700">
                <table class="min-w-full text-left text-sm">
                  <thead class="bg-slate-900/50">
                    <tr>
                      <th scope="col" class="px-4 py-2 font-medium text-slate-300">Tributo</th>
                      <th scope="col" class="px-4 py-2 font-medium text-slate-300">MVA</th>
                      <th scope="col" class="px-4 py-2 font-medium text-slate-300">Multiplicador</th>
                      <th scope="col" class="px-4 py-2 font-medium text-slate-300">Alíquota</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-700">
                    <tr>
                      <td class="px-4 py-3 font-medium text-slate-200">Original</td>
                      <td class="px-4 py-3 font-mono text-sky-300">{{ classification.mva_original }}</td>
                      <td class="px-4 py-3 font-mono">{{ classification.multiplicador_original }}</td>
                      <td class="px-4 py-3 font-mono">{{ classification.aliquota_interestadual }} (Interestadual)</td>
                    </tr>
                    <tr>
                      <td class="px-4 py-3 font-medium text-slate-200">Ajustada</td>
                      <td class="px-4 py-3 font-mono text-sky-300">{{ classification.mva_ajustada }}</td>
                      <td class="px-4 py-3 font-mono">{{ classification.multiplicador_ajustado }}</td>
                      <td class="px-4 py-3 font-mono">{{ classification.aliquota_interna }} (Interna)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div v-else class="flex flex-col items-center justify-center space-y-3 text-slate-500">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-16 h-16">
                <path stroke-linecap="round" stroke-linejoin="round" d="m15.75 15.75-2.489-2.489m0 0a3.375 3.375 0 1 0-4.773-4.773 3.375 3.375 0 0 0 4.774 4.774ZM21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
              </svg>
              <p>Aguardando a descrição do produto para análise.</p>
            </div>
          </div>
        </div>
      </main>

      <footer class="text-center mt-12 text-slate-500 text-sm">
        <p>
            As classificações e alíquotas são geradas por IA e devem ser usadas como referência.
            <br />
            Sempre consulte um profissional de contabilidade para validação.
        </p>
      </footer>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { GoogleGenAI, Type } from "@google/genai";

const description = ref('');
const classification = ref(null);
const isLoading = ref(false);
const error = ref(null);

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

async function classifyProduct(productDescription) {
  if (!process.env.API_KEY) {
    throw new Error("A variável de ambiente API_KEY não está configurada.");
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
    return JSON.parse(jsonText);
  } catch (err) {
    console.error("Erro na chamada da API Gemini:", err);
    if (err instanceof Error) {
        if (err.message.includes('429')) {
             throw new Error("A API está sobrecarregada. Por favor, tente novamente em alguns instantes.");
        }
        if (err.message.toLowerCase().includes('json')) {
            throw new Error("A resposta da IA não estava no formato esperado. Tente refazer a pergunta.");
        }
    }
    throw new Error("Não foi possível obter a classificação. Verifique a descrição do produto e tente novamente.");
  }
}

const handleClassify = async () => {
  if (!description.value.trim()) {
    error.value = 'Por favor, insira uma descrição para o produto.';
    return;
  }

  isLoading.value = true;
  error.value = null;
  classification.value = null;

  try {
    const result = await classifyProduct(description.value);
    classification.value = result;
  } catch (err) {
    if (err instanceof Error) {
      error.value = err.message;
    } else {
      error.value = 'Ocorreu um erro desconhecido.';
    }
  } finally {
    isLoading.value = false;
  }
};
</script>
