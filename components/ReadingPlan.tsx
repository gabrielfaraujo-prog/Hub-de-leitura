import React, { useState, useEffect, useMemo } from 'react';
import type { WeeklyPlan, Day, Book, DailyPlanItem, PlanConfig } from '../types';
import { useTheme } from '../App';
import MusicPlayer from './MusicPlayer';

const SESSION_DURATION = 10 * 60;

const ProgressBar: React.FC<{ current: number; total: number }> = ({ current, total }) => {
    const { theme } = useTheme();
    const percentage = total > 0 ? (current / total) * 100 : 0;
    return (
        <div className={`w-full h-2.5 rounded-full ${theme.bgTertiary} overflow-hidden ${theme.border} border`}>
            <div className={`${theme.gradient} h-full rounded-full transition-all duration-500`} style={{ width: `${percentage}%` }}></div>
        </div>
    );
};

interface SessionCardProps {
  book: Book;
  onSave: (bookId: string, page: string) => void;
  onToggleCompletion: (bookId: string) => void;
}

const SessionCard: React.FC<SessionCardProps> = ({ book, onSave, onToggleCompletion }) => {
  const { theme } = useTheme();
  const [page, setPage] = useState(book.currentPage);
  const [timeLeft, setTimeLeft] = useState(SESSION_DURATION);
  const [isTimerActive, setIsTimerActive] = useState(false);
  const [showSaveConfirm, setShowSaveConfirm] = useState(false);

  useEffect(() => { setPage(book.currentPage); }, [book.currentPage]);
  
  const handlePageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const totalPages = parseInt(book.totalPages, 10);
    const currentPage = parseInt(value, 10);

    if (value === '') {
        setPage('');
        return;
    }
    
    if (isNaN(currentPage)) {
        return;
    }

    if (currentPage < 0) {
        setPage('0');
        return;
    }
    
    if (!isNaN(totalPages) && currentPage > totalPages) {
        setPage(book.totalPages);
    } else {
        setPage(value);
    }
  };
  
  const handleSaveClick = () => {
    onSave(book.id, page);
    setShowSaveConfirm(true);
    setTimeout(() => setShowSaveConfirm(false), 2000);
  }

  useEffect(() => {
    if (!isTimerActive || timeLeft <= 0) {
      if (timeLeft <= 0) {
        setIsTimerActive(false);
        new Audio('https://actions.google.com/sounds/v1/alarms/alarm_clock.ogg').play();
      }
      return;
    }
    const intervalId = setInterval(() => setTimeLeft(t => t - 1), 1000);
    return () => clearInterval(intervalId);
  }, [isTimerActive, timeLeft]);

  const toggleTimer = () => {
      if (isTimerActive) setTimeLeft(SESSION_DURATION);
      setIsTimerActive(!isTimerActive);
  };
  const formatTime = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  
  if (book.completed) {
      return (
          <div className={`p-4 rounded-xl ${theme.bgTertiary} ${theme.border} border flex flex-col gap-3 opacity-60 ${theme.shadow}`}>
              <p className="font-bold truncate text-center line-through" title={book.title}>{book.title}</p>
              <div className="text-center font-bold text-green-400 py-8">
                  Concluído! 🎉
              </div>
          </div>
      );
  }

  return (
    <div className={`p-4 rounded-xl ${theme.bgTertiary} ${theme.border} border flex flex-col gap-4 ${theme.shadow} transition-all duration-300 hover:shadow-xl`}>
        <p className="font-bold truncate text-center" title={book.title}>{book.title}</p>
        <ProgressBar current={parseInt(page) || 0} total={parseInt(book.totalPages) || 0} />
        <div className="flex gap-2 items-center text-sm">
            <input type="number" value={page} min="0" onChange={handlePageChange} placeholder="Pág." className={`w-20 text-center py-2 rounded-lg ${theme.bgPrimary} border ${theme.border} focus:outline-none focus:ring-2 ${theme.focusRing}`} />
            <span className={`${theme.textSecondary}`}>/ {book.totalPages} pgs</span>
            <button onClick={handleSaveClick} className={`ml-auto text-xs font-bold py-2 px-3 rounded-lg ${showSaveConfirm ? 'bg-green-600 hover:bg-green-700 text-white' : theme.buttonPrimary} transition-all duration-300 hover:scale-105`}>
              {showSaveConfirm ? 'Salvo ✓' : 'Salvar'}
            </button>
        </div>
        <div className="flex gap-2">
            <button onClick={toggleTimer} className={`w-full font-bold py-2 px-2 rounded-lg transition-colors text-sm ${isTimerActive ? 'bg-red-600 hover:bg-red-700 text-white' : `${theme.bgPrimary} hover:opacity-80 border ${theme.border}`}`}>
                {isTimerActive ? `Parar ${formatTime(timeLeft)}` : '▶ Iniciar 10 min'}
            </button>
             <button onClick={() => onToggleCompletion(book.id)} title="Marcar como Concluído" className={`font-bold py-2 px-3 rounded-lg transition-colors text-sm bg-green-600 hover:bg-green-700 text-white transition-transform hover:scale-110`}>
                ✔
            </button>
        </div>
    </div>
  );
};

interface ReadingPlanProps {
  plan: WeeklyPlan;
  books: Book[];
  planConfig: PlanConfig;
  onSaveProgress: (bookId: string, page: string) => void;
  onResetPlan: () => void;
  onToggleCompletion: (bookId: string) => void;
}

const dayMap: Record<Day, string> = { 'Domingo': 'SU', 'Segunda': 'MO', 'Terça': 'TU', 'Quarta': 'WE', 'Quinta': 'TH', 'Sexta': 'FR', 'Sábado': 'SA' };
const allDays: Day[] = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];

const ReadingPlan: React.FC<ReadingPlanProps> = ({ plan, books, planConfig, onSaveProgress, onResetPlan, onToggleCompletion }) => {
  const { theme } = useTheme();

  const getGoogleCalendarLink = useMemo(() => {
    if (!planConfig.time || planConfig.days.length === 0) return '#';

    const today = new Date();
    const currentDayOfWeek = (today.getDay() + 6) % 7; // Monday=0, Sunday=6
    const firstPlanDay = planConfig.days.map(d => allDays.indexOf(d)).sort()[0];
    
    let daysToAdd = (firstPlanDay - currentDayOfWeek + 7) % 7;
    if (daysToAdd === 0 && new Date().getHours() > parseInt(planConfig.time.split(':')[0], 10)) {
        daysToAdd = 7;
    }

    const firstSessionDate = new Date();
    firstSessionDate.setDate(today.getDate() + daysToAdd);

    const [hours, minutes] = planConfig.time.split(':');
    firstSessionDate.setHours(parseInt(hours, 10), parseInt(minutes, 10), 0, 0);

    const durationMinutes = 10 * (planConfig.booksPerDay || 1);
    const endTime = new Date(firstSessionDate.getTime() + durationMinutes * 60000);

    const formatForUrl = (date: Date) => date.toISOString().replace(/-|:|\.\d+/g, '');

    const dates = `${formatForUrl(firstSessionDate)}/${formatForUrl(endTime)}`;
    const title = encodeURIComponent('Sessão de Leitura');
    const detailsText = (Object.keys(plan) as Day[]).map(day => `${day}: ${plan[day]?.map(p => p.title).join(' & ')}`).join('\n');
    const details = encodeURIComponent(`Seu plano de leitura para a semana:\n\n${detailsText}`);
    const byday = planConfig.days.map(d => dayMap[d]).join(',');
    const rrule = encodeURIComponent(`RRULE:FREQ=WEEKLY;BYDAY=${byday}`);

    return `https://www.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${dates}&details=${details}&recur=${rrule}`;
  }, [plan, planConfig]);
  
  const planDays = useMemo(() => {
    return (Object.keys(plan) as Day[]).sort((a, b) => allDays.indexOf(a) - allDays.indexOf(b));
  }, [plan]);

  return (
    <div className="w-full animate-fade-in">
        <div className={`flex flex-col lg:flex-row justify-between items-center mb-8 gap-4 p-5 rounded-xl ${theme.bgSecondary} ${theme.border} border ${theme.shadow}`}>
            <h2 className="text-3xl font-extrabold text-center lg:text-left">Seu Plano Semanal</h2>
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <MusicPlayer />
              <div className="flex gap-3 flex-shrink-0">
                  <a href={getGoogleCalendarLink} target="_blank" rel="noopener noreferrer" className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg text-sm transition-transform hover:scale-105">📅 Add à Agenda</a>
                  <button onClick={onResetPlan} className={`font-bold py-2 px-4 rounded-lg text-sm transition-transform hover:scale-105 ${theme.buttonSecondary}`}>Recomeçar</button>
              </div>
            </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-6">
            {planDays.map(day => (
                <div key={day} className={`p-4 rounded-xl ${theme.bgSecondary} ${theme.border} border ${theme.shadow} transition-all duration-300 hover:shadow-xl hover:-translate-y-1`}>
                    <h3 className={`text-xl font-bold ${theme.accent} mb-4 text-center`}>{day}</h3>
                    <div className="space-y-4">
                        {plan[day]?.map(planEntry => {
                            const bookForDay = books.find(b => b.id === planEntry.bookId);
                            return bookForDay ? <SessionCard key={`${planEntry.bookId}-${bookForDay.completed}`} book={bookForDay} onSave={onSaveProgress} onToggleCompletion={onToggleCompletion} /> : <div className={`${theme.bgTertiary} p-4 rounded-lg text-center ${theme.textSecondary}`}>Livro não encontrado</div>;
                        })}
                        {!plan[day] && <div className={`${theme.bgTertiary} p-4 rounded-lg text-center ${theme.textSecondary}`}>Nenhuma leitura agendada.</div>}
                    </div>
                </div>
            ))}
        </div>
    </div>
  );
};

export default ReadingPlan;
