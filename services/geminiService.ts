import { GoogleGenAI, Type, Chat } from "@google/genai";
import type { Book, Topic, Recommendation, PlanConfig, WeeklyPlan, Day } from '../types';

// Função auxiliar para criar uma nova instância de IA. Isso remove o singleton em nível de módulo
// e garante que a chave de API mais recente seja usada para cada conjunto de operações.
const getAiInstance = () => {
    const apiKey = window.localStorage.getItem('user_api_key') || process.env.API_KEY;
    if (!apiKey) {
        throw new Error("A chave de API não foi configurada. Por favor, vá para a tela de configuração para inseri-la.");
    }
    return new GoogleGenAI({ apiKey });
};


// Tratador de erros centralizado para chamadas da API Gemini
function handleApiError(error: unknown): never {
    console.error("Gemini API Error:", error);

    let errorMessage = "Não foi possível se comunicar com a IA. Verifique sua conexão e tente novamente.";

    if (error instanceof Error) {
        const lowerCaseMessage = error.message.toLowerCase();
        if (
            lowerCaseMessage.includes('api key not valid') ||
            lowerCaseMessage.includes('api_key') ||
            lowerCaseMessage.includes('permission denied') ||
            lowerCaseMessage.includes('authentication')
        ) {
            errorMessage = "Sua chave de API parece inválida ou não tem as permissões necessárias. Por favor, clique no ícone de chave no cabeçalho para redefinir e inserir uma chave válida.";
        } else if (lowerCaseMessage.includes('malformed') || lowerCaseMessage.includes('invalid format') || lowerCaseMessage.includes('invalid json')) {
            errorMessage = "A IA retornou uma resposta em um formato inesperado. Tente refazer sua solicitação de uma maneira diferente.";
        }
    }
    
    throw new Error(errorMessage);
}

export async function generateSummary(bookTitle: string, pageNumber: string): Promise<string> {
    const genAI = getAiInstance();
    
    if (!bookTitle) {
        throw new Error("Título do livro não fornecido.");
    }

    const prompt = `Faça um resumo conciso do livro "${bookTitle}" até a página ${pageNumber || 'início'}. O objetivo é me ajudar a lembrar onde parei na leitura. Foque nos principais eventos e personagens relevantes até esse ponto. A resposta deve ser um parágrafo único.`;

    try {
        const response = await genAI.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text.trim();
    } catch (error) {
        handleApiError(error);
    }
}

export async function generateRecommendations(books: Book[], topics: Topic[]): Promise<Recommendation> {
    const genAI = getAiInstance();
    const bookTitles = books.map(b => b.title).join(', ');
    const topicNames = topics.map(t => t.name).join(', ');

    if (!bookTitles && !topicNames) {
        console.warn("generateRecommendations: No books or topics provided. Returning empty recommendations.");
        return {
            movies: [], documentaries: [], music: [], anime: [],
            hqs: [], games: [], podcasts: [], courses: [], events: []
        };
    }

    const prompt = `Com base na seguinte lista de livros lidos ou em leitura: [${bookTitles}] e nos temas de interesse: [${topicNames}], gere recomendações de outros conteúdos. Se não houver recomendação para uma categoria, retorne um array vazio [].`;

    try {
        const response = await genAI.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        movies: { type: Type.ARRAY, items: { type: Type.STRING } },
                        documentaries: { type: Type.ARRAY, items: { type: Type.STRING } },
                        music: { type: Type.ARRAY, items: { type: Type.STRING } },
                        anime: { type: Type.ARRAY, items: { type: Type.STRING } },
                        hqs: { type: Type.ARRAY, items: { type: Type.STRING } },
                        games: { type: Type.ARRAY, items: { type: Type.STRING } },
                        podcasts: { type: Type.ARRAY, items: { type: Type.STRING } },
                        courses: { type: Type.ARRAY, items: { type: Type.STRING } },
                        events: { type: Type.ARRAY, items: { type: Type.STRING } },
                    },
                },
            }
        });
        
        const jsonText = response.text.trim();
        return JSON.parse(jsonText);
    } catch (error) {
        handleApiError(error);
    }
}

export async function generateReadingPlan(books: Book[], topics: Topic[], config: PlanConfig): Promise<WeeklyPlan> {
  const genAI = getAiInstance();
  
  const uncompletedBooks = books.filter(b => !b.completed);
  if (uncompletedBooks.length === 0) {
      throw new Error("Não foi possível gerar o plano: Por favor, adicione pelo menos um livro não concluído à sua lista.");
  }

  if (!config.days || config.days.length === 0) {
      throw new Error("Não foi possível gerar o plano: Por favor, selecione pelo menos um dia da semana para leitura.");
  }

  const booksPerDayNum = Number(config.booksPerDay);
  if (isNaN(booksPerDayNum) || booksPerDayNum <= 0) {
      throw new Error("Não foi possível gerar o plano: Por favor, insira um número válido em 'Quantos livros por dia?'.");
  }

  const bookList = uncompletedBooks.map(b => `"${b.title}" (${b.totalPages} páginas)`).join(', ');
  const topicList = topics.map(t => t.name).join(', ');
  const bookIdMap = JSON.stringify(uncompletedBooks.map(({id, title}) => ({id, title})));

  const prompt = `
    Você é um especialista em planejamento de estudos. Sua tarefa é criar um plano de leitura semanal para um estudante.

    Informações do Estudante:
    - Nível de Conhecimento: ${config.level}
    - Livros para Ler: ${bookList}
    - Temas de Interesse: ${topicList}
    - Livros por Dia: ${booksPerDayNum}
    - Dias da Semana para Leitura: ${config.days.join(', ')}

    Instruções e Regras OBRIGATÓRIAS:
    1. **PREENCHIMENTO COMPLETO:** O plano DEVE cobrir TODOS os dias de leitura especificados (${config.days.join(', ')}). A resposta JSON final precisa ter uma chave para cada um desses dias. Não omita nenhum dia solicitado.
    2. **DISTRIBUIÇÃO INTELIGENTE:** Distribua os livros de forma equilibrada ao longo dos dias.
    3. **VARIEDADE (se 1 livro/dia):** Se for para ler apenas um livro por dia, alterne os títulos. Evite repetir o mesmo livro em dias consecutivos.
    4. **COMBINAÇÃO (se >1 livro/dia):** Se for para ler mais de um livro por dia, combine livros de temas diferentes ou complementares (ex: um livro técnico com um de ficção).
    5. **CONSISTÊNCIA:** O número de livros por dia deve ser exatamente ${booksPerDayNum}.
    6. **MAPEAMENTO de ID:** Para o campo "bookId", use o ID exato do livro conforme a lista abaixo. É crucial que o ID corresponda.
    7. **PREENCHIMENTO ABSOLUTO:** É mais importante preencher todos os dias e slots solicitados do que garantir a variedade. Se a lista de livros for pequena para preencher tudo, **REPITA** os livros conforme necessário para completar o plano. NENHUM DIA SOLICITADO PODE FICAR VAZIO.

    Lista de Livros com IDs para Mapeamento:
    ${bookIdMap}

    Gere o plano de leitura no formato JSON, aderindo estritamente a todas as regras acima e ao schema fornecido.
  `;

  const dailyPlanItemSchema = {
    type: Type.OBJECT,
    properties: {
        bookId: { type: Type.STRING, description: "ID do livro da lista fornecida." },
        title: { type: Type.STRING, description: "Título do livro." },
    },
    required: ['bookId', 'title']
  };
  
  const schemaProperties = config.days.reduce((acc, day) => {
    acc[day] = { type: Type.ARRAY, items: dailyPlanItemSchema, description: `Plano para ${day}.` };
    return acc;
  }, {} as Record<string, any>);

  try {
    const response = await genAI.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: schemaProperties,
                required: config.days,
            }
        }
    });
    
    const jsonText = response.text.trim();
    return JSON.parse(jsonText);
  } catch (error) {
    handleApiError(error);
  }
}

export async function generateBookReadingOrder(books: Book[], topics: Topic[]): Promise<{ orderedBooks: { bookId: string; title: string }[] }> {
    const genAI = getAiInstance();
    
    const uncompletedBooks = books.filter(b => !b.completed);
    
    if (uncompletedBooks.length === 0) {
        console.warn("generateBookReadingOrder: No uncompleted books found. Returning empty order.");
        return { orderedBooks: [] };
    }

    const bookListForPrompt = uncompletedBooks.map(b => `- Título: "${b.title}", ID: ${b.id}`).join('\n');
    const topicList = topics.map(t => t.name).join(', ');

    const prompt = `
        Você é um especialista em aprendizado e planejamento de estudos. Sua tarefa é criar uma ordem de leitura lógica e eficaz para a lista de livros fornecida, com base nos temas de interesse do usuário.

        Contexto: O objetivo é construir conhecimento de forma progressiva. Comece com livros que pareçam mais conceituais, introdutórios ou fundamentais para os temas de interesse. Em seguida, posicione os livros mais densos, específicos ou avançados.

        Livros Disponíveis (com seus IDs):
        ${bookListForPrompt}

        Temas de Interesse: ${topicList}

        Analise os títulos para criar a melhor sequência pedagógica.

        Retorne um objeto JSON com uma única chave "orderedBooks". O valor desta chave deve ser um array de objetos. Cada objeto deve representar um livro na sequência recomendada e conter as chaves "bookId" (usando o ID exato fornecido) e "title". A resposta DEVE conter TODOS os livros da lista fornecida e aderir estritamente ao schema JSON.
    `;

    try {
        const response = await genAI.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        orderedBooks: {
                            type: Type.ARRAY,
                            description: "A lista de livros na ordem de leitura recomendada.",
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    bookId: { type: Type.STRING, description: "O ID original do livro." },
                                    title: { type: Type.STRING, description: "O título do livro." }
                                },
                                required: ['bookId', 'title']
                            }
                        }
                    },
                    required: ['orderedBooks']
                }
            }
        });
        const jsonText = response.text.trim();
        const parsedJson = JSON.parse(jsonText);
        
        if (!parsedJson.orderedBooks || !Array.isArray(parsedJson.orderedBooks) || parsedJson.orderedBooks.length !== uncompletedBooks.length) {
            console.error("AI response for book order is malformed or incomplete.", parsedJson);
            throw new Error("A resposta da IA para a ordem de leitura está malformada ou incompleta.");
        }
        return parsedJson;
    } catch (error) {
        handleApiError(error);
    }
}


export function createAdventureChat(): Chat {
    const genAI = getAiInstance();
    const systemInstruction = `Você é um mestre de jogo de uma aventura de texto de fantasia sombria. O jogador é um aventureiro em busca do 'Coração de Obsidiana', um artefato perdido. A cada turno, você descreverá a cena e os resultados das ações do jogador, e depois fornecerá 3-4 opções claras e distintas para a próxima ação do jogador. Sua resposta DEVE ser um JSON válido que corresponda ao schema fornecido. Comece o jogo em uma taverna sombria chamada 'O Gato Caolho', onde o jogador acabou de receber um mapa enigmático de um estranho encapuçado que desapareceu. O mapa parece mostrar uma rota através da Floresta Sussurrante. A primeira cena deve apresentar a taverna e o mapa, terminando com as primeiras escolhas do jogador.`;

    const chat = genAI.chats.create({
      model: 'gemini-2.5-flash',
      config: {
            systemInstruction,
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    scene: { type: Type.STRING, description: "A descrição vívida da cena atual e o que acontece. Mantenha em 2-3 parágrafos." },
                    choices: { 
                        type: Type.ARRAY, 
                        items: { type: Type.STRING },
                        description: "Uma lista de 3 a 4 ações que o jogador pode tomar. Devem ser concisas e claras."
                    },
                },
                required: ['scene', 'choices']
            },
        }
    });

    return chat;
}

export async function generateAdventureScene(chat: Chat, playerInput: string): Promise<{ scene: string; choices: string[] }> {
    try {
        const response = await chat.sendMessage({ message: playerInput });
        const jsonText = response.text.trim();
        
        try {
            const parsed = JSON.parse(jsonText);
            if (parsed.scene && Array.isArray(parsed.choices) && parsed.choices.length > 0) {
                return parsed;
            }
            throw new Error("Invalid JSON structure from model");
        } catch (e) {
            console.warn("Failed to parse JSON from model, attempting to salvage:", jsonText, e);
            // Tenta se recuperar de um JSON malformado, fornecendo uma opção para o jogador.
            return { scene: "A realidade treme e a sua mente se esforça para compreender o que aconteceu. O caminho a frente é incerto.", choices: ["Tentar novamente", "Desistir"] };
        }
        
    } catch (error) {
        handleApiError(error);
    }
}
