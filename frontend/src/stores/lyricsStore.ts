import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ParsedLyrics } from '@/utils/lrcParser';

interface LyricsState {
  // 曲目 ID 到歌词的映射
  lyricsByTrackId: Record<string, ParsedLyrics>;
  // 是否显示歌词面板
  isLyricsVisible: boolean;
}

interface LyricsActions {
  // 为指定曲目设置歌词
  setLyrics: (trackId: string, lyrics: ParsedLyrics) => void;
  // 获取指定曲目的歌词
  getLyrics: (trackId: string) => ParsedLyrics | null;
  // 移除指定曲目的歌词
  removeLyrics: (trackId: string) => void;
  // 清空所有歌词
  clearLyrics: () => void;
  // 切换歌词面板显示状态
  toggleLyricsVisibility: () => void;
  // 设置歌词面板显示状态
  setLyricsVisibility: (visible: boolean) => void;
  // 检查指定曲目是否有歌词
  hasLyrics: (trackId: string) => boolean;
}

type LyricsStore = LyricsState & LyricsActions;

export const useLyricsStore = create<LyricsStore>()(
  persist(
    (set, get) => ({
      lyricsByTrackId: {},
      isLyricsVisible: false,

      setLyrics: (trackId, lyrics) => {
        set(state => ({
          lyricsByTrackId: {
            ...state.lyricsByTrackId,
            [trackId]: lyrics
          }
        }));
      },

      getLyrics: (trackId) => {
        return get().lyricsByTrackId[trackId] || null;
      },

      removeLyrics: (trackId) => {
        set(state => {
          const newLyricsByTrackId = { ...state.lyricsByTrackId };
          delete newLyricsByTrackId[trackId];
          return { lyricsByTrackId: newLyricsByTrackId };
        });
      },

      clearLyrics: () => {
        set({ lyricsByTrackId: {} });
      },

      toggleLyricsVisibility: () => {
        set(state => ({ isLyricsVisible: !state.isLyricsVisible }));
      },

      setLyricsVisibility: (visible) => {
        set({ isLyricsVisible: visible });
      },

      hasLyrics: (trackId) => {
        return !!get().lyricsByTrackId[trackId];
      }
    }),
    {
      name: 'melodyflow-lyrics',
      partialize: (state) => ({
        lyricsByTrackId: state.lyricsByTrackId,
        isLyricsVisible: state.isLyricsVisible
      })
    }
  )
);
