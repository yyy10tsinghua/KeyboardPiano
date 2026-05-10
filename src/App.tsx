import { ChangeEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Keyboard,
  Library,
  Music,
  Play,
  RotateCcw,
  Settings2,
  Sparkles,
  Trash2,
  Upload,
  Volume2,
} from 'lucide-react';
import { audioController } from './audio/AudioController';
import { ModeSelector } from './components/ModeSelector';
import { NoteDisplay } from './components/NoteDisplay';
import { PianoKeyboard } from './components/PianoKeyboard';
import { DEFAULT_KEY_BINDINGS, KEY_DEFINITIONS, KEY_ROWS, NOTE_OPTIONS, PLAYABLE_KEY_CODES } from './constants/notes';
import { getSongDuration, PRESET_SONGS } from './constants/songs';
import { parseMidiFile } from './lib/midiParser';
import { cn } from './lib/utils';
import { useGameStore } from './store/gameStore';
import { ImportValidation, Song } from './types';

const formatDuration = (seconds: number) => {
  const safeSeconds = Math.max(0, Math.round(seconds));
  const minutes = Math.floor(safeSeconds / 60);
  const remainingSeconds = safeSeconds % 60;
  return `${minutes}:${String(remainingSeconds).padStart(2, '0')}`;
};

const formatDifficulty = (difficulty: Song['difficulty']) => {
  if (difficulty === 'easy') return '轻松';
  if (difficulty === 'medium') return '进阶';
  return '挑战';
};

const isEditableTarget = (event: KeyboardEvent) => {
  const { target } = event;
  if (!(target instanceof HTMLElement)) return false;
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable) return true;
  return target.tagName === 'BUTTON' && (event.key === 'Enter' || event.key === ' ');
};

const getKeyboardCode = (event: KeyboardEvent) => {
  return PLAYABLE_KEY_CODES.has(event.code) ? event.code : '';
};

const isPlayableKeyboardEvent = (event: KeyboardEvent) => {
  if (event.repeat || !getKeyboardCode(event)) return false;
  return !isEditableTarget(event);
};

const SongButton = ({ song, selected, onSelect, onRemove }: {
  song: Song;
  selected: boolean;
  onSelect: (song: Song) => void;
  onRemove?: (songId: string) => void;
}) => {
  const duration = formatDuration(getSongDuration(song));

  return (
    <div
      className={cn(
        'group relative rounded-lg border transition',
        selected
          ? 'border-teal-300/70 bg-teal-300/10 shadow-[0_0_24px_rgba(45,212,191,0.12)]'
          : 'border-white/10 bg-white/[0.035] hover:border-white/25 hover:bg-white/[0.06]',
      )}
    >
      <button
        type="button"
        onClick={() => onSelect(song)}
        className="w-full rounded-lg p-3 text-left focus:outline-none focus:ring-2 focus:ring-teal-300/60"
      >
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold text-slate-100">{song.name}</div>
          <div className="mt-1 truncate text-xs text-slate-400">{song.artist}</div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
          <span className="rounded border border-white/10 px-2 py-0.5">{formatDifficulty(song.difficulty)}</span>
          <span className="rounded border border-white/10 px-2 py-0.5">{song.events.length} 步</span>
          <span className="rounded border border-white/10 px-2 py-0.5">{duration}</span>
        </div>
      </button>
      {onRemove && (
        <button
          type="button"
          title="删除导入曲目"
          onClick={() => onRemove(song.id)}
          className="absolute right-2 top-2 rounded-md p-1 text-slate-500 opacity-0 transition hover:bg-rose-400/10 hover:text-rose-300 focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-rose-300/50 group-hover:opacity-100"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      )}
    </div>
  );
};

const ImportReport = ({ report }: { report: ImportValidation | null }) => {
  if (!report) return null;

  return (
    <div className={cn('rounded-lg border p-3', report.ok ? 'border-teal-300/30 bg-teal-300/[0.08]' : 'border-rose-300/30 bg-rose-300/[0.08]')}>
      <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
        {report.ok ? <CheckCircle2 className="h-4 w-4 text-teal-300" /> : <AlertTriangle className="h-4 w-4 text-rose-300" />}
        MIDI 兼容性
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-slate-300">
        <span className="rounded-md bg-black/20 px-2 py-1">轨道 {report.stats.trackCount}</span>
        <span className="rounded-md bg-black/20 px-2 py-1">音符 {report.stats.noteCount}</span>
        <span className="rounded-md bg-black/20 px-2 py-1">事件 {report.stats.eventCount}</span>
        <span className="rounded-md bg-black/20 px-2 py-1">和弦 {report.stats.chordCount}</span>
      </div>
      {[...report.errors, ...report.warnings].length > 0 && (
        <div className="mt-3 space-y-1 text-xs leading-relaxed text-slate-300">
          {report.errors.map((message) => <div key={`error-${message}`} className="text-rose-200">{message}</div>)}
          {report.warnings.map((message) => <div key={`warning-${message}`} className="text-amber-200">{message}</div>)}
        </div>
      )}
    </div>
  );
};

function App() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const backgroundAutoStartRef = useRef(false);
  const activeNotesRef = useRef<Record<string, string[]>>({});
  const currentSongRef = useRef<Song | null>(null);
  const currentEventIndexRef = useRef(0);
  const keyBindingsRef = useRef(DEFAULT_KEY_BINDINGS);
  const [backgroundEnabled, setBackgroundEnabled] = useState(Boolean(window.keyMuse));
  const [backgroundAvailable, setBackgroundAvailable] = useState(Boolean(window.keyMuse));
  const [backgroundError, setBackgroundError] = useState('');

  const {
    mode,
    currentSong,
    currentEventIndex,
    pressedKeys,
    volume,
    synthType,
    importedSongs,
    keyBindings,
    lastPlayedNotes,
    importReport,
    setMode,
    setCurrentSong,
    setCurrentEventIndex,
    restartSong,
    pressKey,
    releaseKey,
    clearPressedKeys,
    setVolume,
    setSynthType,
    setLastPlayedNotes,
    addImportedSong,
    removeImportedSong,
    setKeyBinding,
    resetKeyBindings,
    setImportReport,
  } = useGameStore();

  const allSongs = useMemo(() => [...PRESET_SONGS, ...importedSongs], [importedSongs]);
  const selectedSong = currentSong ?? PRESET_SONGS[0];
  const activeEvent = selectedSong.events[currentEventIndex] ?? null;

  useEffect(() => {
    currentSongRef.current = selectedSong;
  }, [selectedSong]);

  useEffect(() => {
    currentEventIndexRef.current = currentEventIndex;
  }, [currentEventIndex]);

  useEffect(() => {
    keyBindingsRef.current = keyBindings;
  }, [keyBindings]);

  useEffect(() => {
    audioController.setVolume(volume);
  }, [volume]);

  useEffect(() => {
    audioController.setSynthType(synthType);
  }, [synthType]);

  useEffect(() => {
    if (!currentSong) setCurrentSong(PRESET_SONGS[0]);
  }, [currentSong, setCurrentSong]);

  const stopToken = useCallback((token: string, visualKey?: string) => {
    const notes = activeNotesRef.current[token];
    if (notes) {
      audioController.stopNotes(notes);
      delete activeNotesRef.current[token];
    }
    if (visualKey) releaseKey(visualKey);
  }, [releaseKey]);

  const playGuidedStep = useCallback((token: string, visualKey?: string) => {
    const song = currentSongRef.current;
    if (!song?.events.length || activeNotesRef.current[token]) return;

    const index = currentEventIndexRef.current % song.events.length;
    const event = song.events[index];
    const nextIndex = (index + 1) % song.events.length;

    activeNotesRef.current[token] = event.notes;
    audioController.playNotes(event.notes, event.velocity);
    setLastPlayedNotes(event.notes);
    currentEventIndexRef.current = nextIndex;
    setCurrentEventIndex(nextIndex);
    if (visualKey) pressKey(visualKey);
  }, [pressKey, setCurrentEventIndex, setLastPlayedNotes]);

  const playProfessionalKey = useCallback((token: string, key: string) => {
    if (activeNotesRef.current[token]) return;
    const note = keyBindingsRef.current[key];
    if (!note) return;

    activeNotesRef.current[token] = [note];
    audioController.playNotes([note], 0.9);
    setLastPlayedNotes([note]);
    pressKey(key);
  }, [pressKey, setLastPlayedNotes]);

  const handlePhysicalKeyDown = useCallback((code: string) => {
    if (!PLAYABLE_KEY_CODES.has(code)) return;

    const visualKeyIsMapped = Boolean(keyBindingsRef.current[code]);

    if (mode === 'guided') {
      playGuidedStep(code, visualKeyIsMapped ? code : undefined);
    } else if (visualKeyIsMapped) {
      playProfessionalKey(code, code);
    }
  }, [mode, playGuidedStep, playProfessionalKey]);

  const handlePhysicalKeyUp = useCallback((code: string) => {
    if (!PLAYABLE_KEY_CODES.has(code)) return;
    stopToken(code, code);
  }, [stopToken]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isPlayableKeyboardEvent(event)) return;
      event.preventDefault();

      handlePhysicalKeyDown(getKeyboardCode(event));
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      const code = getKeyboardCode(event);
      if (code) handlePhysicalKeyUp(code);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [handlePhysicalKeyDown, handlePhysicalKeyUp]);

  useEffect(() => {
    if (!window.keyMuse) {
      setBackgroundAvailable(false);
      return undefined;
    }

    const applyStatus = (status: KeyMuseBackgroundStatus) => {
      setBackgroundEnabled(status.enabled);
      setBackgroundAvailable(status.available);
      setBackgroundError(status.error ?? '');
    };

    const syncBackgroundStatus = async () => {
      const status = await window.keyMuse.getBackgroundListening();
      if (!backgroundAutoStartRef.current) {
        backgroundAutoStartRef.current = true;
        if (!status.enabled) {
          applyStatus(await window.keyMuse.setBackgroundListening(true));
          return;
        }
      }
      applyStatus(status);
    };

    syncBackgroundStatus().catch((error) => {
      setBackgroundAvailable(false);
      setBackgroundError(error instanceof Error ? error.message : '无法读取后台监听状态。');
    });

    const removeStatusListener = window.keyMuse.onBackgroundStatus(applyStatus);
    const removeKeyListener = window.keyMuse.onGlobalKeyEvent((event) => {
      if (event.state === 'DOWN') {
        handlePhysicalKeyDown(event.code);
      } else {
        handlePhysicalKeyUp(event.code);
      }
    });

    return () => {
      removeStatusListener();
      removeKeyListener();
    };
  }, [handlePhysicalKeyDown, handlePhysicalKeyUp]);

  const handleVirtualPress = (key: string) => {
    const token = `virtual-${key}`;
    if (mode === 'guided') {
      playGuidedStep(token, key);
    } else {
      playProfessionalKey(token, key);
    }
  };

  const handleVirtualRelease = (key: string) => {
    stopToken(`virtual-${key}`, key);
  };

  const handleSelectSong = (song: Song) => {
    audioController.stopAll();
    activeNotesRef.current = {};
    clearPressedKeys();
    setCurrentSong(song);
    setMode('guided');
  };

  const handleRestart = () => {
    audioController.stopAll();
    activeNotesRef.current = {};
    restartSong();
  };

  const handleImport = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const { song, validation } = await parseMidiFile(file);
    setImportReport(validation);

    if (validation.ok && song) {
      addImportedSong(song);
      handleSelectSong(song);
    }

    event.target.value = '';
  };

  const handleToggleBackground = async () => {
    if (!window.keyMuse) {
      setBackgroundAvailable(false);
      setBackgroundError('后台演奏需要在桌面版中使用。');
      return;
    }

    const nextEnabled = !backgroundEnabled;
    setBackgroundError('');

    try {
      const status = await window.keyMuse.setBackgroundListening(nextEnabled);
      setBackgroundEnabled(status.enabled);
      setBackgroundAvailable(status.available);
      setBackgroundError(status.error ?? '');
    } catch (error) {
      setBackgroundEnabled(false);
      setBackgroundAvailable(false);
      setBackgroundError(error instanceof Error ? error.message : '无法切换后台演奏。');
    }
  };

  const currentDuration = formatDuration(getSongDuration(selectedSong));
  const progressText = `${Math.min(currentEventIndex + 1, selectedSong.events.length)} / ${selectedSong.events.length}`;

  return (
    <div className="app-shell h-screen overflow-hidden bg-[#0b0d11] text-slate-100">
      <div className="mx-auto flex h-full max-w-[1500px] flex-col px-4 py-4 lg:px-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-teal-300/30 bg-teal-300/10 text-teal-200 shadow-[0_0_28px_rgba(45,212,191,0.16)]">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-normal text-white">KeyMuse Studio</h1>
              <div className="text-xs text-slate-400">键盘演奏工作台</div>
            </div>
          </div>
          <ModeSelector />
          <div className="flex items-center gap-2">
            <button
              type="button"
              title="重新开始当前曲目"
              onClick={handleRestart}
              className="flex h-9 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 text-sm text-slate-200 transition hover:border-white/25 hover:bg-white/[0.07]"
            >
              <RotateCcw className="h-4 w-4" />
              重置
            </button>
            <button
              type="button"
              title="后台演奏"
              disabled={!backgroundAvailable}
              onClick={handleToggleBackground}
              className={cn(
                'flex h-9 items-center gap-2 rounded-lg border px-3 text-sm transition disabled:cursor-not-allowed disabled:opacity-45',
                backgroundEnabled
                  ? 'border-amber-200/50 bg-amber-200 text-slate-950 shadow-[0_0_18px_rgba(252,211,77,0.2)]'
                  : 'border-white/10 bg-white/[0.04] text-slate-200 hover:border-white/25 hover:bg-white/[0.07]',
              )}
            >
              <Keyboard className="h-4 w-4" />
              {backgroundEnabled ? '后台开启' : '后台演奏'}
            </button>
            <input ref={fileInputRef} type="file" accept=".mid,.midi,audio/midi" className="hidden" onChange={handleImport} />
            <button
              type="button"
              title="导入 MIDI 文件"
              onClick={() => fileInputRef.current?.click()}
              className="flex h-9 items-center gap-2 rounded-lg bg-teal-300 px-3 text-sm font-semibold text-slate-950 transition hover:bg-teal-200"
            >
              <Upload className="h-4 w-4" />
              导入 MIDI
            </button>
          </div>
        </header>

        <main className="workbench-grid grid flex-1 gap-4 overflow-hidden py-4">
          <aside className="min-h-0 rounded-lg border border-white/10 bg-slate-950/72 p-4">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
                <Library className="h-4 w-4 text-teal-200" />
                曲库
              </div>
              <span className="rounded border border-white/10 px-2 py-0.5 text-xs text-slate-400">{allSongs.length}</span>
            </div>

            <div className="song-scroll max-h-[34vh] space-y-2 overflow-y-auto pr-1 xl:max-h-[calc(100vh-154px)]">
              <div className="mb-2 text-[11px] font-semibold uppercase tracking-normal text-slate-500">Preset</div>
              {PRESET_SONGS.map((song) => (
                <SongButton key={song.id} song={song} selected={selectedSong.id === song.id} onSelect={handleSelectSong} />
              ))}

              <div className="mb-2 mt-5 text-[11px] font-semibold uppercase tracking-normal text-slate-500">Imported</div>
              {importedSongs.length === 0 ? (
                <div className="rounded-lg border border-dashed border-white/10 px-3 py-4 text-sm text-slate-500">暂无导入曲目</div>
              ) : importedSongs.map((song) => (
                <SongButton
                  key={song.id}
                  song={song}
                  selected={selectedSong.id === song.id}
                  onSelect={handleSelectSong}
                  onRemove={removeImportedSong}
                />
              ))}
            </div>
          </aside>

          <section className="min-w-0 space-y-4 rounded-lg border border-white/10 bg-slate-950/56 p-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <span className="rounded border border-white/10 px-2 py-0.5">{selectedSong.source === 'preset' ? '内置' : '导入'}</span>
                  <span className="rounded border border-white/10 px-2 py-0.5">{formatDifficulty(selectedSong.difficulty)}</span>
                  <span className="rounded border border-white/10 px-2 py-0.5">{selectedSong.bpm} BPM</span>
                </div>
                <h2 className="truncate text-2xl font-semibold text-white">{selectedSong.name}</h2>
                <p className="mt-1 line-clamp-2 text-sm text-slate-400">{selectedSong.description}</p>
              </div>
              <div className="grid min-w-36 grid-cols-2 gap-2 text-right text-xs text-slate-400">
                <div className="rounded-lg border border-white/10 bg-white/[0.035] px-3 py-2">
                  <div className="text-slate-500">进度</div>
                  <div className="mt-1 text-sm font-semibold text-slate-100">{progressText}</div>
                </div>
                <div className="rounded-lg border border-white/10 bg-white/[0.035] px-3 py-2">
                  <div className="text-slate-500">时长</div>
                  <div className="mt-1 text-sm font-semibold text-slate-100">{currentDuration}</div>
                </div>
              </div>
            </div>

            <NoteDisplay
              notes={lastPlayedNotes.length > 0 ? lastPlayedNotes : activeEvent?.notes ?? []}
              currentIndex={currentEventIndex}
              total={selectedSong.events.length}
            />

            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>主键盘区</span>
              <span>{KEY_DEFINITIONS.length} 键</span>
            </div>

            <PianoKeyboard
              keyBindings={keyBindings}
              pressedKeys={pressedKeys}
              onPress={handleVirtualPress}
              onRelease={handleVirtualRelease}
            />
          </section>

          <aside className="min-h-0 space-y-4 overflow-y-auto rounded-lg border border-white/10 bg-slate-950/72 p-4">
            <section className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
                  <Keyboard className="h-4 w-4 text-teal-200" />
                  后台演奏
                </div>
                <span className={cn(
                  'rounded border px-2 py-0.5 text-xs',
                  backgroundEnabled
                    ? 'border-amber-200/40 text-amber-100'
                    : 'border-white/10 text-slate-500',
                )}
                >
                  {backgroundEnabled ? '运行中' : '关闭'}
                </span>
              </div>
              <button
                type="button"
                disabled={!backgroundAvailable}
                onClick={handleToggleBackground}
                className={cn(
                  'flex h-10 w-full items-center justify-center rounded-lg border text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-45',
                  backgroundEnabled
                    ? 'border-amber-200/40 bg-amber-200 text-slate-950'
                    : 'border-white/10 bg-white/[0.04] text-slate-200 hover:border-white/25 hover:bg-white/[0.07]',
                )}
              >
                {backgroundEnabled ? '停止后台监听' : '开启后台监听'}
              </button>
              {backgroundError && <div className="rounded-lg border border-rose-300/20 bg-rose-300/[0.08] px-3 py-2 text-xs text-rose-100">{backgroundError}</div>}
            </section>

            <section className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
                <Settings2 className="h-4 w-4 text-amber-200" />
                声音
              </div>
              <label className="block space-y-2 text-sm text-slate-300">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2"><Volume2 className="h-4 w-4" />音量</span>
                  <span className="text-xs text-slate-500">{volume} dB</span>
                </div>
                <input
                  type="range"
                  min="-36"
                  max="0"
                  step="1"
                  value={volume}
                  onChange={(event) => setVolume(Number(event.target.value))}
                  className="w-full accent-teal-300"
                />
              </label>
              <label className="block space-y-2 text-sm text-slate-300">
                <span>音色</span>
                <select
                  value={synthType}
                  onChange={(event) => setSynthType(event.target.value as typeof synthType)}
                  className="h-10 w-full rounded-lg border border-white/10 bg-slate-900 px-3 text-sm text-slate-100 outline-none focus:border-teal-300"
                >
                  <option value="piano">Piano Glass</option>
                  <option value="triangle">Triangle</option>
                  <option value="sine">Sine</option>
                  <option value="square">Square</option>
                  <option value="sawtooth">Sawtooth</option>
                </select>
              </label>
            </section>

            <section className="space-y-3 border-t border-white/10 pt-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
                  <Play className="h-4 w-4 text-teal-200" />
                  专业映射
                </div>
                <button
                  type="button"
                  title="恢复默认键位"
                  onClick={resetKeyBindings}
                  className="rounded-md border border-white/10 px-2 py-1 text-xs text-slate-300 transition hover:border-white/25 hover:bg-white/[0.06]"
                >
                  默认
                </button>
              </div>

              <div className="max-h-72 space-y-3 overflow-y-auto pr-1">
                {KEY_ROWS.map((row) => (
                  <div key={row.id} className="space-y-2">
                    <div className="text-[10px] font-semibold uppercase tracking-normal text-slate-500">{row.id}</div>
                    <div className="grid grid-cols-2 gap-2">
                      {row.keys.map((definition) => (
                        <label key={definition.key} className="min-w-0 rounded-md border border-white/10 bg-white/[0.035] p-2">
                          <span className="block truncate text-[10px] font-semibold uppercase text-slate-500">{definition.label}</span>
                          <select
                            value={keyBindings[definition.key] ?? DEFAULT_KEY_BINDINGS[definition.key]}
                            onChange={(event) => setKeyBinding(definition.key, event.target.value)}
                            className="mt-1 h-7 w-full rounded border border-white/10 bg-slate-900 px-1 text-[11px] text-slate-100 outline-none focus:border-amber-200"
                          >
                            {NOTE_OPTIONS.map((note) => <option key={note} value={note}>{note}</option>)}
                          </select>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="space-y-3 border-t border-white/10 pt-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
                <Music className="h-4 w-4 text-sky-200" />
                导入状态
              </div>
              <ImportReport report={importReport} />
              {!importReport && <div className="rounded-lg border border-white/10 bg-white/[0.035] px-3 py-4 text-sm text-slate-500">等待 MIDI 文件</div>}
            </section>
          </aside>
        </main>
      </div>
    </div>
  );
}

export default App;