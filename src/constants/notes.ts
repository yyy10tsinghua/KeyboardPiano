import { KeyBindingDefinition, Note } from '../types';

export const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export const getFrequencyFromMidi = (midi: number): number => {
  return Number((440 * Math.pow(2, (midi - 69) / 12)).toFixed(2));
};

export const midiToNoteName = (midi: number): string => {
  const normalized = Math.max(0, Math.min(127, Math.round(midi)));
  const octave = Math.floor(normalized / 12) - 1;
  return `${NOTE_NAMES[normalized % 12]}${octave}`;
};

export const noteNameToMidi = (noteName: string): number | null => {
  const match = noteName.trim().match(/^([A-G])(#?)(-?\d+)$/i);
  if (!match) return null;

  const [, letter, sharp, octaveText] = match;
  const pitchClass = NOTE_NAMES.indexOf(`${letter.toUpperCase()}${sharp}`);
  if (pitchClass < 0) return null;

  const octave = Number(octaveText);
  const midi = (octave + 1) * 12 + pitchClass;
  return midi >= 0 && midi <= 127 ? midi : null;
};

export const makeNote = (name: string, key?: string): Note => {
  const midi = noteNameToMidi(name) ?? 69;
  return {
    name: midiToNoteName(midi),
    frequency: getFrequencyFromMidi(midi),
    key,
    octave: Math.floor(midi / 12) - 1,
    isSharp: midiToNoteName(midi).includes('#'),
    midi,
  };
};

export const NOTE_OPTIONS = Array.from({ length: 61 }, (_, index) => midiToNoteName(36 + index));

export const KEY_ROWS: Array<{ id: KeyBindingDefinition['row']; keys: string[] }> = [
  { id: 'top', keys: ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'] },
  { id: 'home', keys: ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'] },
  { id: 'bottom', keys: ['z', 'x', 'c', 'v', 'b', 'n', 'm'] },
];

export const DEFAULT_KEY_BINDINGS: Record<string, string> = {
  z: 'C3',
  x: 'C#3',
  c: 'D3',
  v: 'D#3',
  b: 'E3',
  n: 'F3',
  m: 'F#3',
  a: 'G3',
  s: 'G#3',
  d: 'A3',
  f: 'A#3',
  g: 'B3',
  h: 'C4',
  j: 'C#4',
  k: 'D4',
  l: 'D#4',
  q: 'E4',
  w: 'F4',
  e: 'F#4',
  r: 'G4',
  t: 'G#4',
  y: 'A4',
  u: 'A#4',
  i: 'B4',
  o: 'C5',
  p: 'C#5',
};

export const DEFAULT_KEY_DEFINITIONS: KeyBindingDefinition[] = KEY_ROWS.flatMap((row) =>
  row.keys.map((key) => ({
    key,
    label: key.toUpperCase(),
    row: row.id,
    note: DEFAULT_KEY_BINDINGS[key],
  })),
);

export const KEYBOARD_MAPPING: Record<string, Note> = Object.fromEntries(
  Object.entries(DEFAULT_KEY_BINDINGS).map(([key, note]) => [key, makeNote(note, key.toUpperCase())]),
);

export const NOTES_ARRAY = Object.values(KEYBOARD_MAPPING).sort((a, b) => a.frequency - b.frequency);

export const NOTES_BY_NAME = NOTE_OPTIONS.reduce<Record<string, Note>>((accumulator, noteName) => {
  accumulator[noteName] = makeNote(noteName);
  return accumulator;
}, {});