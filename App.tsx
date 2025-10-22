import React, { useState, useEffect, useCallback, createContext, useContext } from 'react';
import type { Theme, Book, Topic, PlanConfig, WeeklyPlan, LongTermPlan } from './types';
import { themes } from './themes';
import ThemeSwitcher from './components/ThemeSwitcher';
import BookManager from './components/BookManager';
import ReadingPlan from './components/ReadingPlan';
import Summarizer from './components/Summarizer';
import Recommender from './components/Recommender';
import LongTermPlanComponent from './components/LongTermPlan';
import { defaultBooks, defaultTopics } from './data/defaultData';
import { generateReadingPlan, generateBookReadingOrder } from './services/geminiService';
import LoadingIndicator from './components/LoadingIndicator';
import SpectatorView from './components/SpectatorView';
import TextAdventureGame from './components/TextAdventureGame';
import ApiKeyModal from './components/ApiKeyModal';

type View = 'manager' | 'plan' | 'summary' | 'recommender' | 'long_term' | 'text_adventure';
type ThemeMode = 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  setThemeName: (themeName: string) => void;
  setThemeMode: (themeMode: ThemeMode) => void;
  themeMode: ThemeMode;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);
export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) throw new Error("useTheme must be used within a ThemeProvider");
    return context;
};

const useStickyState = <T,>(defaultValue: T, key: string): [T, React.Dispatch<React.SetStateAction<T>>] => {
  const [value, setValue] = useState<T>(() => {
    const stickyValue = window.localStorage.getItem(key);
    return stickyValue !== null
      ? JSON.parse(stickyValue)
      : defaultValue;
  });
  useEffect(() => {
    window.localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);
  return [value, setValue];
};

const ApiKeySetupScreen: React.FC = () => {
    const { theme } = useTheme();
    const [apiKey, setApiKey] = useState('');

    const handleSaveKey = () => {
        if (apiKey.trim()) {
            window.localStorage.setItem('user_api_key', apiKey.trim());
            window.location.reload();
        }
    };

    return (
        <div className={`p-8 rounded-xl ${theme.bgSecondary} ${theme.border} border ${theme.shadow} max-w-2xl mx-auto animate-fade-in`}>
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-800/50 mb-4">
                 <svg className="h-6 w-6 text-red-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
            </div>
            <h2 className="text-2xl font-extrabold mb-3 text-center">Configuração da Chave de API Necessária</h2>
            <p className={`${theme.textSecondary} mb-6 text-center`}>
                Para usar os recursos de IA, o aplicativo precisa da sua chave de API do Google Gemini.
            </p>
            
            <div className="space-y-4">
                 <div>
                    <label htmlFor="api-key-input" className="block mb-2 text-sm font-medium">Sua Chave de API do Google AI Studio</label>
                    <input 
                        id="api-key-input"
                        type="password" 
                        value={apiKey}
                        onChange={(e) => setApiKey(e.target.value)}
                        placeholder="Cole sua chave aqui"
                        className={`w-full px-4 py-2 rounded-lg ${theme.bgTertiary} border ${theme.border} focus:outline-none focus:ring-2 ${theme.focusRing}`}
                    />
                 </div>
                 <button 
                    onClick={handleSaveKey}
                    className={`w-full ${theme.buttonPrimary} font-bold py-3 px-4 rounded-lg transition-transform hover:scale-105 disabled:opacity-50`}
                    disabled={!apiKey.trim()}
                 >
                    Salvar e Iniciar Aplicativo
                 </button>
            </div>
             <p className={`${theme.textSecondary} mt-4 text-xs text-center`}>
                Sua chave é salva apenas no seu navegador e não é enviada para nenhum outro lugar.
            </p>

            <details className="mt-8 text-sm">
                <summary className={`cursor-pointer ${theme.textSecondary} hover:underline`}>Não sabe onde encontrar a chave ou está usando uma plataforma com "Secrets"?</summary>
                <div className={`${theme.bgTertiary} p-4 rounded-lg text-left mt-2`}>
                    <p className="font-semibold mb-2">Onde obter sua chave:</p>
                    <ol className="list-decimal list-inside mb-4 space-y-1">
                        <li>Acesse o <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className={`font-semibold ${theme.accent}`}>Google AI Studio</a>.</li>
                        <li>Clique em <strong>"Create API key"</strong> para gerar uma nova chave.</li>
                        <li>Copie a chave gerada e cole no campo acima.</li>
                    </ol>
                    <p className="font-semibold mb-2">Para plataformas com "Secrets" (como Replit):</p>
                     <p>
                        Se você preferir, pode configurar a chave usando o painel <strong>"Secrets"</strong>.
                    </p>
                    <ol className="list-decimal list-inside mt-3 space-y-1">
                        <li>Encontre o painel <strong>Secrets</strong> (ícone de chave 🔑).</li>
                        <li>Crie um secret com o nome <strong><code>API_KEY</code></strong> e cole sua chave no valor.</li>
                        <li>Salve e atualize a página.</li>
                    </ol>
                </div>
            </details>
        </div>
    );
};

const App: React.FC = () => {
    const [themeName, setThemeName] = useStickyState<string>('minimalist', 'themeName');
    const [themeMode, setThemeMode] = useStickyState<ThemeMode>('dark', 'themeMode');
    const theme = themes[themeName]?.[themeMode] || themes['minimalist']['dark'];

    const [view, setView] = useStickyState<View>('manager', 'currentView');
    const [books, setBooks] = useStickyState<Book[]>(defaultBooks, 'books');
    const [topics, setTopics] = useStickyState<Topic[]>(defaultTopics, 'topics');
    const [planConfig, setPlanConfig] = useStickyState<PlanConfig>({
        level: 'Intermediário',
        booksPerDay: 2,
        period: 'Noite',
        time: '21:00',
        days: ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta'],
        readingMode: 'pages',
        readingGoal: 20,
    }, 'planConfig');
    const [weeklyPlan, setWeeklyPlan] = useStickyState<WeeklyPlan | null>(null, 'weeklyPlan');
    const [longTermPlan, setLongTermPlan] = useStickyState<LongTermPlan | null>(null, 'longTermPlan');

    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false);
    
    // A chave de API é verificada a partir do localStorage ou das variáveis de ambiente.
    const apiKeyIsSet = process.env.API_KEY || window.localStorage.getItem('user_api_key');

    const handleGeneratePlan = async () => {
      if (planConfig.days.length === 0) {
        setError("Por favor, selecione pelo menos um dia para o plano de leitura.");
        return;
      }
      setIsLoading(true);
      setError(null);
      try {
        const activeBooks = books.filter(b => !b.completed);
        const [weeklyPlan, orderedBooksResult] = await Promise.all([
            generateReadingPlan(activeBooks, topics, planConfig),
            generateBookReadingOrder(activeBooks, topics)
        ]);
        
        setWeeklyPlan(weeklyPlan);

        const pagesPerDay = planConfig.readingMode === 'pages'
            ? planConfig.readingGoal
            : Math.max(1, Math.round(planConfig.readingGoal / 1.5)); // Avg 1.5 min/page, ensure at least 1 page

        let currentDate = new Date();
        const calculatedLongTermPlan: LongTermPlan = orderedBooksResult.orderedBooks.map(orderedBook => {
            const bookDetails = activeBooks.find(b => b.id === orderedBook.bookId);
            if (!bookDetails) return null;

            const totalPages = parseInt(bookDetails.totalPages, 10);
            if (totalPages <= 0 || pagesPerDay <= 0) return null;

            const durationDays = Math.ceil(totalPages / pagesPerDay);
            const startDate = new Date(currentDate);
            const endDate = new Date(currentDate);
            endDate.setDate(endDate.getDate() + durationDays - 1);

            const planEntry = {
                bookId: bookDetails.id,
                title: bookDetails.title,
                startDate: startDate.toISOString(),
                endDate: endDate.toISOString(),
                durationDays,
            };

            currentDate.setDate(currentDate.getDate() + durationDays);
            return planEntry;
        }).filter((entry): entry is NonNullable<typeof entry> => entry !== null);

        setLongTermPlan(calculatedLongTermPlan);
        setView('long_term');

      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Ocorreu um erro desconhecido.';
        if (errorMessage.includes('Sua chave de API parece inválida')) {
            window.localStorage.removeItem('user_api_key');
            window.location.reload();
        } else {
            setError(errorMessage);
        }
      } finally {
        setIsLoading(false);
      }
    };
    
    const handleResetPlan = () => {
      if (window.confirm("Tem certeza que deseja apagar seu plano de leitura e começar de novo?")) {
        setWeeklyPlan(null);
        setLongTermPlan(null);
        setView('manager');
      }
    };
    
    const handleSaveProgress = (bookId: string, page: string) => {
      setBooks(currentBooks => currentBooks.map(b => b.id === bookId ? { ...b, currentPage: page } : b));
    };

    const handleToggleCompletion = (bookId: string) => {
        setBooks(currentBooks => currentBooks.map(b => b.id === bookId ? { ...b, completed: !b.completed } : b));
    };

    const handleDeleteAllData = () => {
      if (window.confirm("ATENÇÃO: Isso apagará TODOS os seus dados (livros, temas, plano) e restaurará o app para o estado inicial. Deseja continuar?")) {
        setBooks(defaultBooks);
        setTopics(defaultTopics);
        setWeeklyPlan(null);
        setLongTermPlan(null);
        setView('manager');
      }
    };
    
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('mode') === 'spectator') {
        return <SpectatorView />;
    }

    const renderView = () => {
      if (isLoading) {
        return <div className="flex flex-col items-center justify-center my-12"><LoadingIndicator /><p className="mt-4">Gerando plano com IA...</p></div>
      }
      switch (view) {
        case 'manager':
          return <BookManager books={books} setBooks={setBooks} topics={topics} setTopics={setTopics} planConfig={planConfig} setPlanConfig={setPlanConfig} onGeneratePlan={handleGeneratePlan} onDeleteAllData={handleDeleteAllData} onToggleCompletion={handleToggleCompletion} />;
        case 'plan':
          return weeklyPlan ? <ReadingPlan plan={weeklyPlan} books={books} planConfig={planConfig} onSaveProgress={handleSaveProgress} onResetPlan={handleResetPlan} onToggleCompletion={handleToggleCompletion} /> : <div className="text-center p-8">Você ainda não gerou um plano. Volte ao Gerenciador para começar.</div>;
        case 'summary':
          return <Summarizer books={books} />;
        case 'recommender':
          return <Recommender books={books} topics={topics} />;
        case 'long_term':
          return longTermPlan ? <LongTermPlanComponent plan={longTermPlan} onResetPlan={handleResetPlan} /> : <div className="text-center p-8">Você ainda não gerou um plano. Volte ao Gerenciador para começar.</div>;
        case 'text_adventure':
          return <TextAdventureGame />;
        default:
          return <BookManager books={books} setBooks={setBooks} topics={topics} setTopics={setTopics} planConfig={planConfig} setPlanConfig={setPlanConfig} onGeneratePlan={handleGeneratePlan} onDeleteAllData={handleDeleteAllData} onToggleCompletion={handleToggleCompletion} />;
      }
    };

    const NavButton: React.FC<{ targetView: View; currentView: View; children: React.ReactNode; tooltip: string }> = ({ targetView, currentView, children, tooltip }) => (
      <button 
          onClick={() => setView(targetView)} 
          className={`relative group p-3 rounded-lg transition-colors duration-200 ${currentView === targetView ? `${theme.bgTertiary} ${theme.accent}` : `${theme.textSecondary} hover:${theme.bgTertiary}`}`}
          aria-label={tooltip}
      >
          {children}
          <span className="absolute left-1/2 -translate-x-1/2 top-full mt-2 w-max bg-black/70 text-white text-xs rounded py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
              {tooltip}
          </span>
      </button>
    );

    return (
        <ThemeContext.Provider value={{ theme, setThemeName, setThemeMode, themeMode }}>
            <div className={`${theme.bgPrimary} ${theme.textPrimary} ${theme.font} min-h-screen`}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <header className="py-6 flex justify-between items-center">
                        <div className="flex items-center gap-2">
                             <svg className={`w-8 h-8 ${theme.accent}`} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>
                             <h1 className="text-xl md:text-2xl font-bold">Hub de Leitura <span className={`text-transparent bg-clip-text ${theme.gradient}`}>Inteligente</span></h1>
                        </div>
                         <div className="flex items-center gap-2 sm:gap-4">
                            <button
                                onClick={() => setIsApiKeyModalOpen(true)}
                                className={`p-2 rounded-full ${theme.bgSecondary} ${theme.border} border hover:opacity-80 transition-opacity`}
                                aria-label="Configurar Chave de API"
                                title="Configurar Chave de API"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25a3 3 0 013 3m3 0a6 6 0 01-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1121.75 8.25z" />
                                </svg>
                            </button>
                            <ThemeSwitcher />
                        </div>
                    </header>

                    {!apiKeyIsSet ? (
                        <main className="py-12">
                            <ApiKeySetupScreen />
                        </main>
                    ) : (
                        <>
                            <nav className={`flex justify-center items-center gap-2 sm:gap-4 p-2 mb-8 rounded-xl ${theme.bgSecondary} ${theme.border} border sticky top-4 z-10 backdrop-blur-sm bg-opacity-80`}>
                                <NavButton targetView="manager" currentView={view} tooltip="Gerenciar Livros e Plano">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
                                </NavButton>
                                <NavButton targetView="long_term" currentView={view} tooltip="Linha do Tempo">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                </NavButton>
                                <NavButton targetView="plan" currentView={view} tooltip="Plano Semanal">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>
                                </NavButton>
                                <NavButton targetView="summary" currentView={view} tooltip="Resumo com IA">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" /></svg>
                                </NavButton>
                                <NavButton targetView="recommender" currentView={view} tooltip="Recomendações com IA">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
                                </NavButton>
                                <NavButton targetView="text_adventure" currentView={view} tooltip="Aventura de Texto">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M11 4a2 2 0 114 0v1a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-1a2 2 0 100 4h1a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-1a2 2 0 10-4 0v1a1 1 0 01-1 1H7a1 1 0 01-1-1v-3a1 1 0 00-1-1H4a2 2 0 110-4h1a1 1 0 001-1V7a1 1 0 011-1h3a1 1 0 001-1V4z" /></svg>
                                </NavButton>
                            </nav>

                            <main className="pb-12">
                                {error && (
                                    <div className="bg-red-900/50 border border-red-700 text-red-200 p-4 rounded-lg mb-6 text-center">
                                        <strong>Erro:</strong> {error}
                                    </div>
                                )}
                                {renderView()}
                            </main>
                        </>
                    )}
                </div>
                {isApiKeyModalOpen && (
                    <ApiKeyModal onClose={() => {
                        setIsApiKeyModalOpen(false);
                        // Recarregar para garantir que o serviço de IA e outras partes do aplicativo usem a nova chave.
                        window.location.reload();
                    }} />
                )}
            </div>
        </ThemeContext.Provider>
    );
};

export default App;