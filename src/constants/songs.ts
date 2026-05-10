import { Difficulty, Song, SongEvent } from '../types';
import { makeNote } from './notes';

type Step = string | string[] | { notes: string | string[]; duration?: number; velocity?: number };

const normalizeNotes = (notes: string | string[]): string[] => (Array.isArray(notes) ? notes : [notes]);

const createEvents = (steps: Step[]): SongEvent[] => {
  let startTime = 0;

  return steps.map((step, index) => {
    const normalized = typeof step === 'string' || Array.isArray(step)
      ? { notes: normalizeNotes(step), duration: 0.42, velocity: 0.86 }
      : {
          notes: normalizeNotes(step.notes),
          duration: step.duration ?? 0.42,
          velocity: step.velocity ?? 0.86,
        };

    const event: SongEvent = {
      id: `step-${index + 1}`,
      notes: normalized.notes,
      duration: normalized.duration,
      velocity: normalized.velocity,
      startTime,
    };

    startTime += normalized.duration;
    return event;
  });
};

const createSong = (
  id: string,
  name: string,
  artist: string,
  difficulty: Difficulty,
  bpm: number,
  description: string,
  steps: Step[],
): Song => {
  const events = createEvents(steps);
  const uniqueNotes = Array.from(new Set(events.flatMap((event) => event.notes)));

  return {
    id,
    name,
    artist,
    source: 'preset',
    difficulty,
    bpm,
    description,
    events,
    notes: uniqueNotes.map((noteName) => makeNote(noteName)),
  };
};

export const PRESET_SONGS: Song[] = [
  createSong(
    'twinkle-star',
    '小星星',
    'Traditional',
    'easy',
    92,
    '明亮的入门旋律，适合熟悉跟弹节奏。',
    [
      'C4', 'C4', 'G4', 'G4', 'A4', 'A4', { notes: 'G4', duration: 0.82 },
      'F4', 'F4', 'E4', 'E4', 'D4', 'D4', { notes: 'C4', duration: 0.82 },
      'G4', 'G4', 'F4', 'F4', 'E4', 'E4', { notes: 'D4', duration: 0.82 },
      'G4', 'G4', 'F4', 'F4', 'E4', 'E4', { notes: 'D4', duration: 0.82 },
      'C4', 'C4', 'G4', 'G4', 'A4', 'A4', { notes: 'G4', duration: 0.82 },
      'F4', 'F4', 'E4', 'E4', 'D4', 'D4', { notes: 'C4', duration: 0.98 },
    ],
  ),
  createSong(
    'ode-to-joy',
    '欢乐颂',
    'L. v. Beethoven',
    'easy',
    104,
    '规整、清晰的古典旋律，适合练习均匀触键。',
    [
      'E4', 'E4', 'F4', 'G4', 'G4', 'F4', 'E4', 'D4',
      'C4', 'C4', 'D4', 'E4', { notes: 'E4', duration: 0.62 }, 'D4', { notes: 'D4', duration: 0.82 },
      'E4', 'E4', 'F4', 'G4', 'G4', 'F4', 'E4', 'D4',
      'C4', 'C4', 'D4', 'E4', { notes: 'D4', duration: 0.62 }, 'C4', { notes: 'C4', duration: 0.92 },
    ],
  ),
  createSong(
    'happy-birthday',
    '生日快乐',
    'Traditional',
    'easy',
    96,
    '短句清楚，停顿自然，适合聚会即兴。',
    [
      { notes: 'C4', duration: 0.28 }, 'C4', 'D4', { notes: 'C4', duration: 0.55 }, 'F4', { notes: 'E4', duration: 0.82 },
      { notes: 'C4', duration: 0.28 }, 'C4', 'D4', { notes: 'C4', duration: 0.55 }, 'G4', { notes: 'F4', duration: 0.82 },
      { notes: 'C4', duration: 0.28 }, 'C4', 'C5', 'A4', 'F4', 'E4', { notes: 'D4', duration: 0.82 },
      'A#4', 'A#4', 'A4', 'F4', 'G4', { notes: 'F4', duration: 0.98 },
    ],
  ),
  createSong(
    'jingle-bells',
    '铃儿响叮当',
    'J. Pierpont',
    'easy',
    118,
    '节奏轻快，适合快速连击与重音控制。',
    [
      'E4', 'E4', { notes: 'E4', duration: 0.58 }, 'E4', 'E4', { notes: 'E4', duration: 0.58 },
      'E4', 'G4', 'C4', 'D4', { notes: 'E4', duration: 0.88 },
      'F4', 'F4', 'F4', 'F4', 'F4', 'E4', 'E4', 'E4', 'E4', 'D4', 'D4', 'E4', { notes: 'D4', duration: 0.58 }, { notes: 'G4', duration: 0.88 },
      'E4', 'E4', { notes: 'E4', duration: 0.58 }, 'E4', 'E4', { notes: 'E4', duration: 0.58 },
      'E4', 'G4', 'C4', 'D4', { notes: 'E4', duration: 0.88 },
    ],
  ),
  createSong(
    'amazing-grace',
    '奇异恩典',
    'Traditional',
    'medium',
    78,
    '宽广的旋律线条，适合拉开句尾时值。',
    [
      { notes: 'G3', duration: 0.62 }, 'C4', { notes: 'E4', duration: 0.88 }, 'C4', 'E4', { notes: 'D4', duration: 0.62 }, { notes: 'C4', duration: 1.04 },
      'A3', 'G3', 'C4', { notes: 'E4', duration: 0.88 }, 'C4', 'E4', { notes: 'D4', duration: 0.62 }, { notes: 'E4', duration: 1.04 },
      'G4', 'E4', 'G4', { notes: 'E4', duration: 0.88 }, 'C4', 'E4', { notes: 'D4', duration: 0.62 }, { notes: 'C4', duration: 1.08 },
    ],
  ),
  createSong(
    'greensleeves',
    '绿袖子',
    'Traditional',
    'medium',
    84,
    '古风小调色彩，包含更多半音进行。',
    [
      'A3', 'C4', 'D4', { notes: 'E4', duration: 0.62 }, 'F4', 'E4', { notes: 'D4', duration: 0.62 }, 'B3',
      'G3', 'A3', 'B3', { notes: 'C4', duration: 0.62 }, 'A3', { notes: 'A3', duration: 0.82 },
      'A3', 'C4', 'D4', { notes: 'E4', duration: 0.62 }, 'F4', 'E4', { notes: 'D4', duration: 0.62 }, 'B3',
      'G3', 'B3', 'A3', { notes: 'G#3', duration: 0.62 }, 'A3', { notes: 'A3', duration: 0.82 },
    ],
  ),
  createSong(
    'auld-lang-syne',
    '友谊地久天长',
    'Traditional',
    'medium',
    88,
    '舒展的民谣旋律，适合慢速跟弹。',
    [
      'C4', 'F4', { notes: 'F4', duration: 0.52 }, 'F4', 'A4', 'G4', { notes: 'F4', duration: 0.74 }, 'G4',
      'A4', 'F4', { notes: 'F4', duration: 0.52 }, 'A4', 'C5', 'D5', { notes: 'C5', duration: 0.96 },
      'A4', 'F4', { notes: 'F4', duration: 0.52 }, 'A4', 'G4', 'F4', { notes: 'G4', duration: 0.72 }, 'A4',
      'G4', 'F4', 'D4', 'D4', 'C4', { notes: 'F4', duration: 1.04 },
    ],
  ),
  createSong(
    'pachelbel-canon',
    '卡农片段',
    'J. Pachelbel',
    'medium',
    76,
    '和声色彩更丰富，包含按键触发的三和弦。',
    [
      ['D4', 'F#4', 'A4'], ['A3', 'C#4', 'E4'], ['B3', 'D4', 'F#4'], ['F#3', 'A3', 'C#4'],
      ['G3', 'B3', 'D4'], ['D3', 'F#3', 'A3'], ['G3', 'B3', 'D4'], ['A3', 'C#4', 'E4'],
      'F#4', 'E4', 'D4', 'C#4', 'B3', 'A3', 'B3', 'C#4',
      'D4', 'E4', 'F#4', 'A4', 'B4', 'F#4', 'A4', 'B4',
    ],
  ),
  createSong(
    'turkish-march',
    '土耳其进行曲片段',
    'W. A. Mozart',
    'hard',
    132,
    '颗粒感更强的快速旋律，适合挑战手速。',
    [
      'B3', 'A3', 'G#3', 'A3', 'C4', 'D4', 'C4', 'B3', 'C4', 'E4',
      'F4', 'E4', 'D#4', 'E4', 'B4', 'A4', 'G#4', 'A4', 'B4', 'A4', 'G#4', 'A4', 'C5',
      'A4', 'C5', 'B4', 'A4', 'G4', 'F4', 'E4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'B4', 'A4',
    ],
  ),
  createSong(
    'wedding-march',
    '婚礼进行曲片段',
    'R. Wagner',
    'hard',
    84,
    '庄重的和弦推进，适合体验跟弹模式的复音触发。',
    [
      ['C4', 'E4', 'G4'], ['C4', 'E4', 'G4'], ['C4', 'F4', 'A4'], ['C4', 'E4', 'G4'],
      ['D4', 'F4', 'A4'], ['E4', 'G4', 'C5'], { notes: ['F4', 'A4', 'C5'], duration: 0.82 },
      ['G3', 'D4', 'B4'], ['C4', 'E4', 'G4'], ['G3', 'D4', 'B4'], ['C4', 'E4', 'C5'],
      'G4', 'A4', 'G4', 'E4', ['F4', 'A4', 'C5'], ['E4', 'G4', 'C5'], { notes: ['C4', 'E4', 'G4'], duration: 1.08 },
    ],
  ),
];

export const getSongDuration = (song: Song): number => {
  const lastEvent = song.events[song.events.length - 1];
  return lastEvent ? (lastEvent.startTime ?? 0) + lastEvent.duration : 0;
};