import React, { useMemo } from 'react';
import type { LongTermPlan } from '../types';
import { useTheme } from '../App';

interface LongTermPlanProps {
  plan: LongTermPlan;
  onResetPlan: () => void;
}

const LongTermPlanComponent: React.FC<LongTermPlanProps> = ({ plan, onResetPlan }) => {
  const { theme } = useTheme();

  const formatLocaleDate = (dateString: string) => {
    // FIX: Corrected typo from toLocaleDate to toLocaleDateString
    return new Date(dateString).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  const groupedByMonth = useMemo(() => {
    return plan.reduce((acc, entry) => {
      const startDate = new Date(entry.startDate);
      const monthKey = `${startDate.getFullYear()}-${String(startDate.getMonth() + 1).padStart(2, '0')}`;
      if (!acc[monthKey]) {
        acc[monthKey] = [];
      }
      acc[monthKey].push(entry);
      return acc;
    }, {} as Record<string, LongTermPlan>);
  }, [plan]);

  const sortedMonthKeys = Object.keys(groupedByMonth).sort();

  const getMonthName = (monthKey: string) => {
      const [year, month] = monthKey.split('-');
      const date = new Date(parseInt(year), parseInt(month) - 1, 1);
      // FIX: Corrected typo from toLocaleDate to toLocaleDateString
      return date.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  }

  return (
    <div className="w-full animate-fade-in">
        <div className={`flex flex-col lg:flex-row justify-between items-center mb-8 gap-4 p-5 rounded-xl ${theme.bgSecondary} ${theme.border} border ${theme.shadow}`}>
            <h2 className="text-3xl font-extrabold text-center lg:text-left">Sua Linha do Tempo de Leitura</h2>
            <button onClick={onResetPlan} className={`font-bold py-2 px-4 rounded-lg text-sm transition-transform hover:scale-105 ${theme.buttonSecondary}`}>
              Recomeçar Plano
            </button>
        </div>

        <div className="space-y-8">
            {sortedMonthKeys.map(monthKey => (
                <div key={monthKey}>
                    <h3 className={`text-2xl font-bold capitalize mb-4 pb-2 border-b-2 ${theme.border} ${theme.accent}`}>
                        {getMonthName(monthKey)}
                    </h3>
                    <div className="space-y-4">
                        {groupedByMonth[monthKey].map(entry => (
                             <div key={entry.bookId} className={`p-4 rounded-xl ${theme.bgSecondary} ${theme.border} border ${theme.shadow} flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4`}>
                                <div>
                                    <p className="font-bold text-lg">{entry.title}</p>
                                    <p className={`text-sm ${theme.textSecondary}`}>
                                        Duração estimada: {entry.durationDays} dia{entry.durationDays > 1 ? 's' : ''}
                                    </p>
                                </div>
                                <div className={`text-sm font-semibold ${theme.bgTertiary} py-2 px-4 rounded-lg flex-shrink-0`}>
                                    <span>{formatLocaleDate(entry.startDate)}</span>
                                    <span className={`mx-2 ${theme.textSecondary}`}>→</span>
                                    <span>{formatLocaleDate(entry.endDate)}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    </div>
  );
};

export default LongTermPlanComponent;
