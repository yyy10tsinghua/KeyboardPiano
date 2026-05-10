import { KEY_ROWS, noteNameToMidi } from '../constants/notes';
import { PianoKey } from './PianoKey';
import { cn } from '../lib/utils';

interface PianoKeyboardProps {
  keyBindings: Record<string, string>;
  pressedKeys: Set<string>;
  onPress: (key: string) => void;
  onRelease: (key: string) => void;
}

export const PianoKeyboard = ({ keyBindings, pressedKeys, onPress, onRelease }: PianoKeyboardProps) => {
  return (
    <div className="w-full select-none space-y-2 rounded-lg border border-white/10 bg-black/20 p-3 shadow-2xl shadow-black/30">
      {KEY_ROWS.map((row, rowIndex) => (
        <div
          key={row.id}
          className={cn('grid gap-2', rowIndex === 1 && 'pl-[5%]', rowIndex === 2 && 'pl-[12%] pr-[12%]')}
          style={{ gridTemplateColumns: `repeat(${row.keys.length}, minmax(42px, 1fr))` }}
        >
          {row.keys.map((key) => {
            const note = keyBindings[key] ?? '--';
            const midi = noteNameToMidi(note);
            const isSharp = note.includes('#');

            return (
              <PianoKey
                key={key}
                keyboardKey={key.toUpperCase()}
                note={midi === null ? '--' : note}
                isSharp={isSharp}
                isPressed={pressedKeys.has(key)}
                onPress={() => onPress(key)}
                onRelease={() => onRelease(key)}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
};