
import React, { useEffect, useMemo } from 'react';
import { ReadingSettings, ReadingMode, Theme } from '../types';

interface SettingsPanelProps {
  settings: ReadingSettings;
  setSettings: (s: ReadingSettings) => void;
  onClose: () => void;
  activeMode: ReadingMode;
  text?: string;
  onJumpToIndex?: (idx: number) => void;
  currentIndex?: number;
}

const SettingsPanel: React.FC<SettingsPanelProps> = ({ 
  settings, setSettings, onClose, activeMode, text, onJumpToIndex, currentIndex 
}) => {
  const words = useMemo(() => text?.trim().split(/\s+/) || [], [text]);

  const updateSetting = (key: keyof ReadingSettings, value: any) => {
    setSettings({ ...settings, [key]: value });
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const getBackgroundStyles = () => {
    if (settings.theme === 'sepia') return 'bg-[#f1e7d0] text-[#433422] border-[#dcd2b9]';
    if (settings.theme === 'light') return 'bg-white text-black border-gray-200';
    return 'bg-[#0a0a0a] text-white border-white/10';
  };

  return (
    <div className="fixed inset-0 z-[100] flex justify-end pointer-events-none">
      <div className="absolute inset-0 pointer-events-auto bg-black/60 backdrop-blur-[4px]" onClick={onClose} />
      
      <aside className={`relative w-full md:w-[380px] h-full border-l shadow-2xl flex flex-col transform transition-transform duration-300 pointer-events-auto ${getBackgroundStyles()}`}>
        <header className="flex items-center justify-between px-6 py-6 border-b border-current/10 shrink-0">
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-red-500">tune</span>
            <h2 className="text-sm font-bold tracking-widest uppercase">Configuration</h2>
          </div>
          <button onClick={onClose} className="p-2 opacity-50 hover:opacity-100 transition-opacity">
            <span className="material-symbols-outlined">close</span>
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-6 py-8 space-y-10">
          {activeMode === ReadingMode.RSVP && words.length > 0 && (
            <section className="space-y-4">
              <h3 className="opacity-40 text-[9px] font-bold tracking-widest uppercase">Progress Seek</h3>
              <div className="space-y-4 bg-current/[0.04] p-5 rounded-2xl border border-current/5">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold opacity-60 uppercase">Position</label>
                  <div className="text-[10px] font-bold opacity-50">{words.length} Words</div>
                </div>
                <input 
                  type="range" 
                  min="0" 
                  max={words.length - 1} 
                  defaultValue={currentIndex || 0}
                  onChange={(e) => {
                    const idx = parseInt(e.target.value);
                    if (onJumpToIndex) onJumpToIndex(idx);
                  }}
                  className="w-full accent-red-500 cursor-pointer"
                />
              </div>
            </section>
          )}

          <section className="space-y-4">
             <h3 className="opacity-40 text-[9px] font-bold tracking-widest uppercase">Theme</h3>
             <div className="flex p-1 bg-current/[0.04] rounded-xl border border-current/5">
                {(['dark', 'light', 'sepia'] as Theme[]).map(t => (
                  <button 
                    key={t}
                    onClick={() => updateSetting('theme', t)}
                    className={`flex-1 py-2.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${
                      settings.theme === t 
                      ? 'bg-red-500 text-white shadow-lg shadow-red-500/20' 
                      : 'opacity-50 hover:opacity-100'
                    }`}
                  >
                    {t}
                  </button>
                ))}
             </div>
          </section>

          <section className="space-y-8">
            <h3 className="opacity-40 text-[9px] font-bold tracking-widest uppercase">Typography</h3>
            <div className="space-y-6">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold opacity-60 uppercase">Font Size</label>
                  <span className="text-red-500 text-xs font-bold">{settings.fontSize}px</span>
                </div>
                <input 
                  type="range" min="14" max="72" value={settings.fontSize} 
                  onChange={(e) => updateSetting('fontSize', parseInt(e.target.value))}
                  className="w-full accent-red-500 h-1 bg-current/10 rounded-full appearance-none" 
                />
              </div>

              {activeMode === ReadingMode.BIONIC && (
                <>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <label className="text-xs font-bold opacity-60 uppercase">Line Height</label>
                      <span className="text-red-500 text-xs font-bold">{settings.lineHeight}</span>
                    </div>
                    <input 
                      type="range" min="1" max="2.5" step="0.1" value={settings.lineHeight} 
                      onChange={(e) => updateSetting('lineHeight', parseFloat(e.target.value))}
                      className="w-full accent-red-500 h-1 bg-current/10 rounded-full appearance-none" 
                    />
                  </div>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <label className="text-xs font-bold opacity-60 uppercase">Word Spacing</label>
                      <span className="text-red-500 text-xs font-bold">{settings.wordSpacing}em</span>
                    </div>
                    <input 
                      type="range" min="0.1" max="2" step="0.1" value={settings.wordSpacing} 
                      onChange={(e) => updateSetting('wordSpacing', parseFloat(e.target.value))}
                      className="w-full accent-red-500 h-1 bg-current/10 rounded-full appearance-none" 
                    />
                  </div>
                   <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <label className="text-xs font-bold opacity-60 uppercase">Bold Intensity</label>
                      <span className="text-red-500 text-xs font-bold">{settings.boldIntensity}%</span>
                    </div>
                    <input 
                      type="range" min="0" max="100" value={settings.boldIntensity} 
                      onChange={(e) => updateSetting('boldIntensity', parseInt(e.target.value))}
                      className="w-full accent-red-500 h-1 bg-current/10 rounded-full appearance-none" 
                    />
                  </div>
                </>
              )}

              {activeMode === ReadingMode.RSVP && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-bold opacity-60 uppercase">Reading Speed</label>
                    <span className="text-red-500 text-xs font-bold">{settings.wpm} WPM</span>
                  </div>
                  <input 
                    type="range" min="100" max="1500" step="10" value={settings.wpm} 
                    onChange={(e) => updateSetting('wpm', parseInt(e.target.value))}
                    className="w-full accent-red-500 h-1 bg-current/10 rounded-full appearance-none" 
                  />
                </div>
              )}
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="opacity-40 text-[9px] font-bold tracking-widest uppercase">Features</h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between p-4 rounded-xl bg-current/[0.03] border border-current/5">
                <span className="text-xs font-bold opacity-70 uppercase tracking-tight">
                  {activeMode === ReadingMode.RSVP ? 'ORP Guide' : 'Night Variation'}
                </span>
                <button 
                  onClick={() => activeMode === ReadingMode.RSVP ? updateSetting('orpHighlight', !settings.orpHighlight) : updateSetting('lowContrast', !settings.lowContrast)}
                  className={`relative inline-flex h-5 w-10 items-center rounded-full transition-colors ${ (activeMode === ReadingMode.RSVP ? settings.orpHighlight : settings.lowContrast) ? 'bg-red-500' : 'bg-current/20'}`}
                >
                  <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition duration-200 ${(activeMode === ReadingMode.RSVP ? settings.orpHighlight : settings.lowContrast) ? 'translate-x-5' : 'translate-x-1'}`} />
                </button>
              </div>
              {activeMode === ReadingMode.BIONIC && (
                <div className="flex items-center justify-between p-4 rounded-xl bg-current/[0.03] border border-current/5">
                  <span className="text-xs font-bold opacity-70 uppercase tracking-tight">Show Stop Words</span>
                  <button 
                    onClick={() => updateSetting('showStopWords', !settings.showStopWords)}
                    className={`relative inline-flex h-5 w-10 items-center rounded-full transition-colors ${settings.showStopWords ? 'bg-red-500' : 'bg-current/20'}`}
                  >
                    <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition duration-200 ${settings.showStopWords ? 'translate-x-5' : 'translate-x-1'}`} />
                  </button>
                </div>
              )}
            </div>
          </section>
        </div>

        <footer className="p-6 border-t border-current/10">
           <button onClick={onClose} className="w-full py-4 bg-red-500 hover:bg-red-600 rounded-xl text-white text-[10px] font-bold uppercase tracking-widest shadow-lg transition-all active:scale-95">
              Done
            </button>
        </footer>
      </aside>
    </div>
  );
};

export default SettingsPanel;
