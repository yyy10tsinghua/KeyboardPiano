export type Difficulty = 'easy' | 'medium' | 'hard';
export type PlayMode = 'guided' | 'professional';
export type SongSource = 'preset' | 'imported';
export type SynthType = 'piano' | 'sine' | 'triangle' | 'square' | 'sawtooth';
export type KeyboardRow = 'number' | 'top' | 'home' | 'bottom' | 'space';

export interface Note {
  name: string;
  frequency: number;
  key?: string;
  octave: number;
  isSharp: boolean;
  midi?: number;
}

export interface SongEvent {
  id: string;
  notes: string[];
  duration: number;
  velocity: number;
  startTime?: number;
}

export interface ImportValidation {
  ok: boolean;
  errors: string[];
  warnings: string[];
  stats: {
    format?: number;
    trackCount: number;
    noteCount: number;
    eventCount: number;
    chordCount: number;
    durationSeconds: number;
    ticksPerBeat?: number;
    ignoredPercussionNotes?: number;
  };
}

export interface Song {
  id: string;
  name: string;
  artist: string;
  source: SongSource;
  difficulty: Difficulty;
  description: string;
  bpm: number;
  events: SongEvent[];
  notes: Note[];
  createdAt?: string;
  validation?: ImportValidation;
}

export interface KeyBindingDefinition {
  key: string;
  label: string;
  row: KeyboardRow;
  note: string;
  width?: number;
}

export interface GameState {
  mode: PlayMode;
  currentSong: Song | null;
  currentEventIndex: number;
  pressedKeys: Set<string>;
  volume: number;
  synthType: SynthType;
  importedSongs: Song[];
  keyBindings: Record<string, string>;
  lastPlayedNotes: string[];
  importReport: ImportValidation | null;
}
