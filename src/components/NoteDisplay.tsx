import { AnimatePresence, motion } from 'framer-motion';

interface NoteDisplayProps {
  notes: string[];
  currentIndex: number;
  total: number;
}

export const NoteDisplay = ({ notes, currentIndex, total }: NoteDisplayProps) => {
  const progress = total > 0 ? (currentIndex / total) * 100 : 0;
  const label = notes.length > 0 ? notes.join(' + ') : 'Ready';

  return (
    <div className="space-y-5">
      <div className="flex h-36 items-center justify-center rounded-lg border border-white/10 bg-white/[0.035] px-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${label}-${currentIndex}`}
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 1.03 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="max-w-full truncate bg-gradient-to-r from-teal-200 via-slate-100 to-amber-200 bg-clip-text text-center text-5xl font-semibold leading-tight text-transparent md:text-6xl"
          >
            {label}
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-gradient-to-r from-teal-300 via-sky-300 to-amber-300 transition-[width] duration-200"
          style={{ width: `${Math.min(100, progress)}%` }}
        />
      </div>
    </div>
  );
};