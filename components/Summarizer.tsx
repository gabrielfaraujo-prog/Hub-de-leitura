import React, { useState, useEffect } from 'react';
import type { Book } from '../types';
import { generateSummary } from '../services/geminiService';
import LoadingIndicator from './LoadingIndicator';
import { useTheme } from '../App';

interface SummarizerProps {
    books: Book[];
}

const Summarizer: React.FC<SummarizerProps> = ({ books }) => {
  const { theme } = useTheme();
  const [bookTitle, setBookTitle] = useState('');
  const [pageNumber, setPageNumber] = useState('');
  const [selectedBookId, setSelectedBookId] = useState('');
  const [summary, setSummary] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
      const selectedBook = books.find(b => b.id === selectedBookId);
      if (selectedBook) {
          setBookTitle(selectedBook.title);
          setPageNumber(selectedBook.currentPage);
      } else {
          setBookTitle('');
          setPageNumber('');
      }
  }, [selectedBookId, books]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookTitle) {
      setError('Por favor, selecione ou digite um título.');
      return;
    }
    
    setIsLoading(true);
    setError(null);
    setSummary('');

    try {
      const result = await generateSummary(bookTitle, pageNumber);
      setSummary(result);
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

  return (
    <div className="w-full animate-fade-in">
      <div className={`text-center p-6 rounded-lg ${theme.bgSecondary} ${theme.border} border mb-8`}>
        <h2 className="text-3xl font-extrabold mb-2">Resumo com IA</h2>
        <p className={`${theme.textSecondary}`}>
          Não lembra onde parou? Selecione um livro da sua lista ou digite os detalhes para obter um resumo rápido.
        </p>
      </div>

      <form onSubmit={handleGenerate} className={`p-6 rounded-lg ${theme.bgSecondary} ${theme.border} border mb-6`}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
                <label className={`block mb-1 text-sm ${theme.textSecondary}`}>Selecione da sua lista</label>
                <select 
                    value={selectedBookId} 
                    onChange={e => setSelectedBookId(e.target.value)}
                    className={`w-full p-2 rounded ${theme.bgTertiary}`}
                >
                    <option value="">-- Seus Livros --</option>
                    {books.map(book => (
                        <option key={book.id} value={book.id}>{book.title}</option>
                    ))}
                </select>
            </div>
             <div>
                <label className={`block mb-1 text-sm ${theme.textSecondary}`}>Página que parou</label>
                <input
                    type="number"
                    value={pageNumber}
                    onChange={(e) => setPageNumber(e.target.value)}
                    placeholder="Ex: 123"
                    className={`w-full p-2 rounded ${theme.bgTertiary}`}
                />
            </div>
             <div className="md:col-span-2">
                <label className={`block mb-1 text-sm ${theme.textSecondary}`}>Ou digite o Título do Livro</label>
                <input
                    type="text"
                    value={bookTitle}
                    onChange={(e) => setBookTitle(e.target.value)}
                    placeholder="Ex: O Senhor dos Anéis"
                    className={`w-full p-2 rounded ${theme.bgTertiary}`}
                />
            </div>
        </div>
        <button type="submit" disabled={isLoading} className={`w-full font-bold py-3 px-4 mt-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${theme.buttonPrimary}`}>
          {isLoading ? 'Gerando...' : 'Gerar Resumo'}
        </button>
      </form>

      {isLoading && <LoadingIndicator />}
      {error && <div className="text-center p-4 bg-red-900/50 border border-red-700 rounded-lg"><p>{error}</p></div>}
      {summary && (
        <div className={`p-6 rounded-lg ${theme.bgSecondary} ${theme.border} border animate-fade-in`}>
            <h3 className={`text-2xl font-bold ${theme.accent} mb-4`}>Seu Resumo:</h3>
            <p className="whitespace-pre-wrap">{summary}</p>
        </div>
      )}
    </div>
  );
};

export default Summarizer;