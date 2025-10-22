import type { Theme } from './types';

interface ThemeCollection {
  [key: string]: {
    name: string;
    light: Theme;
    dark: Theme;
  }
}

export const themes: ThemeCollection = {
  'minimalist': {
    name: 'Minimalista',
    light: {
      name: 'Minimalista Claro',
      bgPrimary: 'bg-gray-50',
      bgSecondary: 'bg-white',
      bgTertiary: 'bg-gray-100',
      textPrimary: 'text-gray-900',
      textSecondary: 'text-gray-500',
      accent: 'text-blue-600',
      border: 'border-gray-200',
      buttonPrimary: 'bg-blue-600 hover:bg-blue-700 text-white',
      buttonSecondary: 'bg-gray-200 hover:bg-gray-300 text-gray-800',
      gradient: 'bg-gradient-to-r from-blue-500 to-indigo-600',
      shadow: 'shadow-lg shadow-gray-200/50',
      focusRing: 'ring-blue-500',
      font: 'font-sans'
    },
    dark: {
      name: 'Minimalista Escuro',
      bgPrimary: 'bg-gray-900',
      bgSecondary: 'bg-gray-800/50',
      bgTertiary: 'bg-gray-700/50',
      textPrimary: 'text-gray-100',
      textSecondary: 'text-gray-400',
      accent: 'text-cyan-400',
      border: 'border-gray-700',
      buttonPrimary: 'bg-cyan-600 hover:bg-cyan-700 text-white',
      buttonSecondary: 'bg-gray-600 hover:bg-gray-500 text-white',
      gradient: 'bg-gradient-to-r from-cyan-500 to-blue-600',
      shadow: 'shadow-lg shadow-black/20',
      focusRing: 'ring-cyan-500',
      font: 'font-sans'
    }
  },
  'victorian': {
    name: 'Vitoriano',
    light: {
      name: 'Vitoriano Claro',
      bgPrimary: 'bg-[#fdf6e4]', // Parchment
      bgSecondary: 'bg-[#f4e9d8]/80',
      bgTertiary: 'bg-[#e8d5b9]/80',
      textPrimary: 'text-[#583e2e]', // Dark brown
      textSecondary: 'text-[#856d5b]',
      accent: 'text-[#8b0000]', // Dark red
      border: 'border-[#d3bda1]',
      buttonPrimary: 'bg-[#583e2e] hover:bg-[#4a3526] text-[#fdf6e4]',
      buttonSecondary: 'bg-[#e8d5b9] hover:bg-[#d3bda1] text-[#583e2e]',
      gradient: 'bg-gradient-to-r from-amber-800 to-red-900',
      shadow: 'shadow-lg shadow-[#d3bda1]/50',
      focusRing: 'ring-[#8b0000]',
      font: 'font-serif'
    },
    dark: {
      name: 'Vitoriano Escuro',
      bgPrimary: 'bg-[#2b1d14]', // Dark wood
      bgSecondary: 'bg-[#4a3526]/80',
      bgTertiary: 'bg-[#583e2e]/80',
      textPrimary: 'text-[#fdf6e4]',
      textSecondary: 'text-[#d3bda1]',
      accent: 'text-[#e4a9a9]', // Faded red
      border: 'border-[#856d5b]/50',
      buttonPrimary: 'bg-[#8b0000] hover:bg-[#a00000] text-[#fdf6e4]',
      buttonSecondary: 'bg-[#583e2e] hover:bg-[#4a3526] text-[#fdf6e4]',
      gradient: 'bg-gradient-to-r from-red-800 to-amber-700',
      shadow: 'shadow-lg shadow-black/30',
      focusRing: 'ring-[#e4a9a9]',
      font: 'font-serif'
    }
  },
  'futurism': {
    name: 'Futurista',
    light: {
      name: 'Futurista Claro',
      bgPrimary: 'bg-gray-100',
      bgSecondary: 'bg-white/80 backdrop-blur-md',
      bgTertiary: 'bg-gray-200/80',
      textPrimary: 'text-black',
      textSecondary: 'text-gray-600',
      accent: 'text-fuchsia-600',
      border: 'border-gray-300',
      buttonPrimary: 'bg-black hover:bg-gray-800 text-white',
      buttonSecondary: 'bg-white hover:bg-gray-50 text-black',
      gradient: 'bg-gradient-to-r from-fuchsia-500 to-cyan-500',
      shadow: 'shadow-lg shadow-gray-200/60',
      focusRing: 'ring-fuchsia-500',
      font: 'font-mono'
    },
    dark: {
      name: 'Futurista Escuro',
      bgPrimary: 'bg-black',
      bgSecondary: 'bg-gray-900/70',
      bgTertiary: 'bg-gray-800/70',
      textPrimary: 'text-lime-300',
      textSecondary: 'text-cyan-300',
      accent: 'text-fuchsia-500',
      border: 'border-lime-500/30',
      buttonPrimary: 'bg-fuchsia-600 hover:bg-fuchsia-700 text-white',
      buttonSecondary: 'bg-gray-700 hover:bg-gray-600 text-lime-300',
      gradient: 'bg-gradient-to-r from-fuchsia-500 to-lime-400',
      shadow: 'shadow-lg shadow-fuchsia-500/10',
      focusRing: 'ring-fuchsia-500',
      font: 'font-mono'
    }
  },
  'lofi': {
    name: 'Lo-fi',
    light: {
      name: 'Lo-fi Claro',
      bgPrimary: 'bg-rose-100',
      bgSecondary: 'bg-white/60',
      bgTertiary: 'bg-rose-50/80',
      textPrimary: 'text-indigo-900',
      textSecondary: 'text-purple-800',
      accent: 'text-pink-500',
      border: 'border-pink-200',
      buttonPrimary: 'bg-purple-500 hover:bg-purple-600 text-white',
      buttonSecondary: 'bg-white/80 hover:bg-white text-purple-800',
      gradient: 'bg-gradient-to-r from-pink-400 to-purple-400',
      shadow: 'shadow-lg shadow-pink-200/50',
      focusRing: 'ring-pink-500',
      font: 'font-mono'
    },
    dark: {
      name: 'Lo-fi Escuro',
      bgPrimary: 'bg-indigo-900/95',
      bgSecondary: 'bg-[#2a2a4b]/80',
      bgTertiary: 'bg-[#3e3e6b]/80',
      textPrimary: 'text-pink-200',
      textSecondary: 'text-purple-300',
      accent: 'text-teal-300',
      border: 'border-purple-400/30',
      buttonPrimary: 'bg-pink-500 hover:bg-pink-600 text-white',
      buttonSecondary: 'bg-[#3e3e6b] hover:bg-[#4a4a7a] text-pink-200',
      gradient: 'bg-gradient-to-r from-pink-500 to-purple-500',
      shadow: 'shadow-lg shadow-black/30',
      focusRing: 'ring-pink-400',
      font: 'font-mono'
    }
  },
};
