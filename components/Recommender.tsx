import React, { useState } from 'react';
import type { Book, Topic, Recommendation } from '../types';
import { generateRecommendations } from '../services/geminiService';
import LoadingIndicator from './LoadingIndicator';
import { useTheme } from '../App';

interface RecommenderProps {
    books: Book[];
    topics: Topic[];
}

const Recommender: React.FC<RecommenderProps> = ({ books, topics }) => {
    const { theme } = useTheme();
    const [recommendations, setRecommendations] = useState<Recommendation | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleGenerate = async () => {
        setIsLoading(true);
        setError(null);
        setRecommendations(null);

        try {
            const result = await generateRecommendations(books, topics);
            setRecommendations(result);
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

    const recommendationCategories: { key: keyof Recommendation, title: string, emoji: string }[] = [
        { key: 'movies', title: 'Filmes', emoji: '🎬' },
        { key: 'documentaries', title: 'Documentários', emoji: '🌍' },
        { key: 'music', title: 'Músicas', emoji: '🎵' },
        { key: 'anime', title: 'Animes', emoji: '🌸' },
        { key: 'hqs', title: 'HQs', emoji: '🗯️' },
        { key: 'games', title: 'Jogos', emoji: '🎮' },
        { key: 'podcasts', title: 'Podcasts', emoji: '🎙️' },
        { key: 'courses', title: 'Cursos Online', emoji: '🎓' },
        { key: 'events', title: 'Eventos Culturais', emoji: '🏛️' },
    ];

    return (
        <div className="w-full animate-fade-in">
            <div className={`text-center p-8 rounded-xl ${theme.bgSecondary} ${theme.border} border ${theme.shadow} mb-8`}>
                <h2 className="text-3xl font-extrabold mb-2">Expanda Seus Horizontes</h2>
                <p className={`${theme.textSecondary} mb-6 max-w-xl mx-auto`}>
                    Com base nos seus livros e temas, a IA pode sugerir outros conteúdos para você explorar.
                </p>
                <button
                    onClick={handleGenerate}
                    disabled={isLoading || books.length === 0}
                    className={`w-full max-w-xs mx-auto py-3 px-4 rounded-lg transition-all duration-300 text-lg disabled:opacity-50 disabled:cursor-not-allowed ${theme.gradient} text-white font-bold hover:shadow-xl hover:scale-105`}
                >
                    {isLoading ? 'Buscando...' : 'Obter Recomendações'}
                </button>
            </div>

            {isLoading && <LoadingIndicator />}
            {error && <div className={`text-center p-4 ${theme.bgSecondary} border border-red-500/50 rounded-lg ${theme.shadow}`}><p className="text-red-400">{error}</p></div>}
            
            {recommendations && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {recommendationCategories.map(({ key, title, emoji }) => (
                        recommendations[key] && recommendations[key].length > 0 && (
                            <div key={key} className={`p-6 rounded-xl ${theme.bgSecondary} ${theme.border} border ${theme.shadow} transition-all duration-300 hover:shadow-xl hover:-translate-y-1`}>
                                <h3 className="text-2xl font-bold mb-4"><span className="mr-3">{emoji}</span>{title}</h3>
                                <ul className="space-y-2 list-disc list-inside ml-2">
                                    {recommendations[key].map((item, index) => (
                                        <li key={index} className={`${theme.textSecondary}`}>{item}</li>
                                    ))}
                                </ul>
                            </div>
                        )
                    ))}
                </div>
            )}
        </div>
    );
};

export default Recommender;