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
    <div className="w-full select-none space-y-1.5 rounded-lg border border-white/10 bg-black/20 p-2 shadow-2xl shadow-black/30">
      {KEY_ROWS.map((row) => (
        <div
          key={row.id}
          className="grid gap-1.5"
          style={{ gridTemplateColumns: 'repeat(60, minmax(0, 1fr))' }}
        >
          {row.keys.map((definition) => {
            const width = definition.width ?? 4;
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
                className={cn(width > 4 && 'px-2')}
                style={{ gridColumn: `span ${width}`, aspectRatio: `${width} / 4` }}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
};