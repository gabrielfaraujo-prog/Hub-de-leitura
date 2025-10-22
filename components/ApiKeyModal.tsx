import React, { useState } from 'react';
import { useTheme } from '../App';

interface ApiKeyModalProps {
    onClose: () => void;
}

const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ onClose }) => {
    const { theme } = useTheme();
    const [apiKey, setApiKey] = useState(window.localStorage.getItem('user_api_key') || '');

    const handleSaveKey = () => {
        if (apiKey.trim()) {
            window.localStorage.setItem('user_api_key', apiKey.trim());
            onClose();
        } else {
            // Se o usuário apagar a chave e tentar salvar, removemos a chave.
            window.localStorage.removeItem('user_api_key');
            onClose();
        }
    };
    
    // Permite fechar o modal pressionando a tecla Escape
    React.useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [onClose]);


    return (
        <div 
            className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50 animate-fade-in"
            onClick={onClose} // Fecha o modal ao clicar no fundo
        >
            <div 
                className={`p-8 rounded-xl ${theme.bgSecondary} ${theme.border} border ${theme.shadow} max-w-2xl w-full mx-auto relative transform transition-all duration-300 scale-95 hover:scale-100`}
                onClick={(e) => e.stopPropagation()} // Impede que o clique dentro do modal o feche
            >
                 <button onClick={onClose} className={`absolute top-3 right-3 p-2 rounded-full hover:${theme.bgTertiary}`}>
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                 </button>
                <h2 className="text-2xl font-extrabold mb-3 text-center">Configurar Chave de API</h2>
                <p className={`${theme.textSecondary} mb-6 text-center`}>
                    Insira sua chave de API do Google Gemini para ativar os recursos de IA.
                </p>
                
                <div className="space-y-4">
                     <div>
                        <label htmlFor="api-key-modal-input" className="block mb-2 text-sm font-medium">Sua Chave de API</label>
                        <input 
                            id="api-key-modal-input"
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
                     >
                        Salvar e Fechar
                     </button>
                </div>
                 <p className={`${theme.textSecondary} mt-4 text-xs text-center`}>
                    Sua chave é salva apenas no seu navegador.
                </p>

                <details className="mt-6 text-sm">
                    <summary className={`cursor-pointer ${theme.textSecondary} hover:underline`}>Onde encontrar sua chave de API?</summary>
                    <div className={`${theme.bgTertiary} p-4 rounded-lg text-left mt-2`}>
                        <ol className="list-decimal list-inside space-y-1">
                            <li>Acesse o <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className={`font-semibold ${theme.accent}`}>Google AI Studio</a>.</li>
                            <li>Clique em <strong>"Create API key"</strong> para gerar uma nova chave.</li>
                            <li>Copie a chave gerada e cole no campo acima.</li>
                        </ol>
                    </div>
                </details>
            </div>
        </div>
    );
};

export default ApiKeyModal;