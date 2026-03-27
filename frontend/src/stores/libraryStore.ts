import { create } from 'zustand';
import type { Track, Playlist } from '@/types';
import { trackService, playlistService } from '@/services/db';
import { parseAudioFiles } from '@/services/audioParser';
import { generateId } from '@/utils/format';

/**
 * 音乐库状态管理
 * 管理本地音乐、播放列表和导入状态
 */

interface LibraryState {
  // 本地曲目
  localTracks: Track[];
  
  // 播放列表
  playlists: Playlist[];
  
  // 加载状态
  isLoading: boolean;
  isImporting: boolean;
  importProgress: number;
  
  // 错误信息
  error: string | null;
}

interface LibraryActions {
  // 初始化
  initialize: () => Promise<void>;
  
  // 曲目管理
  importFiles: (files: File[]) => Promise<Track[]>;
  removeTrack: (trackId: string) => Promise<void>;
  removeTracks: (trackIds: string[]) => Promise<void>;
  
  // 播放列表管理
  createPlaylist: (name: string, description?: string) => Promise<Playlist>;
  updatePlaylist: (id: string, updates: Partial<Playlist>) => Promise<void>;
  deletePlaylist: (id: string) => Promise<void>;
  addToPlaylist: (playlistId: string, track: Track) => Promise<void>;
  removeFromPlaylist: (playlistId: string, trackId: string) => Promise<void>;
  
  // 搜索
  searchTracks: (query: string) => Promise<Track[]>;
  
  // 错误处理
  setError: (error: string | null) => void;
  clearError: () => void;
}

type LibraryStore = LibraryState & LibraryActions;

export const useLibraryStore = create<LibraryStore>()((set, get) => ({
  // 初始状态
  localTracks: [],
  playlists: [],
  isLoading: false,
  isImporting: false,
  importProgress: 0,
  error: null,

  // 初始化 - 从 IndexedDB 加载数据
  initialize: async () => {
    set({ isLoading: true, error: null });
    try {
      const [tracks, playlists] = await Promise.all([
        trackService.getAllLocal(),
        playlistService.getAll(),
      ]);
      set({ localTracks: tracks, playlists, isLoading: false });
    } catch (error) {
      console.error('Failed to initialize library:', error);
      set({ error: '加载音乐库失败', isLoading: false });
    }
  },

  // 导入文件
  importFiles: async (files) => {
    set({ isImporting: true, importProgress: 0, error: null });
    
    try {
      // 解析所有音频文件
      const tracks = await parseAudioFiles(files);
      
      if (tracks.length === 0) {
        set({ isImporting: false, error: '没有找到支持的音频文件' });
        return [];
      }

      // 保存到 IndexedDB
      await trackService.addBatch(tracks);
      
      // 更新状态
      set(state => ({
        localTracks: [...state.localTracks, ...tracks],
        isImporting: false,
        importProgress: 100,
      }));

      return tracks;
    } catch (error) {
      console.error('Failed to import files:', error);
      set({ error: '导入文件失败', isImporting: false });
      return [];
    }
  },

  // 删除曲目
  removeTrack: async (trackId) => {
    try {
      await trackService.delete(trackId);
      set(state => ({
        localTracks: state.localTracks.filter(t => t.id !== trackId),
      }));
    } catch (error) {
      console.error('Failed to remove track:', error);
      set({ error: '删除曲目失败' });
    }
  },

  // 批量删除曲目
  removeTracks: async (trackIds) => {
    try {
      await trackService.deleteBatch(trackIds);
      set(state => ({
        localTracks: state.localTracks.filter(t => !trackIds.includes(t.id)),
      }));
    } catch (error) {
      console.error('Failed to remove tracks:', error);
      set({ error: '删除曲目失败' });
    }
  },

  // 创建播放列表
  createPlaylist: async (name, description) => {
    const playlist: Playlist = {
      id: generateId(),
      name,
      description,
      tracks: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    try {
      await playlistService.create({ ...playlist, tracks: [] });
      set(state => ({
        playlists: [...state.playlists, playlist],
      }));
      return playlist;
    } catch (error) {
      console.error('Failed to create playlist:', error);
      set({ error: '创建播放列表失败' });
      throw error;
    }
  },

  // 更新播放列表
  updatePlaylist: async (id, updates) => {
    try {
      await playlistService.update(id, updates as any);
      set(state => ({
        playlists: state.playlists.map(p =>
          p.id === id ? { ...p, ...updates, updatedAt: Date.now() } : p
        ),
      }));
    } catch (error) {
      console.error('Failed to update playlist:', error);
      set({ error: '更新播放列表失败' });
    }
  },

  // 删除播放列表
  deletePlaylist: async (id) => {
    try {
      await playlistService.delete(id);
      set(state => ({
        playlists: state.playlists.filter(p => p.id !== id),
      }));
    } catch (error) {
      console.error('Failed to delete playlist:', error);
      set({ error: '删除播放列表失败' });
    }
  },

  // 添加曲目到播放列表
  addToPlaylist: async (playlistId, track) => {
    try {
      // 确保曲目已保存到数据库
      const existingTrack = await trackService.get(track.id);
      if (!existingTrack) {
        await trackService.add(track);
      }
      
      await playlistService.addTrack(playlistId, track.id);
      
      set(state => ({
        playlists: state.playlists.map(p =>
          p.id === playlistId
            ? {
                ...p,
                tracks: p.tracks.some(t => t.id === track.id)
                  ? p.tracks
                  : [...p.tracks, track],
                updatedAt: Date.now(),
              }
            : p
        ),
      }));
    } catch (error) {
      console.error('Failed to add to playlist:', error);
      set({ error: '添加到播放列表失败' });
    }
  },

  // 从播放列表移除曲目
  removeFromPlaylist: async (playlistId, trackId) => {
    try {
      await playlistService.removeTrack(playlistId, trackId);
      set(state => ({
        playlists: state.playlists.map(p =>
          p.id === playlistId
            ? {
                ...p,
                tracks: p.tracks.filter(t => t.id !== trackId),
                updatedAt: Date.now(),
              }
            : p
        ),
      }));
    } catch (error) {
      console.error('Failed to remove from playlist:', error);
      set({ error: '从播放列表移除失败' });
    }
  },

  // 搜索曲目
  searchTracks: async (query) => {
    if (!query.trim()) {
      return get().localTracks;
    }
    return trackService.search(query);
  },

  // 设置错误
  setError: (error) => set({ error }),
  
  // 清除错误
  clearError: () => set({ error: null }),
}));
