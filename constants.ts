
import { ReadingSettings } from './types';

export const DEFAULT_SETTINGS: ReadingSettings = {
  wpm: 350,
  fontSize: 24,
  lineHeight: 1.6,
  wordSpacing: 0.5,
  theme: 'dark',
  lowContrast: false,
  showStopWords: true,
  boldIntensity: 75,
  stopWordOpacity: 40,
  orpHighlight: true
};

export const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'but', 'or', 'for', 'nor', 'on', 'at', 'to', 'from', 'by', 'with', 'in', 'is', 'it', 'that', 'this', 'so', 'if', 'be', 'of'
]);
