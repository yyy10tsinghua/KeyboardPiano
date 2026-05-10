import type { CSSProperties } from 'react';
import { motion } from 'framer-motion';
import { cn } from '../lib/utils';

interface PianoKeyProps {
  keyboardKey: string;
  note: string;
  isPressed: boolean;
  isSharp: boolean;
  onPress: (key: string) => void;
  onRelease: (key: string) => void;
  className?: string;
  style?: CSSProperties;
}

export const PianoKey = ({ keyboardKey, note, isPressed, isSharp, onPress, onRelease, className, style }: PianoKeyProps) => {
  return (
    <motion.button
      type="button"
      title={`${keyboardKey.toUpperCase()} -> ${note}`}
      style={style}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        onPress(keyboardKey);
      }}
      onPointerUp={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId);
        }
        onRelease(keyboardKey);
      }}
      onPointerCancel={() => onRelease(keyboardKey)}
      whileTap={{ y: 3 }}
      className={cn(
        'relative flex min-w-0 flex-col items-center justify-center gap-1 overflow-hidden rounded-md border px-1.5 py-1 text-center transition focus:outline-none focus:ring-2 focus:ring-teal-300/70',
        isSharp
          ? 'border-slate-700 bg-slate-950 text-slate-100 shadow-inner shadow-black/60'
          : 'border-white/15 bg-slate-100 text-slate-950 shadow-inner shadow-white/60',
        isPressed && !isSharp && 'border-teal-200 bg-teal-200 shadow-[0_0_24px_rgba(45,212,191,0.34)]',
        isPressed && isSharp && 'border-amber-300 bg-amber-300 text-slate-950 shadow-[0_0_24px_rgba(252,211,77,0.28)]',
        className,
      )}
    >
      <span className="max-w-full truncate text-[9px] font-semibold uppercase leading-none tracking-normal opacity-70 md:text-[10px]">{keyboardKey}</span>
      <span className="max-w-full truncate text-[11px] font-semibold leading-none md:text-xs">{note}</span>
    </motion.button>
  );
};