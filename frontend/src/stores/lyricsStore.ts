import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { LyricsData } from '@/types';

interface LyricsState {
  lyricsMap: Record<string, LyricsData>;
  currentLyrics: LyricsData | null;
  isLyricsPanelOpen: boolean;
  currentLyricIndex: number;
}

interface LyricsActions {
  setLyricsForTrack: (trackId: string, lyrics: LyricsData) => void;
  removeLyricsForTrack: (trackId: string) => void;
  setCurrentLyrics: (lyrics: LyricsData | null) => void;
  setIsLyricsPanelOpen: (isOpen: boolean) => void;
  setCurrentLyricIndex: (index: number) => void;
  clearLyrics: () => void;
}

type LyricsStore = LyricsState & LyricsActions;

export const useLyricsStore = create<LyricsStore>()(
  persist(
    (set) => ({
      lyricsMap: {},
      currentLyrics: null,
      isLyricsPanelOpen: false,
      currentLyricIndex: -1,

      setLyricsForTrack: (trackId, lyrics) =>
        set((state) => ({
          lyricsMap: { ...state.lyricsMap, [trackId]: lyrics }
        })),

      removeLyricsForTrack: (trackId) =>
        set((state) => {
          const newLyricsMap = { ...state.lyricsMap };
          delete newLyricsMap[trackId];
          return { lyricsMap: newLyricsMap };
        }),

      setCurrentLyrics: (lyrics) => set({ currentLyrics: lyrics, currentLyricIndex: -1 }),

      setIsLyricsPanelOpen: (isOpen) => set({ isLyricsPanelOpen: isOpen }),

      setCurrentLyricIndex: (index) => set({ currentLyricIndex: index }),

      clearLyrics: () => set({ lyricsMap: {}, currentLyrics: null, currentLyricIndex: -1 })
    }),
    {
      name: 'melodyflow-lyrics',
      partialize: (state) => ({
        lyricsMap: state.lyricsMap,
        isLyricsPanelOpen: state.isLyricsPanelOpen
      })
    }
  )
);