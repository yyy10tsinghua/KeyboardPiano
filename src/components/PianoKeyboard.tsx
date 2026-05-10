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
      {KEY_ROWS.map((row) => (
        <div
          key={row.id}
          className="grid gap-2"
          style={{ gridTemplateColumns: 'repeat(60, minmax(0, 1fr))' }}
        >
          {row.keys.map((definition) => {
            const note = keyBindings[definition.key] ?? '--';
            const midi = noteNameToMidi(note);
            const isSharp = note.includes('#');

            return (
              <PianoKey
                key={definition.key}
                keyboardKey={definition.label}
                note={midi === null ? '--' : note}
                isSharp={isSharp}
                isPressed={pressedKeys.has(definition.key)}
                onPress={() => onPress(definition.key)}
                onRelease={() => onRelease(definition.key)}
                className={cn((definition.width ?? 4) > 4 && 'px-1')}
                style={{ gridColumn: `span ${definition.width ?? 4}` }}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
};