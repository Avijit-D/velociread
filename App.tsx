
import React, { useState } from 'react';
import { ReadingMode, ReadingSettings } from './types';
import { DEFAULT_SETTINGS } from './constants';
import HomeView from './components/HomeView';
import RSVPView from './components/RSVPView';
import BionicView from './components/BionicView';
import SettingsPanel from './components/SettingsPanel';

const App: React.FC = () => {
  const [mode, setMode] = useState<ReadingMode>(ReadingMode.HOME);
  const [text, setText] = useState<string>('');
  const [settings, setSettings] = useState<ReadingSettings>(DEFAULT_SETTINGS);
  const [showSettings, setShowSettings] = useState(false);

  const handleStart = (selectedMode: ReadingMode, inputText: string) => {
    if (!inputText.trim()) return;
    setText(inputText);
    // Reset lowContrast variation when starting a new session
    setSettings(s => ({ ...s, lowContrast: false }));
    setMode(selectedMode);
  };

  const handleBackToHome = () => {
    setSettings(s => ({ ...s, lowContrast: false }));
    setMode(ReadingMode.HOME);
    setShowSettings(false);
  };

  const handleSwitchMode = (newMode: ReadingMode) => {
    // Reset lowContrast variation when switching modes
    setSettings(s => ({ ...s, lowContrast: false }));
    setMode(newMode);
  };

  const getThemeClass = () => {
    // Other modes always use the standard themes
    if (settings.theme === 'sepia') return 'theme-sepia';
    if (settings.theme === 'light') return 'theme-light';
    return 'bg-black text-white';
  };

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-300 ${getThemeClass()}`}>
      {mode === ReadingMode.HOME && (
        <HomeView 
          onStart={handleStart} 
          settings={settings} 
          setSettings={setSettings} 
          initialText={text}
          onOpenSettings={() => setShowSettings(true)}
        />
      )}
      
      {mode === ReadingMode.RSVP && (
        <RSVPView 
          text={text} 
          settings={settings} 
          setSettings={setSettings}
          onBack={handleBackToHome}
          onOpenSettings={() => setShowSettings(true)}
          onSwitchMode={handleSwitchMode}
        />
      )}

      {mode === ReadingMode.BIONIC && (
        <BionicView 
          text={text} 
          settings={settings} 
          onBack={handleBackToHome}
          onOpenSettings={() => setShowSettings(true)}
          setSettings={setSettings}
          onSwitchMode={handleSwitchMode}
        />
      )}

      {showSettings && (
        <SettingsPanel 
          settings={settings} 
          setSettings={setSettings} 
          onClose={() => setShowSettings(false)}
          activeMode={mode}
          text={text}
          onJumpToIndex={(idx) => {
            const event = new CustomEvent('rsvp-jump', { detail: idx });
            window.dispatchEvent(event);
          }}
        />
      )}
    </div>
  );
};

export default App;
