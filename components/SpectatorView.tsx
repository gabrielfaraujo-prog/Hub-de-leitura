import React, { useState, useEffect, useMemo } from 'react';
import type { Theme, Book, WeeklyPlan, LongTermPlan, Day } from '../types';
import { themes } from '../themes';

const useStickyState = <T,>(defaultValue: T, key: string): [T] => {
  const [value] = useState<T>(() => {
    try {
      const stickyValue = window.localStorage.getItem(key);
      return stickyValue !== null ? JSON.parse(stickyValue) : defaultValue;
    } catch {
      return defaultValue;
    }
  });
  return [value];
};

const SpectatorView: React.FC = () => {
    const [themeName] = useStickyState<string>('minimalist', 'themeName');
    const [themeMode] = useStickyState<'light' | 'dark'>('dark', 'themeMode');
    const theme = themes[themeName]?.[themeMode] || themes['minimalist']['dark'];

    const [books] = useStickyState<Book[]>([], 'books');
    const [weeklyPlan] = useStickyState<WeeklyPlan | null>(null, 'weeklyPlan');
    const [longTermPlan] = useStickyState<LongTermPlan | null>(null, 'longTermPlan');

    const todayDayName = new Date().toLocaleDateString('pt-BR', { weekday: 'long' });
    const capitalizedToday: Day = (todayDayName.charAt(0).toUpperCase() + todayDayName.slice(1)).replace('-feira', '') as Day;

    const todaysReading = weeklyPlan ? weeklyPlan[capitalizedToday] : null;
    
    const allDays: Day[] = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];
    const planDays = useMemo(() => {
        if (!weeklyPlan) return [];
        return (Object.keys(weeklyPlan) as Day[]).sort((a, b) => allDays.indexOf(a) - allDays.indexOf(b));
    }, [weeklyPlan]);

    const formatLocaleDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
    };

    if (!weeklyPlan && !longTermPlan) {
        return (
             <div className={`flex flex-col items-center justify-center text-center min-h-screen p-4 ${theme.bgPrimary} ${theme.textPrimary} ${theme.font}`}>
                <h1 className="text-3xl font-bold mb-2">Hub de Leitura</h1>
                <p className={`${theme.textSecondary}`}>Nenhum plano de leitura encontrado.</p>
                <p className={`${theme.textSecondary} mt-4 text-sm`}>Abra a versão completa do aplicativo para criar um.</p>
                 <a href="/" className={`mt-6 ${theme.buttonPrimary} font-bold py-2 px-4 rounded-lg`}>
                    Abrir App Completo
                </a>
            </div>
        )
    }

    return (
        <div className={`min-h-screen p-4 sm:p-6 ${theme.bgPrimary} ${theme.textPrimary} ${theme.font} transition-colors duration-500`}>
            <header className="text-center mb-6">
                 <h1 className="text-3xl md:text-4xl font-extrabold">
                    <span className={`text-transparent bg-clip-text ${theme.gradient}`}>
                      Meu Plano de Leitura
                    </span>
                </h1>
            </header>
            
            <main className="max-w-4xl mx-auto space-y-8 pb-20">
                {todaysReading && todaysReading.length > 0 && (
                    <section>
                         <h2 className={`text-2xl font-bold mb-4 ${theme.accent}`}>Leitura de Hoje ({capitalizedToday})</h2>
                        <div className="space-y-3">
                            {todaysReading.map(item => {
                                const book = books.find(b => b.id === item.bookId);
                                return (
                                    <div key={item.bookId} className={`p-4 rounded-xl ${theme.bgSecondary} ${theme.border} border`}>
                                        <p className="font-bold text-lg">{item.title}</p>
                                        {book && <p className={`text-sm ${theme.textSecondary}`}>Progresso: {book.currentPage || '0'}/{book.totalPages} páginas</p>}
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                )}

                {weeklyPlan && (
                    <section>
                         <h2 className={`text-2xl font-bold mb-4 ${theme.accent}`}>Plano da Semana</h2>
                         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {planDays.map(day => (
                                <div key={day} className={`p-3 rounded-lg ${day === capitalizedToday ? theme.bgTertiary : theme.bgSecondary} ${theme.border} border`}>
                                    <h3 className="font-bold text-center mb-2">{day}</h3>
                                    <ul className="text-sm space-y-1 pl-2">
                                        {weeklyPlan[day]?.map(item => (
                                            <li key={item.bookId} className={`${theme.textSecondary} truncate`}>- {item.title}</li>
                                        ))}
                                        {(weeklyPlan[day] || []).length === 0 && <li className={`${theme.textSecondary} text-xs italic`}>Nenhuma leitura.</li>}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {longTermPlan && (
                     <section>
                         <h2 className={`text-2xl font-bold mb-4 ${theme.accent}`}>Linha do Tempo</h2>
                         <div className="space-y-2">
                            {longTermPlan.map(entry => (
                                <div key={entry.bookId} className={`p-3 rounded-lg ${theme.bgSecondary} ${theme.border} border flex flex-col sm:flex-row justify-between sm:items-center gap-1 sm:gap-4`}>
                                    <p className="font-semibold truncate pr-4">{entry.title}</p>
                                    <p className={`text-sm ${theme.bgTertiary} ${theme.textSecondary} font-medium py-1 px-3 rounded-full flex-shrink-0`}>{formatLocaleDate(entry.startDate)} - {formatLocaleDate(entry.endDate)}</p>
                                </div>
                            ))}
                        </div>
                    </section>
                )}
            </main>

            <a href="/" title="Abrir App Completo" className={`fixed bottom-6 right-6 w-14 h-14 rounded-full ${theme.gradient} text-white flex items-center justify-center shadow-lg hover:scale-110 transition-transform`}>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3 5a2 2 0 012-2h10a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V5zm2 1h10v1H5V6zM5 9h10v1H5V9zm0 3h5v1H5v-1z" clipRule="evenodd" /></svg>
            </a>
        </div>
    );
};

export default SpectatorView;
