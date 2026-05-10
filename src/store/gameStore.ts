import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { DEFAULT_KEY_BINDINGS, migrateLegacyKeyBindings } from '../constants/notes';
import { PRESET_SONGS } from '../constants/songs';
import { GameState, ImportValidation, PlayMode, Song, SynthType } from '../types';

interface GameStore extends GameState {
  setMode: (mode: PlayMode) => void;
  setCurrentSong: (song: Song | null) => void;
  setCurrentEventIndex: (index: number) => void;
  advanceEvent: () => void;
  restartSong: () => void;
  pressKey: (key: string) => void;
  releaseKey: (key: string) => void;
  clearPressedKeys: () => void;
  setVolume: (volume: number) => void;
  setSynthType: (type: SynthType) => void;
  setLastPlayedNotes: (notes: string[]) => void;
  addImportedSong: (song: Song) => void;
  removeImportedSong: (songId: string) => void;
  setKeyBinding: (key: string, note: string) => void;
  resetKeyBindings: () => void;
  setImportReport: (report: ImportValidation | null) => void;
}

type PersistedState = Pick<
  GameStore,
  'mode' | 'currentSong' | 'currentEventIndex' | 'volume' | 'synthType' | 'importedSongs' | 'keyBindings' | 'lastPlayedNotes' | 'importReport'
>;

export const useGameStore = create<GameStore>()(
  persist(
    (set) => ({
      mode: 'guided',
      currentSong: PRESET_SONGS[0],
      currentEventIndex: 0,
      pressedKeys: new Set(),
      volume: -8,
      synthType: 'piano',
      importedSongs: [],
      keyBindings: DEFAULT_KEY_BINDINGS,
      lastPlayedNotes: [],
      importReport: null,

      setMode: (mode) => set({ mode, pressedKeys: new Set() }),
      setCurrentSong: (song) => set({ currentSong: song, currentEventIndex: 0, lastPlayedNotes: [] }),
      setCurrentEventIndex: (index) => set({ currentEventIndex: Math.max(0, index) }),
      advanceEvent: () => set((state) => {
        if (!state.currentSong?.events.length) return { currentEventIndex: 0 };
        return { currentEventIndex: (state.currentEventIndex + 1) % state.currentSong.events.length };
      }),
      restartSong: () => set({ currentEventIndex: 0, lastPlayedNotes: [], pressedKeys: new Set() }),
      pressKey: (key) => set((state) => {
        const pressedKeys = new Set(state.pressedKeys);
        pressedKeys.add(key);
        return { pressedKeys };
      }),
      releaseKey: (key) => set((state) => {
        const pressedKeys = new Set(state.pressedKeys);
        pressedKeys.delete(key);
        return { pressedKeys };
      }),
      clearPressedKeys: () => set({ pressedKeys: new Set() }),
      setVolume: (volume) => set({ volume }),
      setSynthType: (synthType) => set({ synthType }),
      setLastPlayedNotes: (lastPlayedNotes) => set({ lastPlayedNotes }),
      addImportedSong: (song) => set((state) => ({ importedSongs: [song, ...state.importedSongs].slice(0, 24) })),
      removeImportedSong: (songId) => set((state) => {
        const importedSongs = state.importedSongs.filter((song) => song.id !== songId);
        const currentSong = state.currentSong?.id === songId ? PRESET_SONGS[0] : state.currentSong;
        return { importedSongs, currentSong, currentEventIndex: 0 };
      }),
      setKeyBinding: (key, note) => set((state) => ({
        keyBindings: { ...state.keyBindings, [key]: note },
      })),
      resetKeyBindings: () => set({ keyBindings: DEFAULT_KEY_BINDINGS }),
      setImportReport: (importReport) => set({ importReport }),
    }),
    {
      name: 'keymuse-studio-state',
      partialize: (state): PersistedState => ({
        mode: state.mode,
        currentSong: state.currentSong,
        currentEventIndex: state.currentEventIndex,
        volume: state.volume,
        synthType: state.synthType,
        importedSongs: state.importedSongs,
        keyBindings: state.keyBindings,
        lastPlayedNotes: state.lastPlayedNotes,
        importReport: state.importReport,
      }),
      merge: (persisted, current) => ({
        ...current,
        ...(persisted as Partial<PersistedState>),
        pressedKeys: new Set(),
        keyBindings: {
          ...DEFAULT_KEY_BINDINGS,
          ...migrateLegacyKeyBindings((persisted as Partial<PersistedState>)?.keyBindings),
        },
      }),
    },
  ),
);