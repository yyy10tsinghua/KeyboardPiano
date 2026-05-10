import { ImportValidation, Song, SongEvent } from '../types';
import { makeNote, midiToNoteName } from '../constants/notes';

interface RawMidiNote {
  midi: number;
  channel: number;
  startTick: number;
  endTick: number;
  velocity: number;
}

interface TempoChange {
  tick: number;
  microsecondsPerBeat: number;
  secondsAtTick: number;
}

class MidiReader {
  private view: DataView;
  offset = 0;

  constructor(buffer: ArrayBuffer) {
    this.view = new DataView(buffer);
  }

  get length() {
    return this.view.byteLength;
  }

  get remaining() {
    return this.length - this.offset;
  }

  seek(offset: number) {
    this.offset = Math.max(0, Math.min(this.length, offset));
  }

  unread() {
    this.offset = Math.max(0, this.offset - 1);
  }

  readUint8(): number {
    const value = this.view.getUint8(this.offset);
    this.offset += 1;
    return value;
  }

  readUint16(): number {
    const value = this.view.getUint16(this.offset, false);
    this.offset += 2;
    return value;
  }

  readUint32(): number {
    const value = this.view.getUint32(this.offset, false);
    this.offset += 4;
    return value;
  }

  readString(length: number): string {
    let result = '';
    for (let index = 0; index < length; index += 1) {
      result += String.fromCharCode(this.readUint8());
    }
    return result;
  }

  readBytes(length: number): number[] {
    const bytes: number[] = [];
    for (let index = 0; index < length && this.remaining > 0; index += 1) {
      bytes.push(this.readUint8());
    }
    return bytes;
  }
}

const readVariableLength = (reader: MidiReader): number => {
  let value = 0;
  let bytes = 0;

  while (reader.remaining > 0 && bytes < 4) {
    const byte = reader.readUint8();
    value = (value << 7) | (byte & 0x7f);
    bytes += 1;
    if ((byte & 0x80) === 0) break;
  }

  return value;
};

const buildValidation = (): ImportValidation => ({
  ok: false,
  errors: [],
  warnings: [],
  stats: {
    trackCount: 0,
    noteCount: 0,
    eventCount: 0,
    chordCount: 0,
    durationSeconds: 0,
    ignoredPercussionNotes: 0,
  },
});

const clampDuration = (duration: number): number => {
  if (!Number.isFinite(duration)) return 0.3;
  return Math.max(0.08, Math.min(3.5, Number(duration.toFixed(3))));
};

const prepareTempoMap = (tempoChanges: TempoChange[], ticksPerBeat: number): TempoChange[] => {
  const sorted = tempoChanges
    .slice()
    .sort((first, second) => first.tick - second.tick)
    .filter((change, index, list) => index === 0 || change.tick !== list[index - 1].tick);

  if (sorted.length === 0 || sorted[0].tick !== 0) {
    sorted.unshift({ tick: 0, microsecondsPerBeat: 500000, secondsAtTick: 0 });
  }

  let seconds = 0;
  let lastTick = sorted[0].tick;
  let lastTempo = sorted[0].microsecondsPerBeat;
  sorted[0].secondsAtTick = 0;

  for (let index = 1; index < sorted.length; index += 1) {
    const change = sorted[index];
    seconds += ((change.tick - lastTick) * lastTempo) / ticksPerBeat / 1000000;
    change.secondsAtTick = seconds;
    lastTick = change.tick;
    lastTempo = change.microsecondsPerBeat;
  }

  return sorted;
};

const tickToSeconds = (tick: number, tempoMap: TempoChange[], ticksPerBeat: number): number => {
  let activeTempo = tempoMap[0];

  for (let index = 1; index < tempoMap.length; index += 1) {
    if (tempoMap[index].tick > tick) break;
    activeTempo = tempoMap[index];
  }

  return activeTempo.secondsAtTick + ((tick - activeTempo.tick) * activeTempo.microsecondsPerBeat) / ticksPerBeat / 1000000;
};

const parseTrack = (
  reader: MidiReader,
  trackEnd: number,
  notes: RawMidiNote[],
  tempoChanges: TempoChange[],
  validation: ImportValidation,
) => {
  let tick = 0;
  let runningStatus: number | null = null;
  const activeNotes = new Map<string, RawMidiNote[]>();

  const beginNote = (midi: number, channel: number, velocity: number) => {
    if (channel === 9) {
      validation.stats.ignoredPercussionNotes = (validation.stats.ignoredPercussionNotes ?? 0) + 1;
      return;
    }

    const key = `${channel}:${midi}`;
    const noteStack = activeNotes.get(key) ?? [];
    noteStack.push({ midi, channel, startTick: tick, endTick: tick, velocity });
    activeNotes.set(key, noteStack);
  };

  const endNote = (midi: number, channel: number) => {
    const key = `${channel}:${midi}`;
    const noteStack = activeNotes.get(key);
    const activeNote = noteStack?.pop();
    if (!activeNote) return;

    activeNote.endTick = Math.max(tick, activeNote.startTick + 1);
    notes.push(activeNote);
    if (noteStack && noteStack.length === 0) activeNotes.delete(key);
  };

  while (reader.offset < trackEnd && reader.remaining > 0) {
    tick += readVariableLength(reader);
    let statusByte = reader.readUint8();

    if (statusByte < 0x80) {
      if (runningStatus === null) {
        validation.warnings.push('发现无 running status 的 MIDI 事件，已停止解析该轨道的剩余部分。');
        break;
      }
      reader.unread();
      statusByte = runningStatus;
    }

    if (statusByte === 0xff) {
      const metaType = reader.readUint8();
      const length = readVariableLength(reader);
      const payload = reader.readBytes(length);

      if (metaType === 0x51 && payload.length === 3) {
        const microsecondsPerBeat = (payload[0] << 16) | (payload[1] << 8) | payload[2];
        tempoChanges.push({ tick, microsecondsPerBeat, secondsAtTick: 0 });
      }

      if (metaType === 0x2f) break;
      continue;
    }

    if (statusByte === 0xf0 || statusByte === 0xf7) {
      const length = readVariableLength(reader);
      reader.seek(reader.offset + length);
      continue;
    }

    runningStatus = statusByte;
    const eventType = statusByte & 0xf0;
    const channel = statusByte & 0x0f;
    const dataLength = eventType === 0xc0 || eventType === 0xd0 ? 1 : 2;
    const data1 = reader.readUint8();
    const data2 = dataLength === 2 ? reader.readUint8() : 0;

    if (eventType === 0x90 && data2 > 0) {
      beginNote(data1, channel, data2);
    } else if (eventType === 0x80 || (eventType === 0x90 && data2 === 0)) {
      endNote(data1, channel);
    }
  }

  activeNotes.forEach((noteStack) => {
    noteStack.forEach((note) => {
      note.endTick = note.startTick + 120;
      notes.push(note);
    });
  });
};

const groupNotesIntoEvents = (
  rawNotes: RawMidiNote[],
  ticksPerBeat: number,
  tempoMap: TempoChange[],
): SongEvent[] => {
  const sortedNotes = rawNotes
    .slice()
    .sort((first, second) => first.startTick - second.startTick || first.midi - second.midi);
  const threshold = Math.max(1, Math.round(ticksPerBeat / 48));
  const events: SongEvent[] = [];

  let index = 0;
  while (index < sortedNotes.length) {
    const groupStart = sortedNotes[index].startTick;
    const group: RawMidiNote[] = [];

    while (index < sortedNotes.length && sortedNotes[index].startTick - groupStart <= threshold) {
      group.push(sortedNotes[index]);
      index += 1;
    }

    const uniqueMidiNotes = Array.from(new Set(group.map((note) => note.midi))).sort((first, second) => first - second);
    const startTime = tickToSeconds(groupStart, tempoMap, ticksPerBeat);
    const longestEnd = Math.max(...group.map((note) => note.endTick));
    const duration = tickToSeconds(longestEnd, tempoMap, ticksPerBeat) - startTime;
    const velocity = group.reduce((sum, note) => sum + note.velocity, 0) / group.length / 127;

    events.push({
      id: `midi-${events.length + 1}`,
      notes: uniqueMidiNotes.map(midiToNoteName),
      duration: clampDuration(duration),
      velocity: Number(Math.max(0.2, Math.min(1, velocity)).toFixed(2)),
      startTime: Number(startTime.toFixed(3)),
    });
  }

  return events;
};

const difficultyFromEventCount = (eventCount: number): Song['difficulty'] => {
  if (eventCount < 80) return 'easy';
  if (eventCount < 240) return 'medium';
  return 'hard';
};

const stripExtension = (fileName: string): string => fileName.replace(/\.(mid|midi)$/i, '').trim() || 'Imported MIDI';

export const parseMidiFile = async (file: File): Promise<{ song: Song | null; validation: ImportValidation }> => {
  const validation = buildValidation();

  if (!/\.(mid|midi)$/i.test(file.name)) {
    validation.errors.push('仅支持 .mid 或 .midi 文件。');
    return { song: null, validation };
  }

  if (file.size > 5 * 1024 * 1024) {
    validation.warnings.push('文件超过 5MB，导入后可能不适合作为按键跟弹曲目。');
  }

  try {
    const reader = new MidiReader(await file.arrayBuffer());

    if (reader.remaining < 14 || reader.readString(4) !== 'MThd') {
      validation.errors.push('不是有效的 Standard MIDI File。');
      return { song: null, validation };
    }

    const headerLength = reader.readUint32();
    const headerEnd = reader.offset + headerLength;
    const format = reader.readUint16();
    const trackCount = reader.readUint16();
    const division = reader.readUint16();

    validation.stats.format = format;
    validation.stats.trackCount = trackCount;

    if ((division & 0x8000) !== 0) {
      validation.errors.push('暂不支持 SMPTE 时间分辨率的 MIDI 文件。');
      return { song: null, validation };
    }

    const ticksPerBeat = division;
    validation.stats.ticksPerBeat = ticksPerBeat;
    reader.seek(headerEnd);

    const rawNotes: RawMidiNote[] = [];
    const tempoChanges: TempoChange[] = [{ tick: 0, microsecondsPerBeat: 500000, secondsAtTick: 0 }];

    for (let trackIndex = 0; trackIndex < trackCount && reader.remaining >= 8; trackIndex += 1) {
      const chunkId = reader.readString(4);
      const chunkLength = reader.readUint32();
      const chunkEnd = reader.offset + chunkLength;

      if (chunkId === 'MTrk') {
        parseTrack(reader, chunkEnd, rawNotes, tempoChanges, validation);
      } else {
        validation.warnings.push(`跳过未知 MIDI 块 ${chunkId}。`);
      }

      reader.seek(chunkEnd);
    }

    if (rawNotes.length === 0) {
      validation.errors.push('未找到可播放的旋律音符。');
      return { song: null, validation };
    }

    const tempoMap = prepareTempoMap(tempoChanges, ticksPerBeat);
    const events = groupNotesIntoEvents(rawNotes, ticksPerBeat, tempoMap);
    const lastEvent = events[events.length - 1];
    const durationSeconds = lastEvent ? (lastEvent.startTime ?? 0) + lastEvent.duration : 0;

    validation.stats.noteCount = rawNotes.length;
    validation.stats.eventCount = events.length;
    validation.stats.chordCount = events.filter((event) => event.notes.length > 1).length;
    validation.stats.durationSeconds = Number(durationSeconds.toFixed(1));

    if (events.length < 4) {
      validation.errors.push('有效音符过少，无法形成可跟弹曲目。');
    }

    if (events.length > 1600) {
      validation.warnings.push('事件数量较多，跟弹时会比较长，建议导入主旋律轨道或较短片段。');
    }

    const maxChordSize = Math.max(...events.map((event) => event.notes.length));
    if (maxChordSize > 8) {
      validation.warnings.push('检测到密集和弦，部分电脑扬声器可能会产生拥挤感。');
    }

    if ((validation.stats.ignoredPercussionNotes ?? 0) > 0) {
      validation.warnings.push('已忽略 MIDI 第 10 通道的打击乐事件。');
    }

    validation.ok = validation.errors.length === 0;
    if (!validation.ok) return { song: null, validation };

    const firstTempo = tempoMap[0].microsecondsPerBeat;
    const song: Song = {
      id: `imported-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: stripExtension(file.name),
      artist: 'Imported MIDI',
      source: 'imported',
      difficulty: difficultyFromEventCount(events.length),
      bpm: Math.round(60000000 / firstTempo),
      description: `从 ${file.name} 导入，${events.length} 个演奏事件。`,
      events,
      notes: Array.from(new Set(events.flatMap((event) => event.notes))).map((noteName) => makeNote(noteName)),
      createdAt: new Date().toISOString(),
      validation,
    };

    return { song, validation };
  } catch (error) {
    validation.errors.push(error instanceof Error ? error.message : 'MIDI 文件解析失败。');
    validation.ok = false;
    return { song: null, validation };
  }
};