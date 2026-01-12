
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { ReadingSettings, ReadingMode } from '../types';

interface RSVPViewProps {
  text: string;
  settings: ReadingSettings;
  setSettings: (s: ReadingSettings) => void;
  onBack: () => void;
  onOpenSettings: () => void;
  onSwitchMode?: (mode: ReadingMode) => void;
}

const RSVPView: React.FC<RSVPViewProps> = ({ text, settings, setSettings, onBack, onOpenSettings, onSwitchMode }) => {
  const words = useMemo(() => text.trim().split(/\s+/), [text]);
  const [index, setIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const timerRef = useRef<number | null>(null);

  const currentWord = words[index] || "";
  const progress = (index / (words.length - 1)) * 100;

  const orpIdx = useMemo(() => {
    const len = currentWord.length;
    if (len <= 1) return 0;
    return Math.floor((len - 1) * 0.35);
  }, [currentWord]);

  const prefix = currentWord.substring(0, orpIdx);
  const focusChar = currentWord[orpIdx] || "";
  const suffix = currentWord.substring(orpIdx + 1);

  useEffect(() => {
    if (isPlaying && index < words.length - 1) {
      const delay = 60000 / settings.wpm;
      timerRef.current = window.setTimeout(() => {
        setIndex(i => i + 1);
      }, delay);
    } else if (index >= words.length - 1) {
      setIsPlaying(false);
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isPlaying, index, words.length, settings.wpm]);

  useEffect(() => {
    const handleJump = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (typeof customEvent.detail === 'number') {
        setIndex(Math.min(words.length - 1, Math.max(0, customEvent.detail)));
        setIsPlaying(false);
      }
    };
    window.addEventListener('rsvp-jump', handleJump);
    return () => window.removeEventListener('rsvp-jump', handleJump);
  }, [words.length]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        setIsPlaying(p => !p);
      } else if (e.code === 'KeyR') {
        setIndex(0);
        setIsPlaying(false);
      } else if (e.code === 'ArrowLeft') {
        setIndex(i => Math.max(0, i - 1));
      } else if (e.code === 'ArrowRight') {
        setIndex(i => Math.min(words.length - 1, i + 1));
      } else if (e.code === 'ArrowUp') {
        e.preventDefault();
        setSettings({ ...settings, wpm: Math.min(2000, settings.wpm + 25) });
      } else if (e.code === 'ArrowDown') {
        e.preventDefault();
        setSettings({ ...settings, wpm: Math.max(50, settings.wpm - 25) });
      } else if (e.code === 'Escape') {
        onBack();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [words.length, onBack, settings, setSettings]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const getThemeColors = () => {
    if (settings.theme === 'sepia') return 'theme-sepia text-[#433422]';
    if (settings.theme === 'light') return 'theme-light text-black';
    return 'bg-black text-white';
  };

  const getNonRedTextColor = () => {
    if (settings.theme === 'sepia') return 'text-[#c5b9a2]'; // Sepia tone for sepia theme
    if (settings.theme === 'light') return 'text-black'; // Black for light theme - bright and distinct
    return 'text-white'; // White for dark theme
  };

  return (
    <div className={`h-screen w-screen flex flex-col justify-between group transition-colors overflow-hidden ${getThemeColors()}`}>
      <div className="absolute top-0 left-0 w-full z-50 py-8 px-6">
        <div className="max-w-4xl mx-auto flex justify-between items-center opacity-0 group-hover:opacity-100 transition-opacity duration-500">
          <div className="flex items-center gap-3">
            <button onClick={onBack} className="flex items-center gap-2 px-4 py-2 rounded-lg glass-panel border border-current/10 opacity-80 hover:opacity-100 transition-all">
              <span className="material-symbols-outlined text-sm">arrow_back</span>
              <span className="text-[10px] font-bold uppercase tracking-widest">Quit</span>
            </button>
            {onSwitchMode && (
              <button onClick={() => onSwitchMode(ReadingMode.BIONIC)} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20 transition-all shadow-sm">
                <span className="text-[10px] font-bold uppercase tracking-widest">Bionic</span>
                <span className="material-symbols-outlined text-sm ml-1">visibility</span>
              </button>
            )}
          </div>
          <button onClick={onOpenSettings} className="flex items-center justify-center w-10 h-10 rounded-lg glass-panel border border-current/10 opacity-80 hover:opacity-100 transition-all">
            <span className="material-symbols-outlined text-xl">settings</span>
          </button>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center relative bg-transparent px-6">
        {settings.orpHighlight ? (
          <div className="w-full max-w-5xl grid grid-cols-[35%_65%] items-center rsvp-font select-none" style={{ fontSize: `${settings.fontSize * 3}px` }}>
            <div className={`text-right pr-[0.1em] ${getNonRedTextColor()} overflow-hidden whitespace-nowrap`}>
              {prefix}
            </div>
            <div className="text-left flex items-center relative">
              <div className="absolute left-0 top-[-25%] bottom-[-25%] w-[2px] bg-red-500/40 focus-guide-pulse z-0 pointer-events-none transform -translate-x-1/2">
                 <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-red-500 shadow-sm"></div>
                 <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-red-500 shadow-sm"></div>
              </div>
              <span className="text-red-500 font-bold relative z-10">{focusChar}</span>
              <span className={`${getNonRedTextColor()} whitespace-nowrap`}>{suffix}</span>
            </div>
          </div>
        ) : (
          <div className="rsvp-font select-none text-center text-current opacity-90" style={{ fontSize: `${settings.fontSize * 3}px` }}>
            {currentWord}
          </div>
        )}
      </div>

      <div className="w-full relative z-30 pt-10 pb-12 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-col items-center gap-6 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0">
            <div className="flex items-center gap-8 glass-panel px-10 py-4 rounded-full shadow-2xl border border-current/10">
              <button onClick={() => setIndex(Math.max(0, index - 5))} className="opacity-60 hover:opacity-100 hover:text-red-500 transition-all">
                <span className="material-symbols-outlined text-2xl">fast_rewind</span>
              </button>
              <button onClick={togglePlay} className="w-14 h-14 bg-red-500 rounded-full flex items-center justify-center text-white hover:bg-red-600 transition-all shadow-lg active:scale-95">
                <span className="material-symbols-outlined text-3xl filled">{isPlaying ? 'pause' : 'play_arrow'}</span>
              </button>
              <button onClick={() => setIndex(Math.min(words.length - 1, index + 5))} className="opacity-60 hover:opacity-100 hover:text-red-500 transition-all">
                <span className="material-symbols-outlined text-2xl">fast_forward</span>
              </button>
              <div className="h-8 w-px bg-current opacity-20 mx-2"></div>
              <div className="flex flex-col items-center min-w-[70px]">
                <span className="text-xl font-bold">{settings.wpm}</span>
                <span className="text-[8px] uppercase font-bold tracking-widest opacity-40">WPM</span>
              </div>
              <button onClick={() => { setIndex(0); setIsPlaying(false); }} className="opacity-60 hover:opacity-100 hover:text-red-500 transition-all">
                <span className="material-symbols-outlined text-xl">restart_alt</span>
              </button>
            </div>
          </div>
          <div className="flex justify-between items-center mt-10">
            <div className="h-1 flex-1 bg-current/[0.1] rounded-full overflow-hidden mr-8">
              <div className="h-full bg-red-500 transition-all duration-300" style={{ width: `${progress}%` }}></div>
            </div>
            <p className="text-[9px] font-bold tracking-widest opacity-40 uppercase whitespace-nowrap">
              {index + 1} / {words.length} Words
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RSVPView;
