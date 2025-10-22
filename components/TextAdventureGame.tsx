import React, { useState, useEffect, useRef } from 'react';
import { useTheme } from '../App';
import LoadingIndicator from './LoadingIndicator';
import { createAdventureChat, generateAdventureScene } from '../services/geminiService';
import type { Chat } from '@google/genai';

type GameState = 'start' | 'playing' | 'loading' | 'error';

const TextAdventureGame: React.FC = () => {
    const { theme } = useTheme();
    const [gameState, setGameState] = useState<GameState>('start');
    const [story, setStory] = useState<string[]>([]);
    const [choices, setChoices] = useState<string[]>([]);
    const [error, setError] = useState<string | null>(null);
    const chatRef = useRef<Chat | null>(null);
    const storyEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        storyEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [story]);
    
    const startGame = async () => {
        setGameState('loading');
        setError(null);
        setStory([]);
        
        try {
            chatRef.current = createAdventureChat();
            const response = await generateAdventureScene(chatRef.current, "Comece a aventura.");
            setStory([response.scene]);
            setChoices(response.choices);
            setGameState('playing');
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Falha ao iniciar a aventura.';
            if (errorMessage.includes('Sua chave de API parece inválida')) {
                window.localStorage.removeItem('user_api_key');
                window.location.reload();
            } else {
                setError(errorMessage);
                setGameState('error');
            }
        }
    };
    
    const handleChoice = async (choice: string) => {
        if (!chatRef.current) return;

        setGameState('loading');
        setStory(s => [...s, `> ${choice}`]);
        // As escolhas são intencionalmente não limpas para mantê-las visíveis, mas desativadas durante o carregamento.

        try {
            const response = await generateAdventureScene(chatRef.current, choice);
            setStory(s => [...s, response.scene]);
            setChoices(response.choices);
            setGameState('playing');
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'A história tomou um rumo inesperado e quebrou a realidade.';
             if (errorMessage.includes('Sua chave de API parece inválida')) {
                window.localStorage.removeItem('user_api_key');
                window.location.reload();
            } else {
                setError(errorMessage);
                setGameState('error');
            }
        }
    };

    const renderContent = () => {
        if (gameState === 'start') {
            return (
                <div className={`text-center p-8 rounded-xl ${theme.bgSecondary} ${theme.border} border ${theme.shadow}`}>
                    <h2 className="text-3xl font-extrabold mb-4">A Busca pelo Coração de Obsidiana</h2>
                    <p className={`${theme.textSecondary} mb-6 max-w-xl mx-auto`}>
                        Uma sombra se estende sobre as terras de Eldoria. Rumores falam de um artefato antigo com o poder de consumir a luz. Você, um aventureiro solitário, é o único que pode encontrá-lo. Sua jornada começa agora.
                    </p>
                    <button onClick={startGame} className={`w-full max-w-xs mx-auto py-3 px-4 rounded-lg transition-all duration-300 text-lg ${theme.gradient} text-white font-bold hover:shadow-xl hover:scale-105`}>
                        Começar Aventura
                    </button>
                </div>
            );
        }

        return (
            <div className={`p-6 rounded-xl ${theme.bgSecondary} ${theme.border} border ${theme.shadow} flex flex-col h-[70vh] max-h-[800px]`}>
                <div className="flex-grow overflow-y-auto pr-4 mb-4">
                    {story.map((part, index) => (
                        <p key={index} className={`mb-4 whitespace-pre-wrap animate-fade-in ${part.startsWith('>') ? `${theme.textSecondary} italic` : ''}`}>
                            {part}
                        </p>
                    ))}
                    {gameState === 'loading' && <LoadingIndicator />}
                    <div ref={storyEndRef} />
                </div>
                
                {error && <div className="text-red-400 p-4 border border-red-500/50 rounded-lg text-center">{error} <button onClick={startGame} className="underline ml-2 font-bold">Recomeçar?</button></div>}

                {(gameState === 'playing' || gameState === 'loading') && choices.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {choices.map((choice, index) => (
                            <button 
                                key={index}
                                onClick={() => handleChoice(choice)}
                                className={`w-full text-left p-3 rounded-lg transition-all duration-200 ${theme.buttonSecondary} disabled:opacity-50`}
                                disabled={gameState === 'loading'}
                            >
                                {choice}
                            </button>
                        ))}
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="w-full animate-fade-in">
            {renderContent()}
        </div>
    );
};

export default TextAdventureGame;