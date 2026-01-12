
import React, { useState, useMemo } from 'react';
import { ReadingMode, ReadingSettings, Theme } from '../types';

interface HomeViewProps {
  onStart: (mode: ReadingMode, text: string) => void;
  settings: ReadingSettings;
  setSettings: (s: ReadingSettings) => void;
  initialText: string;
  onOpenSettings: () => void;
}

const HomeView: React.FC<HomeViewProps> = ({ onStart, settings, setSettings, initialText, onOpenSettings }) => {
  const [localText, setLocalText] = useState(initialText);
  const [selectedMode, setSelectedMode] = useState<ReadingMode.RSVP | ReadingMode.BIONIC>(ReadingMode.RSVP);

  const wordCount = useMemo(() => {
    return localText.trim() ? localText.trim().split(/\s+/).length : 0;
  }, [localText]);

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setLocalText(text);
    } catch (err) {
      console.error('Failed to paste: ', err);
    }
  };

  const setTheme = (theme: Theme) => setSettings({ ...settings, theme });

  const getModeContainerStyles = () => {
    if (settings.theme === 'sepia') return 'bg-[#e6d8ba] border-[#dcd2b9] shadow-inner';
    if (settings.theme === 'light') return 'bg-gray-100 border-gray-200 shadow-inner';
    return 'bg-current/[0.08] border-current/10';
  };

  const getButtonActiveStyles = () => {
    if (settings.theme === 'sepia') return 'bg-[#f1e7d0] text-red-600 shadow-sm border border-black/5';
    if (settings.theme === 'light') return 'bg-white text-red-500 shadow-sm border border-black/5';
    return 'bg-current/15 text-red-500 shadow-sm border border-current/5';
  };

  return (
    <div className="flex-1 flex flex-col bg-inherit transition-colors duration-300">
      <header className="w-full border-b border-current/10 sticky top-0 z-50 bg-inherit/80 backdrop-blur-md">
        <div className="max-w-4xl mx-auto px-4 sm:px-0 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="relative w-14 h-14 flex items-center justify-center overflow-hidden rounded-xl shadow-2xl ring-2 ring-red-500/30 bg-[#e63746]">
              <img 
                src="/assets/logo.png" 
                alt="VelociRead Logo" 
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                  const parent = (e.target as HTMLElement).parentElement;
                  if (parent) {
                    parent.innerHTML = `<span class="material-symbols-outlined text-white text-3xl">speed</span>`;
                  }
                }}
              />
            </div>
            <h1 className="text-2xl font-black tracking-tighter">
              <span>VELOCI</span><span className="text-red-500">READ</span>
            </h1>
          </div>
          
          <div className="flex items-center gap-1 bg-current/5 p-1 rounded-xl border border-current/10 backdrop-blur-md">
            {(['dark', 'light', 'sepia'] as Theme[]).map((t) => (
              <button 
                key={t}
                onClick={() => setTheme(t)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${
                  settings.theme === t 
                  ? 'bg-red-500 text-white shadow-md' 
                  : 'opacity-40 hover:opacity-100'
                }`}
              >
                <div 
                  className="w-1.5 h-1.5 rounded-full border border-white/20"
                  style={{ backgroundColor: t === 'dark' ? '#111' : t === 'sepia' ? '#d4c4a8' : '#eee' }}
                />
                <span className="hidden sm:inline">{t}</span>
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-6 relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-red-500/[0.03] rounded-full blur-[120px] pointer-events-none"></div>
        
        <div className="w-full max-w-4xl flex flex-col gap-6 relative z-10">
          <div className="flex flex-col gap-2 group">
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2 opacity-30">
                <span className="material-symbols-outlined text-sm">edit_note</span>
                <label className="text-[10px] font-bold uppercase tracking-widest">Source Text</label>
              </div>
              <button 
                onClick={handlePaste}
                className="text-[10px] font-bold uppercase tracking-widest opacity-40 hover:opacity-100 transition-all flex items-center gap-1.5 bg-current/5 px-3 py-1.5 rounded-lg border border-current/5"
              >
                <span className="material-symbols-outlined text-xs">content_paste</span> Paste
              </button>
            </div>
            <div className="relative w-full rounded-2xl overflow-hidden border border-current/10 bg-current/[0.03] focus-within:border-red-500/30 transition-all shadow-xl">
              <textarea 
                className="w-full min-h-[400px] bg-transparent border-none p-8 text-lg leading-relaxed placeholder-current/20 focus:ring-0 transition-all duration-300 resize-none text-current"
                placeholder="Paste your source text here..."
                value={localText}
                onChange={(e) => setLocalText(e.target.value)}
              />
              <div className="absolute bottom-6 right-8 text-[9px] font-bold uppercase tracking-widest opacity-30 bg-current/10 px-3 py-1.5 rounded-lg backdrop-blur-md">
                {wordCount} Words
              </div>
            </div>
          </div>

          <div className="flex flex-col md:flex-row gap-4 items-stretch">
            <div className={`flex-1 border rounded-2xl p-1.5 flex gap-1.5 transition-colors duration-300 ${getModeContainerStyles()}`}>
              <button 
                onClick={() => setSelectedMode(ReadingMode.RSVP)}
                className={`flex-1 flex items-center justify-center gap-2 py-4 rounded-xl transition-all ${
                  selectedMode === ReadingMode.RSVP 
                  ? getButtonActiveStyles() 
                  : 'opacity-50 hover:opacity-100 hover:bg-current/5'
                }`}
              >
                <span className="material-symbols-outlined text-xl">bolt</span>
                <span className="text-[10px] font-bold uppercase tracking-widest">RSVP</span>
              </button>
              <button 
                onClick={() => setSelectedMode(ReadingMode.BIONIC)}
                className={`flex-1 flex items-center justify-center gap-2 py-4 rounded-xl transition-all ${
                  selectedMode === ReadingMode.BIONIC 
                  ? getButtonActiveStyles() 
                  : 'opacity-50 hover:opacity-100 hover:bg-current/5'
                }`}
              >
                <span className="material-symbols-outlined text-xl">visibility</span>
                <span className="text-[10px] font-bold uppercase tracking-widest">Bionic</span>
              </button>
            </div>

            <button 
              onClick={() => onStart(selectedMode, localText)}
              className="md:w-64 bg-red-500 hover:bg-red-600 text-white font-bold rounded-2xl shadow-lg shadow-red-500/20 transition-all transform active:scale-95 flex items-center justify-center gap-3 py-5"
            >
              <span className="uppercase font-black tracking-widest text-xs">GO FAST</span>
              <span className="material-symbols-outlined text-lg">speed</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default HomeView;
