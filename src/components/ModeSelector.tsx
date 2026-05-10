import { Music, SlidersHorizontal } from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import { cn } from '../lib/utils';

export const ModeSelector = () => {
  const { mode, setMode } = useGameStore();

  return (
    <div className="inline-grid grid-cols-2 rounded-lg border border-white/10 bg-white/[0.04] p-1">
      <button
        type="button"
        onClick={() => setMode('guided')}
        className={cn(
          'flex h-9 items-center justify-center gap-2 rounded-md px-4 text-sm font-medium text-slate-300 transition',
          mode === 'guided' && 'bg-teal-400 text-slate-950 shadow-[0_0_18px_rgba(45,212,191,0.22)]',
        )}
      >
        <Music className="h-4 w-4" />
        跟弹
      </button>
      <button
        type="button"
        onClick={() => setMode('professional')}
        className={cn(
          'flex h-9 items-center justify-center gap-2 rounded-md px-4 text-sm font-medium text-slate-300 transition',
          mode === 'professional' && 'bg-amber-300 text-slate-950 shadow-[0_0_18px_rgba(252,211,77,0.18)]',
        )}
      >
        <SlidersHorizontal className="h-4 w-4" />
        专业
      </button>
    </div>
  );
};