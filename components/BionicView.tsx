
import React, { useMemo, useEffect } from 'react';
import { ReadingSettings, BionicWord, Theme, ReadingMode } from '../types';
import { STOP_WORDS } from '../constants';

interface BionicViewProps {
  text: string;
  settings: ReadingSettings;
  onBack: () => void;
  onOpenSettings: () => void;
  setSettings: (s: ReadingSettings) => void;
  onSwitchMode: (mode: ReadingMode) => void;
}

const BionicView: React.FC<BionicViewProps> = ({ text, settings, onBack, onOpenSettings, setSettings, onSwitchMode }) => {
  const processedWords = useMemo(() => {
    return text.split(/(\s+)/).map((part): BionicWord | string => {
      if (/^\s+$/.test(part)) return part;
      
      const cleanWord = part.replace(/[.,!?;:]/g, '');
      const isStopWord = STOP_WORDS.has(cleanWord.toLowerCase());
      
      let fixationLen = 0;
      if (part.length === 1) fixationLen = 1;
      else if (part.length <= 3) fixationLen = 1;
      else fixationLen = Math.ceil(part.length * 0.4);

      return {
        fixation: part.substring(0, fixationLen),
        rest: part.substring(fixationLen),
        isStopWord
      };
    });
  }, [text]);

  const setTheme = (theme: Theme) => setSettings({ ...settings, theme });

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyT') {
        const themes: Theme[] = ['dark', 'light', 'sepia'];
        const next = themes[(themes.indexOf(settings.theme) + 1) % themes.length];
        setTheme(next);
      } 
      else if (e.code === 'KeyN') {
        setSettings({ ...settings, lowContrast: !settings.lowContrast });
      }
      else if (e.code === 'KeyS') {
        setSettings({ ...settings, showStopWords: !settings.showStopWords });
      }
      else if (e.code === 'ArrowLeft') {
        // Decrease fixation strength (bold intensity)
        setSettings({ ...settings, boldIntensity: Math.max(0, settings.boldIntensity - 5) });
      }
      else if (e.code === 'ArrowRight') {
        // Increase fixation strength (bold intensity)
        setSettings({ ...settings, boldIntensity: Math.min(100, settings.boldIntensity + 5) });
      }
      else if (e.code === 'Escape') {
        onBack();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onBack, settings, setSettings]);

  const getThemeClass = () => {
    const suffix = settings.lowContrast ? '-low' : '';
    if (settings.theme === 'sepia') return `theme-sepia${suffix}`;
    if (settings.theme === 'light') return `theme-light${suffix}`;
    return settings.lowContrast ? 'theme-dark-low' : 'bg-black text-white';
  };

  const fixationWeight = 600 + Math.floor(settings.boldIntensity * 3);
  
  // Opacity handling for rest of words
  const restOpacity = 0.35 + (settings.boldIntensity / 100) * 0.45;

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-500 ${getThemeClass()}`}>
      <header className="fixed top-0 left-0 right-0 z-50 h-20 flex items-center justify-between px-6 border-b border-current/10 backdrop-blur-md bg-transparent">
        <button onClick={onBack} className="flex items-center gap-2 opacity-80 hover:opacity-100 transition-opacity group">
          <span className="material-symbols-outlined text-2xl group-hover:-translate-x-1 transition-transform">chevron_left</span>
          <span className="text-sm font-semibold tracking-tight">Home</span>
        </button>
        
        <button 
          onClick={() => onSwitchMode(ReadingMode.RSVP)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-500 transition-all border border-red-500/20 group shadow-sm"
        >
          <span className="text-xs font-bold uppercase tracking-widest">RSVP Mode</span>
          <span className="material-symbols-outlined text-xl group-hover:translate-x-1 transition-transform">bolt</span>
        </button>
      </header>

      <main className="flex-grow flex justify-center pt-32 pb-48 px-8 sm:px-12 overflow-y-auto">
        <div className="w-full max-w-[840px] flex flex-col gap-10">
          <div className="border-b border-current/20 pb-8">
            <span className="text-red-500 text-xs font-extrabold uppercase tracking-[0.2em] mb-2 block">Reader Engine</span>
            <h2 className="text-4xl font-bold tracking-tight text-current">Bionic Session</h2>
          </div>

          <article 
            className="leading-relaxed select-none text-justify" 
            style={{ 
              fontSize: `${settings.fontSize}px`, 
              lineHeight: settings.lineHeight,
              fontFamily: 'Inter, sans-serif'
            }}
          >
            <div className="flex flex-wrap" style={{ gap: `${settings.wordSpacing}rem` }}>
              {processedWords.map((word, i) => {
                if (typeof word === 'string') return <span key={i} className="whitespace-pre">{word}</span>;
                if (word.isStopWord && !settings.showStopWords) return null;
                
                return (
                  <span key={i} className={word.isStopWord ? 'opacity-40' : ''}>
                    <span 
                      className="bionic-fixation" 
                      style={{ 
                        fontWeight: fixationWeight,
                        opacity: (settings.lowContrast && settings.theme === 'dark') ? 0.7 : 1
                      }}
                    >
                      {word.fixation}
                    </span>
                    <span 
                      className="bionic-word" 
                      style={{ 
                        opacity: settings.theme === 'sepia' ? 1 : restOpacity * (settings.lowContrast ? 0.7 : 1) 
                      }}
                    >
                      {word.rest}
                    </span>
                  </span>
                );
              })}
            </div>
          </article>
        </div>
      </main>

      <footer className="fixed bottom-0 left-0 right-0 z-50 glass-panel flex flex-col items-center border-t border-current/10 transition-colors">
        <div className="w-full max-w-[760px] pt-5 pb-8 px-10 flex justify-between items-center gap-6">
          <button onClick={onOpenSettings} className="flex flex-col items-center gap-1 opacity-80 hover:opacity-100 transition-opacity">
            <span className="material-symbols-outlined text-2xl">tune</span>
            <span className="text-[9px] font-bold uppercase tracking-widest">Settings</span>
          </button>
          
          <div className="h-10 w-px bg-current opacity-10"></div>

          <div className="flex gap-4">
            {(['dark', 'light', 'sepia'] as Theme[]).map((t) => (
              <button 
                key={t}
                onClick={() => setTheme(t)}
                className={`w-10 h-10 rounded-full border-2 transition-all shadow-md ${
                  settings.theme === t 
                  ? 'border-red-500 scale-110 shadow-red-500/20' 
                  : 'border-black/10 dark:border-white/10 opacity-60 hover:opacity-100'
                }`}
                style={{ backgroundColor: t === 'dark' ? '#111' : t === 'sepia' ? '#f1e7d0' : '#fff' }}
                title={t.charAt(0).toUpperCase() + t.slice(1)}
              />
            ))}
          </div>

          <div className="h-10 w-px bg-current opacity-10"></div>

          <button 
            onClick={() => setSettings({...settings, lowContrast: !settings.lowContrast})} 
            className={`flex flex-col items-center gap-1 transition-all ${settings.lowContrast ? 'text-red-500' : 'opacity-80 hover:opacity-100'}`}
          >
            <span className="material-symbols-outlined text-2xl">{settings.lowContrast ? 'bedtime' : 'wb_sunny'}</span>
            <span className="text-[9px] font-bold uppercase tracking-widest">Night</span>
          </button>

          <div className="h-10 w-px bg-current opacity-10"></div>

          <button 
            onClick={() => setSettings({...settings, showStopWords: !settings.showStopWords})} 
            className={`flex flex-col items-center gap-1 transition-opacity ${settings.showStopWords ? 'text-red-500' : 'opacity-50 hover:opacity-100'}`}
          >
            <span className="material-symbols-outlined text-2xl">{settings.showStopWords ? 'visibility' : 'visibility_off'}</span>
            <span className="text-[9px] font-bold uppercase tracking-widest">Stops</span>
          </button>
        </div>
      </footer>
    </div>
  );
};

export default BionicView;
