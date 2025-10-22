import React, { useState } from 'react';
import { themes } from '../themes';
import { useTheme } from '../App';

const ThemeSwitcher: React.FC = () => {
    const { theme, setThemeName, setThemeMode, themeMode } = useTheme();
    const [isOpen, setIsOpen] = useState(false);

    const handleSelectTheme = (themeKey: string) => {
        setThemeName(themeKey);
        setIsOpen(false);
    };

    const toggleThemeMode = () => {
        setThemeMode(themeMode === 'light' ? 'dark' : 'light');
    };

    return (
        <div className="relative flex items-center gap-2">
            <button
                onClick={toggleThemeMode}
                className={`p-2 rounded-full ${theme.bgSecondary} ${theme.border} border hover:opacity-80`}
                aria-label="Toggle light/dark mode"
            >
                {themeMode === 'light' ? (
                    // Moon Icon
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" /></svg>
                ) : (
                    // Sun Icon
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 14.464A1 1 0 106.465 13.05l-.707-.707a1 1 0 00-1.414 1.414l.707.707zM5 10a1 1 0 01-1-1H3a1 1 0 110-2h1a1 1 0 011 1zM8 16.95A1 1 0 017 16V5a1 1 0 012 0v11a1 1 0 01-1 .95z" clipRule="evenodd" /></svg>
                )}
            </button>
            <div className="relative">
                 <button
                    onClick={() => setIsOpen(!isOpen)}
                    className={`p-2 rounded-full ${theme.bgSecondary} ${theme.border} border hover:opacity-80`}
                    aria-label="Change theme"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" /></svg>
                </button>
                {isOpen && (
                    <div className={`absolute right-0 mt-2 w-48 ${theme.bgSecondary} ${theme.border} border rounded-lg shadow-lg z-20`}>
                        <ul className="py-1">
                            {Object.entries(themes).map(([key, themeData]) => (
                                <li
                                    key={key}
                                    onClick={() => handleSelectTheme(key)}
                                    className={`px-4 py-2 text-sm cursor-pointer hover:${theme.bgTertiary}`}
                                >
                                    {themeData.name}
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ThemeSwitcher;