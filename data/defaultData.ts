import type { Book, Topic } from '../types';

export const defaultTopics: Topic[] = [
    { id: '1', name: 'Design' },
    { id: '2', name: 'Comunicação' },
    { id: '3', name: 'Filosofia' },
    { id: '4', name: 'Ficção' },
    { id: '5', name: 'Arte' },
];

// FIX: Added 'completed' property to book objects for data consistency.
export const defaultBooks: Book[] = [
    { id: '101', title: 'Story Brand', totalPages: '240', currentPage: '', fileName: '', completed: false },
    { id: '102', title: 'A Origem da Tragédia', totalPages: '160', currentPage: '', fileName: '', completed: false },
    { id: '103', title: 'O Design como Storytelling', totalPages: '176', currentPage: '', fileName: '', completed: false },
    { id: '104', title: 'Manifesto Comunista', totalPages: '64', currentPage: '', fileName: '', completed: false },
    { id: '105', title: 'On the Road', totalPages: '320', currentPage: '', fileName: '', completed: false },
    { id: '106', title: 'Como Fazer Amigos e Influenciar Pessoas', totalPages: '288', currentPage: '', fileName: '', completed: false },
    { id: '107', title: 'Gestalt do Objeto', totalPages: '144', currentPage: '', fileName: '', completed: false },
    { id: '108', title: 'A Metamorfose', totalPages: '100', currentPage: '', fileName: '', completed: false },
    { id: '109', title: 'Assim Falou Zaratustra', totalPages: '352', currentPage: '', fileName: '', completed: false },
    { id: '110', title: 'A Arte da Guerra', totalPages: '128', currentPage: '', fileName: '', completed: false },
    { id: '111', title: 'Além do Bem e do Mal', totalPages: '256', currentPage: '', fileName: '', completed: false },
];
