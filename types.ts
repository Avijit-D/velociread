
export enum ReadingMode {
  HOME = 'HOME',
  RSVP = 'RSVP',
  BIONIC = 'BIONIC'
}

export type Theme = 'dark' | 'light' | 'sepia';

export interface ReadingSettings {
  wpm: number;
  fontSize: number;
  lineHeight: number;
  wordSpacing: number;
  theme: Theme;
  lowContrast: boolean; // New property for Bionic mode variation
  showStopWords: boolean;
  boldIntensity: number;
  stopWordOpacity: number;
  orpHighlight: boolean;
}

export interface BionicWord {
  fixation: string;
  rest: string;
  isStopWord: boolean;
}
