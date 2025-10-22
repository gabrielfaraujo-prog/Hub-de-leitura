import React, { useState, useRef, useEffect } from 'react';
import { useTheme } from '../App';

const tracks = [
    { name: 'Selecione uma música...', url: '' },
    { name: 'Lofi Chill', url: 'https://cdn.pixabay.com/audio/2022/02/07/audio_f46372c219.mp3' },
    { name: 'Guitarra Ambiente', url: 'https://cdn.pixabay.com/audio/2022/11/17/audio_873d2d2c18.mp3' },
    { name: 'Sons da Floresta', url: 'https://cdn.pixabay.com/audio/2022/08/19/audio_65118b7d99.mp3' },
];

const MusicPlayer: React.FC = () => {
    const { theme } = useTheme();
    const [currentTrack, setCurrentTrack] = useState(tracks[0]);
    const [isPlaying, setIsPlaying] = useState(false);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    useEffect(() => {
        if (!audioRef.current) {
            audioRef.current = new Audio();
            audioRef.current.loop = true;
            audioRef.current.volume = 0.5;
        }
    }, []);
    
    useEffect(() => {
        const audio = audioRef.current;
        if (audio) {
            if (isPlaying && currentTrack.url) {
                if(audio.src !== currentTrack.url) {
                    audio.src = currentTrack.url;
                }
                audio.play().catch(e => console.error("Error playing audio:", e));
            } else {
                audio.pause();
            }
        }
    }, [isPlaying, currentTrack]);
    
    // Cleanup on unmount
    useEffect(() => {
        const audio = audioRef.current;
        return () => {
            if (audio) {
                audio.pause();
            }
        };
    }, []);

    const handlePlayPause = () => {
        if (!currentTrack.url) return;
        setIsPlaying(!isPlaying);
    };

    const handleTrackChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const selectedTrack = tracks.find(t => t.url === e.target.value);
        if (selectedTrack) {
            setCurrentTrack(selectedTrack);
            if (selectedTrack.url) {
                setIsPlaying(true);
            } else {
                setIsPlaying(false);
            }
        }
    };
    
    return (
        <div className="flex items-center gap-2">
             <select 
                value={currentTrack.url} 
                onChange={handleTrackChange} 
                className={`text-sm py-2 px-3 rounded-lg ${theme.bgTertiary} border ${theme.border} focus:outline-none focus:ring-1 ${theme.focusRing}`}
                aria-label="Selecionar música de fundo"
            >
                {tracks.map(track => (
                    <option key={track.name} value={track.url}>{track.name}</option>
                ))}
            </select>
            <button 
                onClick={handlePlayPause} 
                disabled={!currentTrack.url}
                className={`font-bold p-2 rounded-full transition-transform hover:scale-110 disabled:opacity-50 disabled:cursor-not-allowed ${theme.buttonSecondary}`}
                aria-label={isPlaying ? 'Pausar música' : 'Tocar música'}
            >
                {isPlaying ? (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 00-1 1v2a1 1 0 102 0V9a1 1 0 00-1-1zm6 0a1 1 0 00-1 1v2a1 1 0 102 0V9a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" /></svg>
                )}
            </button>
        </div>
    );
};

export default MusicPlayer;
