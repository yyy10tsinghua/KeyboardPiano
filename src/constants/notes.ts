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
  const normalizedName = midiToNoteName(midi);

  return {
    name: normalizedName,
    frequency: getFrequencyFromMidi(midi),
    key,
    octave: Math.floor(midi / 12) - 1,
    isSharp: normalizedName.includes('#'),
    midi,
  };
};

export const NOTE_OPTIONS = Array.from({ length: 73 }, (_, index) => midiToNoteName(24 + index));

const createKey = (
  key: string,
  label: string,
  row: KeyBindingDefinition['row'],
  width = 4,
): Omit<KeyBindingDefinition, 'note'> => ({ key, label, row, width });

export const KEY_ROWS: Array<{ id: KeyBindingDefinition['row']; keys: Array<Omit<KeyBindingDefinition, 'note'>> }> = [
  {
    id: 'number',
    keys: [
      createKey('Backquote', '`', 'number'),
      createKey('Digit1', '1', 'number'),
      createKey('Digit2', '2', 'number'),
      createKey('Digit3', '3', 'number'),
      createKey('Digit4', '4', 'number'),
      createKey('Digit5', '5', 'number'),
      createKey('Digit6', '6', 'number'),
      createKey('Digit7', '7', 'number'),
      createKey('Digit8', '8', 'number'),
      createKey('Digit9', '9', 'number'),
      createKey('Digit0', '0', 'number'),
      createKey('Minus', '-', 'number'),
      createKey('Equal', '=', 'number'),
      createKey('Backspace', 'Back', 'number', 8),
    ],
  },
  {
    id: 'top',
    keys: [
      createKey('Tab', 'Tab', 'top', 6),
      createKey('KeyQ', 'Q', 'top'),
      createKey('KeyW', 'W', 'top'),
      createKey('KeyE', 'E', 'top'),
      createKey('KeyR', 'R', 'top'),
      createKey('KeyT', 'T', 'top'),
      createKey('KeyY', 'Y', 'top'),
      createKey('KeyU', 'U', 'top'),
      createKey('KeyI', 'I', 'top'),
      createKey('KeyO', 'O', 'top'),
      createKey('KeyP', 'P', 'top'),
      createKey('BracketLeft', '[', 'top'),
      createKey('BracketRight', ']', 'top'),
      createKey('Backslash', '\\', 'top', 6),
    ],
  },
  {
    id: 'home',
    keys: [
      createKey('CapsLock', 'Caps', 'home', 7),
      createKey('KeyA', 'A', 'home'),
      createKey('KeyS', 'S', 'home'),
      createKey('KeyD', 'D', 'home'),
      createKey('KeyF', 'F', 'home'),
      createKey('KeyG', 'G', 'home'),
      createKey('KeyH', 'H', 'home'),
      createKey('KeyJ', 'J', 'home'),
      createKey('KeyK', 'K', 'home'),
      createKey('KeyL', 'L', 'home'),
      createKey('Semicolon', ';', 'home'),
      createKey('Quote', "'", 'home'),
      createKey('Enter', 'Enter', 'home', 9),
    ],
  },
  {
    id: 'bottom',
    keys: [
      createKey('ShiftLeft', 'Shift', 'bottom', 9),
      createKey('KeyZ', 'Z', 'bottom'),
      createKey('KeyX', 'X', 'bottom'),
      createKey('KeyC', 'C', 'bottom'),
      createKey('KeyV', 'V', 'bottom'),
      createKey('KeyB', 'B', 'bottom'),
      createKey('KeyN', 'N', 'bottom'),
      createKey('KeyM', 'M', 'bottom'),
      createKey('Comma', ',', 'bottom'),
      createKey('Period', '.', 'bottom'),
      createKey('Slash', '/', 'bottom'),
      createKey('ShiftRight', 'Shift', 'bottom', 11),
    ],
  },
  {
    id: 'space',
    keys: [createKey('Space', 'Space', 'space', 60)],
  },
];

export const KEY_DEFINITIONS: Array<Omit<KeyBindingDefinition, 'note'>> = KEY_ROWS.flatMap((row) => row.keys);

export const PLAYABLE_KEY_CODES = new Set(KEY_DEFINITIONS.map((definition) => definition.key));

const DEFAULT_START_MIDI = 36;

export const DEFAULT_KEY_BINDINGS: Record<string, string> = KEY_DEFINITIONS.reduce<Record<string, string>>(
  (accumulator, definition, index) => {
    accumulator[definition.key] = midiToNoteName(DEFAULT_START_MIDI + index);
    return accumulator;
  },
  {},
);

export const LEGACY_KEY_TO_CODE: Record<string, string> = {
  z: 'KeyZ',
  x: 'KeyX',
  c: 'KeyC',
  v: 'KeyV',
  b: 'KeyB',
  n: 'KeyN',
  m: 'KeyM',
  a: 'KeyA',
  s: 'KeyS',
  d: 'KeyD',
  f: 'KeyF',
  g: 'KeyG',
  h: 'KeyH',
  j: 'KeyJ',
  k: 'KeyK',
  l: 'KeyL',
  q: 'KeyQ',
  w: 'KeyW',
  e: 'KeyE',
  r: 'KeyR',
  t: 'KeyT',
  y: 'KeyY',
  u: 'KeyU',
  i: 'KeyI',
  o: 'KeyO',
  p: 'KeyP',
};

export const migrateLegacyKeyBindings = (bindings: Record<string, string> = {}): Record<string, string> => {
  const migrated: Record<string, string> = {};

  Object.entries(bindings).forEach(([key, note]) => {
    const normalizedKey = LEGACY_KEY_TO_CODE[key] ?? key;
    if (PLAYABLE_KEY_CODES.has(normalizedKey)) {
      migrated[normalizedKey] = note;
    }
  });

  return migrated;
};

export const DEFAULT_KEY_DEFINITIONS: KeyBindingDefinition[] = KEY_DEFINITIONS.map((definition) => ({
  ...definition,
  note: DEFAULT_KEY_BINDINGS[definition.key],
}));

export const KEYBOARD_MAPPING: Record<string, Note> = Object.fromEntries(
  DEFAULT_KEY_DEFINITIONS.map((definition) => [
    definition.key,
    makeNote(definition.note, definition.label),
  ]),
);

export const NOTES_ARRAY = Object.values(KEYBOARD_MAPPING).sort((a, b) => a.frequency - b.frequency);

export const NOTES_BY_NAME = NOTE_OPTIONS.reduce<Record<string, Note>>((accumulator, noteName) => {
  accumulator[noteName] = makeNote(noteName);
  return accumulator;
}, {});