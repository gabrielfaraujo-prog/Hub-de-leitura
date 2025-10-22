import React, { useState } from 'react';
import type { Book, Topic, PlanConfig, SkillLevel, ReadingPeriod, Day } from '../types';
import { useTheme } from '../App';

interface BookManagerProps {
  books: Book[];
  setBooks: React.Dispatch<React.SetStateAction<Book[]>>;
  topics: Topic[];
  setTopics: React.Dispatch<React.SetStateAction<Topic[]>>;
  planConfig: PlanConfig;
  setPlanConfig: React.Dispatch<React.SetStateAction<PlanConfig>>;
  onGeneratePlan: () => void;
  onDeleteAllData: () => void;
  onToggleCompletion: (bookId: string) => void;
}

const suggestedTopics = ['Design', 'Filosofia', 'Comunicação', 'Arte', 'Ficção', 'História', 'Ciência', 'Psicologia', 'Tecnologia'];
const allDays: Day[] = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];

const BookManager: React.FC<BookManagerProps> = ({ books, setBooks, topics, setTopics, planConfig, setPlanConfig, onGeneratePlan, onDeleteAllData, onToggleCompletion }) => {
  const { theme } = useTheme();
  const [newBookTitle, setNewBookTitle] = useState('');
  const [newBookTotalPages, setNewBookTotalPages] = useState('');
  const [newBookFileName, setNewBookFileName] = useState('');
  const [newTopic, setNewTopic] = useState('');
  const [showTopicConfirm, setShowTopicConfirm] = useState(false);
  const [showBookConfirm, setShowBookConfirm] = useState(false);

  const activeBooks = books.filter(b => !b.completed);
  const completedBooks = books.filter(b => b.completed);

  const handleAddTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopic.trim()) return;

    const newTopics = newTopic
      .split(',')
      .map(t => t.trim())
      .filter(t => t.length > 0)
      .filter(t => !topics.some(existing => existing.name.toLowerCase() === t.toLowerCase()));
      
    if (newTopics.length > 0) {
      const topicObjects = newTopics.map(name => ({ id: `${Date.now()}-${name}`, name }));
      setTopics(prev => [...prev, ...topicObjects]);
      setNewTopic('');
      setShowTopicConfirm(true);
      setTimeout(() => setShowTopicConfirm(false), 2000);
    }
  };

  const handleRemoveTopic = (id: string) => {
    setTopics(prev => prev.filter(t => t.id !== id));
  };

  const handleAddBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (newBookTitle && newBookTotalPages) {
      const newBook: Book = { 
        id: Date.now().toString(), 
        title: newBookTitle.trim(), 
        totalPages: newBookTotalPages.trim(),
        fileName: newBookFileName.trim(),
        currentPage: '',
        completed: false,
      };
      setBooks(prev => [...prev, newBook]);
      setNewBookTitle('');
      setNewBookTotalPages('');
      setNewBookFileName('');
      setShowBookConfirm(true);
      setTimeout(() => setShowBookConfirm(false), 2000);
    }
  };

  const handleRemoveBook = (id: string) => {
    setBooks(prev => prev.filter(b => b.id !== id));
  };
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setNewBookFileName(e.target.files[0].name);
    }
  }
  
  const handleDayToggle = (day: Day) => {
    setPlanConfig(c => {
        const newDays = c.days.includes(day)
            ? c.days.filter(d => d !== day)
            : [...c.days, day];
        newDays.sort((a, b) => allDays.indexOf(a) - allDays.indexOf(b));
        return { ...c, days: newDays };
    });
  };

  return (
    <div className="w-full animate-fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        <div className="space-y-8">
          <div className={`p-6 rounded-xl ${theme.bgSecondary} ${theme.border} border ${theme.shadow}`}>
            <h2 className="text-2xl font-extrabold mb-4">1. Seus Temas de Estudo</h2>
            <form onSubmit={handleAddTopic} className="flex gap-2 mb-4">
              <input 
                type="text" 
                value={newTopic} 
                onChange={(e) => setNewTopic(e.target.value)} 
                placeholder="Design, Filosofia (use vírgula)" 
                className={`flex-grow px-4 py-2 rounded-lg ${theme.bgTertiary} focus:outline-none focus:ring-2 ${theme.focusRing}`} 
                list="topic-suggestions"
              />
              <datalist id="topic-suggestions">
                {suggestedTopics.map(topic => <option key={topic} value={topic} />)}
              </datalist>
              <button type="submit" className={`${showTopicConfirm ? 'bg-green-600 hover:bg-green-700' : theme.buttonPrimary} text-white font-bold py-2 px-4 rounded-lg transition-all duration-300 hover:scale-105`}>
                {showTopicConfirm ? 'Adicionado ✓' : 'Adicionar'}
              </button>
            </form>
            <ul className="space-y-2">{topics.map(t => (
              <li key={t.id} className={`flex justify-between items-center ${theme.bgTertiary} p-3 rounded-lg`}>
                <span className={`${theme.textPrimary}`}>{t.name}</span>
                <button 
                    onClick={() => handleRemoveTopic(t.id)} 
                    className="text-red-400 hover:text-red-300 p-1 rounded-full hover:bg-red-500/10"
                    aria-label={`Remover tema ${t.name}`}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
              </li>))}
            </ul>
          </div>

          <div className={`p-6 rounded-xl ${theme.bgSecondary} ${theme.border} border ${theme.shadow}`}>
            <h2 className="text-2xl font-extrabold mb-4">2. Sua Biblioteca</h2>
            <form onSubmit={handleAddBook} className="space-y-4 mb-4">
              <input type="text" value={newBookTitle} onChange={(e) => setNewBookTitle(e.target.value)} placeholder="Título do Livro" required className={`w-full px-4 py-2 rounded-lg ${theme.bgTertiary} focus:outline-none focus:ring-2 ${theme.focusRing}`} />
              <input type="number" value={newBookTotalPages} onChange={(e) => setNewBookTotalPages(e.target.value)} placeholder="Total de Páginas" required className={`w-full px-4 py-2 rounded-lg ${theme.bgTertiary} focus:outline-none focus:ring-2 ${theme.focusRing}`} />
              <div className={`flex items-center gap-3 text-sm p-3 rounded-lg border-dashed border-2 ${theme.border}`}>
                  <label htmlFor="file-upload" className={`cursor-pointer font-semibold ${theme.accent} hover:underline`}>Anexar Arquivo</label>
                  <input id="file-upload" type="file" className="hidden" onChange={handleFileChange} />
                  {newBookFileName && <span className={`${theme.textSecondary} truncate`}>{newBookFileName}</span>}
              </div>
              <button type="submit" className={`w-full ${showBookConfirm ? 'bg-green-600 hover:bg-green-700' : theme.buttonPrimary} font-bold py-3 px-4 rounded-lg transition-transform hover:scale-105`}>
                {showBookConfirm ? 'Livro Adicionado ✓' : 'Adicionar Livro'}
              </button>
            </form>
            
            <h3 className="text-lg font-bold mt-6 mb-3">Livros Ativos</h3>
            <ul className="space-y-2 max-h-48 overflow-y-auto mb-4 pr-2">{activeBooks.map(b => (<li key={b.id} className={`flex justify-between items-center ${theme.bgTertiary} p-3 rounded-lg`}><span className={`${theme.textPrimary} truncate pr-2`}>{b.title} ({b.totalPages} pgs)</span><div className="flex-shrink-0 flex gap-2"><button onClick={() => onToggleCompletion(b.id)} className="text-green-400 hover:text-green-300 text-xs font-bold">CONCLUIR</button><button onClick={() => handleRemoveBook(b.id)} className="text-red-400 hover:text-red-300 text-xs font-bold">REMOVER</button></div></li>))}</ul>
            
            {completedBooks.length > 0 && <>
              <h3 className="text-lg font-bold mt-6 mb-3">Livros Concluídos</h3>
              <ul className="space-y-2 max-h-48 overflow-y-auto pr-2">{completedBooks.map(b => (<li key={b.id} className={`flex justify-between items-center ${theme.bgTertiary} p-3 rounded-lg opacity-70`}><span className={`${theme.textPrimary} truncate pr-2 line-through`}>{b.title}</span><div className="flex-shrink-0 flex gap-2"><button onClick={() => onToggleCompletion(b.id)} className="text-yellow-400 hover:text-yellow-300 text-xs font-bold">REATIVAR</button><button onClick={() => handleRemoveBook(b.id)} className="text-red-400 hover:text-red-300 text-xs font-bold">REMOVER</button></div></li>))}</ul>
            </>}
          </div>
        </div>

        <div className={`p-6 rounded-xl ${theme.bgSecondary} ${theme.border} border ${theme.shadow} flex flex-col`}>
          <h2 className="text-2xl font-extrabold mb-4">3. Preferências do Plano</h2>
          <div className="space-y-6 flex-grow">
            <div>
              <label className={`block mb-2 text-sm font-medium ${theme.textSecondary}`}>Seu nível de conhecimento</label>
              <select value={planConfig.level} onChange={e => setPlanConfig(c => ({...c, level: e.target.value as SkillLevel}))} className={`w-full p-3 rounded-lg ${theme.bgTertiary} border ${theme.border} focus:outline-none focus:ring-2 ${theme.focusRing}`}>
                <option>Básico</option><option>Intermediário</option><option>Avançado</option>
              </select>
            </div>
             <div>
                <label className={`block mb-2 text-sm font-medium ${theme.textSecondary}`}>Sua meta diária</label>
                 <div className="flex gap-4 mb-2">
                    <label className={`flex items-center gap-2 cursor-pointer p-2 rounded-lg transition-colors hover:${theme.bgTertiary}`}>
                      <input type="radio" name="readingMode" value="pages" checked={planConfig.readingMode === 'pages'} onChange={() => setPlanConfig(c => ({...c, readingMode: 'pages'}))} className={`form-radio ${theme.accent}`} />
                      Páginas
                    </label>
                    <label className={`flex items-center gap-2 cursor-pointer p-2 rounded-lg transition-colors hover:${theme.bgTertiary}`}>
                      <input type="radio" name="readingMode" value="minutes" checked={planConfig.readingMode === 'minutes'} onChange={() => setPlanConfig(c => ({...c, readingMode: 'minutes'}))} className={`form-radio ${theme.accent}`} />
                      Minutos
                    </label>
                </div>
                <input type="number" min="1" value={planConfig.readingGoal} onChange={e => setPlanConfig(c => ({...c, readingGoal: parseInt(e.target.value,10) || 1}))} className={`w-full p-3 rounded-lg ${theme.bgTertiary} border ${theme.border} focus:outline-none focus:ring-2 ${theme.focusRing}`} />
            </div>
            <div>
              <label className={`block mb-2 text-sm font-medium ${theme.textSecondary}`}>Dias de Leitura (Plano Semanal)</label>
              <div className="flex flex-wrap gap-2">
                  {allDays.map(day => (
                      <button
                          key={day}
                          onClick={() => handleDayToggle(day)}
                          className={`px-3 py-1.5 text-sm rounded-full font-semibold transition-all duration-200 ${
                              planConfig.days.includes(day)
                                  ? `${theme.gradient} text-white shadow-md`
                                  : `${theme.buttonSecondary}`
                          }`}
                      >
                          {day.substring(0,3)}
                      </button>
                  ))}
              </div>
            </div>
            <div>
              <label className={`block mb-2 text-sm font-medium ${theme.textSecondary}`}>Quantos livros por dia? (Plano Semanal)</label>
              <input type="number" min="1" max="5" value={planConfig.booksPerDay} onChange={e => setPlanConfig(c => ({...c, booksPerDay: parseInt(e.target.value,10)}))} className={`w-full p-3 rounded-lg ${theme.bgTertiary} border ${theme.border} focus:outline-none focus:ring-2 ${theme.focusRing}`} />
            </div>
            <div>
              <label className={`block mb-2 text-sm font-medium ${theme.textSecondary}`}>Período de leitura preferido</label>
              <select value={planConfig.period} onChange={e => setPlanConfig(c => ({...c, period: e.target.value as ReadingPeriod}))} className={`w-full p-3 rounded-lg ${theme.bgTertiary} border ${theme.border} focus:outline-none focus:ring-2 ${theme.focusRing}`}>
                <option>Manhã</option><option>Tarde</option><option>Noite</option>
              </select>
            </div>
            <div>
              <label className={`block mb-2 text-sm font-medium ${theme.textSecondary}`}>Horário de início</label>
              <input type="time" value={planConfig.time} onChange={e => setPlanConfig(c => ({...c, time: e.target.value}))} className={`w-full p-3 rounded-lg ${theme.bgTertiary} border ${theme.border} focus:outline-none focus:ring-2 ${theme.focusRing}`} />
            </div>
          </div>
          <button onClick={onGeneratePlan} disabled={activeBooks.length === 0 || topics.length === 0 || planConfig.days.length === 0} className={`w-full ${theme.gradient} text-white font-bold py-4 px-4 mt-8 rounded-lg transition-all duration-300 text-lg disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-xl hover:scale-105`}>
            Gerar Plano de Leitura com IA
          </button>
        </div>
      </div>

      <div className={`mt-8 p-6 rounded-xl ${theme.bgSecondary} ${theme.border} border ${theme.shadow}`}>
        <h3 className="text-xl font-bold mb-4 text-red-500">Zona de Perigo</h3>
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className={`${theme.textSecondary} text-sm max-w-prose`}>
            Esta ação irá apagar permanentemente todos os seus livros, temas e o plano de leitura. 
            A aplicação será restaurada para o estado inicial.
          </p>
          <button 
            onClick={onDeleteAllData} 
            className="bg-red-800 hover:bg-red-900 text-white font-bold py-2 px-4 rounded-lg transition-colors flex-shrink-0"
          >
            Apagar Meus Dados
          </button>
        </div>
      </div>
    </div>
  );
};

export default BookManager;