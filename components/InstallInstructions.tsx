import React from 'react';
import { useTheme } from '../App';

interface InstallInstructionsProps {
    onInstallClick: () => void;
    installPromptAvailable: boolean;
}

const InstallInstructions: React.FC<InstallInstructionsProps> = ({ onInstallClick, installPromptAvailable }) => {
    const { theme } = useTheme();

    const isStandalone = window.matchMedia('(display-mode: standalone)').matches;

    if (isStandalone) {
        return (
            <div className={`p-8 rounded-xl ${theme.bgSecondary} ${theme.border} border text-center animate-fade-in`}>
                <h2 className="text-2xl font-bold mb-4">Aplicativo Instalado!</h2>
                <p className={`${theme.textSecondary}`}>Você já está usando o Hub de Leitura como um aplicativo na sua tela inicial. 🎉</p>
            </div>
        );
    }
    
    return (
        <div className="w-full animate-fade-in space-y-8 max-w-4xl mx-auto">
            <div className={`text-center p-8 rounded-xl ${theme.bgSecondary} ${theme.border} border ${theme.shadow}`}>
                <h2 className="text-3xl font-extrabold mb-2">Adicionar à Tela Inicial</h2>
                <p className={`${theme.textSecondary} max-w-2xl mx-auto`}>
                   Este site é um Aplicativo Web (PWA). Você pode adicioná-lo à sua tela inicial para acesso rápido e uso offline, como um aplicativo comum.
                </p>
            </div>

            {installPromptAvailable && (
                 <div className={`p-6 rounded-xl ${theme.bgSecondary} ${theme.border} border`}>
                    <h3 className="text-2xl font-bold mb-4 flex items-center gap-3">
                       <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-green-400" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                       <span>Opção 1: Instalação Automática</span>
                    </h3>
                    <p className={`${theme.textSecondary} mb-4`}>Seu navegador oferece uma instalação simplificada. Clique no botão abaixo.</p>
                    <button
                        onClick={onInstallClick}
                        className={`w-full max-w-xs mx-auto py-3 px-4 rounded-lg transition-all duration-300 text-lg ${theme.gradient} text-white font-bold hover:shadow-xl hover:scale-105`}
                    >
                        Instalar Agora
                    </button>
                </div>
            )}
            
            <div className={`p-6 rounded-xl ${theme.bgSecondary} ${theme.border} border`}>
                 <h3 className="text-2xl font-bold mb-2 flex items-center gap-3">
                   <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" /></svg>
                   <span>Opção 2: Guia de Instalação Manual</span>
                </h3>
                {!installPromptAvailable && (
                    <p className={`${theme.textSecondary} mb-6`}>
                        Seu navegador ainda não ofereceu a opção automática. Sem problemas! O guia manual abaixo tem o mesmo resultado final.
                    </p>
                )}

                <div className="space-y-6 mt-4">
                    <div className={`${theme.bgTertiary} p-4 rounded-lg`}>
                        <h4 className="font-bold text-lg mb-2 flex items-center gap-2">iPhone & iPad (Safari)</h4>
                        <ol className={`list-decimal list-inside space-y-2 text-sm ${theme.textSecondary}`}>
                            <li>Abra este site no navegador <strong className="text-sky-300">Safari</strong>.</li>
                            <li>Toque no ícone de <strong className="font-semibold">Compartilhar</strong> (um quadrado com uma seta para cima <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 inline-block -mt-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>).</li>
                            <li>Role para baixo e toque na opção <strong className="font-semibold">"Adicionar à Tela de Início"</strong>.</li>
                            <li>Confirme o nome e toque em "Adicionar".</li>
                        </ol>
                    </div>
                    <div className={`${theme.bgTertiary} p-4 rounded-lg`}>
                        <h4 className="font-bold text-lg mb-2 flex items-center gap-2">Android (Chrome)</h4>
                        <ol className={`list-decimal list-inside space-y-2 text-sm ${theme.textSecondary}`}>
                            <li>Abra este site no navegador <strong className="text-green-300">Chrome</strong>.</li>
                            <li>Toque no menu de três pontos (<svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 inline-block -mt-1" viewBox="0 0 20 20" fill="currentColor"><path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" /></svg>) no canto superior direito.</li>
                            <li>Toque em <strong className="font-semibold">"Instalar aplicativo"</strong> ou <strong className="font-semibold">"Adicionar à tela inicial"</strong>.</li>
                            <li>Siga as instruções para confirmar.</li>
                        </ol>
                    </div>
                    <div className={`${theme.bgTertiary} p-4 rounded-lg`}>
                         <h4 className="font-bold text-lg mb-2 flex items-center gap-2">Computador (Chrome, Edge)</h4>
                         <ol className={`list-decimal list-inside space-y-2 text-sm ${theme.textSecondary}`}>
                            <li>Procure por um ícone de <strong className="font-semibold">instalação</strong> (monitor com seta) na <strong className="font-semibold">barra de endereço</strong>, no lado direito.</li>
                            <li>Clique nesse ícone e confirme a instalação.</li>
                            <li>O app aparecerá na sua área de trabalho ou lista de aplicativos.</li>
                        </ol>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default InstallInstructions;