import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Track, PlayMode } from '@/types';

/**
 * 播放器状态管理
 * 核心音频播放引擎，管理播放状态、队列和音频控制
 */

interface PlayerState {
  // 播放状态
  currentTrack: Track | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  
  // 音量控制
  volume: number;
  isMuted: boolean;
  
  // 播放模式
  playMode: PlayMode;
  
  // 播放队列
  queue: Track[];
  queueIndex: number;
  
  // 历史记录
  history: Track[];
  
  // 收藏列表
  favorites: Track[];
  
  // Audio 元素引用
  audioRef: HTMLAudioElement | null;
}

interface PlayerActions {
  // 初始化
  setAudioRef: (audio: HTMLAudioElement | null) => void;
  
  // 播放控制
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  stop: () => void;
  
  // 曲目控制
  playTrack: (track: Track, addToQueue?: boolean) => void;
  playNext: () => void;
  playPrevious: () => void;
  
  // 进度控制
  seek: (time: number) => void;
  setCurrentTime: (time: number) => void;
  setDuration: (duration: number) => void;
  
  // 音量控制
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  
  // 播放模式
  setPlayMode: (mode: PlayMode) => void;
  togglePlayMode: () => void;
  
  // 队列管理
  setQueue: (tracks: Track[], startIndex?: number) => void;
  addToQueue: (track: Track) => void;
  removeFromQueue: (index: number) => void;
  clearQueue: () => void;
  shuffleQueue: () => void;
  
  // 历史
  addToHistory: (track: Track) => void;
  clearHistory: () => void;
  
  // 收藏
  toggleFavorite: (track: Track) => void;
  isFavorite: (trackId: string) => boolean;
  clearFavorites: () => void;
}

type PlayerStore = PlayerState & PlayerActions;

// 工具函数：打乱数组
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export const usePlayerStore = create<PlayerStore>()(
  persist(
    (set, get) => ({
      // 初始状态
      currentTrack: null,
      isPlaying: false,
      currentTime: 0,
      duration: 0,
      volume: 0.8,
      isMuted: false,
      playMode: 'sequence',
      queue: [],
      queueIndex: -1,
      history: [],
      favorites: [],
      audioRef: null,

      // 设置 Audio 元素引用
      setAudioRef: (audio) => set({ audioRef: audio }),

      // 播放
      play: () => {
        const { audioRef, currentTrack } = get();
        if (audioRef && currentTrack) {
          audioRef.play().catch(console.error);
          set({ isPlaying: true });
        }
      },

      // 暂停
      pause: () => {
        const { audioRef } = get();
        if (audioRef) {
          audioRef.pause();
          set({ isPlaying: false });
        }
      },

      // 切换播放/暂停
      togglePlay: () => {
        const { isPlaying, play, pause } = get();
        if (isPlaying) {
          pause();
        } else {
          play();
        }
      },

      // 停止
      stop: () => {
        const { audioRef } = get();
        if (audioRef) {
          audioRef.pause();
          audioRef.currentTime = 0;
          set({ isPlaying: false, currentTime: 0 });
        }
      },

      // 播放指定曲目
      playTrack: (track, addToQueue = true) => {
        const { audioRef, queue, addToHistory, currentTrack } = get();
        
        // 添加当前曲目到历史
        if (currentTrack) {
          addToHistory(currentTrack);
        }
        
        // 获取播放地址
        const src = track.source === 'local' ? track.objectUrl : track.streamUrl;
        
        if (audioRef && src) {
          audioRef.src = src;
          audioRef.load();
          audioRef.play().catch(console.error);
          
          // 更新队列索引
          let newQueueIndex = queue.findIndex(t => t.id === track.id);
          if (newQueueIndex === -1 && addToQueue) {
            // 如果不在队列中，添加到队列
            set({ 
              queue: [...queue, track],
              queueIndex: queue.length
            });
            newQueueIndex = queue.length;
          }
          
          set({ 
            currentTrack: track, 
            isPlaying: true,
            currentTime: 0,
            queueIndex: newQueueIndex
          });
        }
      },

      // 播放下一曲
      playNext: () => {
        const { queue, queueIndex, playMode, playTrack } = get();
        if (queue.length === 0) return;

        let nextIndex: number;
        
        switch (playMode) {
          case 'shuffle':
            // 随机播放
            nextIndex = Math.floor(Math.random() * queue.length);
            break;
          case 'repeat':
            // 单曲循环时，下一曲仍然播放当前曲目的下一首
            nextIndex = (queueIndex + 1) % queue.length;
            break;
          case 'sequence':
          default:
            // 顺序播放
            nextIndex = queueIndex + 1;
            if (nextIndex >= queue.length) {
              // 列表结束
              nextIndex = 0;
            }
        }
        
        set({ queueIndex: nextIndex });
        playTrack(queue[nextIndex], false);
      },

      // 播放上一曲
      playPrevious: () => {
        const { queue, queueIndex, currentTime, audioRef, playTrack } = get();
        if (queue.length === 0) return;

        // 如果当前播放超过3秒，重新播放当前曲目
        if (currentTime > 3 && audioRef) {
          audioRef.currentTime = 0;
          return;
        }

        let prevIndex = queueIndex - 1;
        if (prevIndex < 0) {
          prevIndex = queue.length - 1;
        }
        
        set({ queueIndex: prevIndex });
        playTrack(queue[prevIndex], false);
      },

      // 跳转到指定时间
      seek: (time) => {
        const { audioRef } = get();
        if (audioRef) {
          audioRef.currentTime = time;
          set({ currentTime: time });
        }
      },

      // 设置当前时间（由 audio 事件触发）
      setCurrentTime: (time) => set({ currentTime: time }),

      // 设置总时长
      setDuration: (duration) => set({ duration }),

      // 设置音量
      setVolume: (volume) => {
        const { audioRef } = get();
        const clampedVolume = Math.max(0, Math.min(1, volume));
        if (audioRef) {
          audioRef.volume = clampedVolume;
        }
        set({ volume: clampedVolume, isMuted: clampedVolume === 0 });
      },

      // 切换静音
      toggleMute: () => {
        const { audioRef, isMuted, volume } = get();
        if (audioRef) {
          audioRef.muted = !isMuted;
        }
        set({ isMuted: !isMuted });
        // 如果取消静音且音量为0，恢复到默认音量
        if (isMuted && volume === 0) {
          get().setVolume(0.5);
        }
      },

      // 设置播放模式
      setPlayMode: (mode) => set({ playMode: mode }),

      // 切换播放模式
      togglePlayMode: () => {
        const modes: PlayMode[] = ['sequence', 'repeat', 'shuffle'];
        const { playMode } = get();
        const currentIndex = modes.indexOf(playMode);
        const nextIndex = (currentIndex + 1) % modes.length;
        set({ playMode: modes[nextIndex] });
      },

      // 设置播放队列
      setQueue: (tracks, startIndex = 0) => {
        set({ 
          queue: tracks, 
          queueIndex: startIndex 
        });
        if (tracks.length > 0) {
          get().playTrack(tracks[startIndex], false);
        }
      },

      // 添加到队列
      addToQueue: (track) => {
        const { queue } = get();
        if (!queue.find(t => t.id === track.id)) {
          set({ queue: [...queue, track] });
        }
      },

      // 从队列移除
      removeFromQueue: (index) => {
        const { queue, queueIndex } = get();
        const newQueue = queue.filter((_, i) => i !== index);
        let newIndex = queueIndex;
        
        if (index < queueIndex) {
          newIndex--;
        } else if (index === queueIndex) {
          // 移除当前播放的曲目
          if (newQueue.length > 0) {
            newIndex = Math.min(index, newQueue.length - 1);
            get().playTrack(newQueue[newIndex], false);
          } else {
            get().stop();
            set({ currentTrack: null });
            newIndex = -1;
          }
        }
        
        set({ queue: newQueue, queueIndex: newIndex });
      },

      // 清空队列
      clearQueue: () => {
        get().stop();
        set({ queue: [], queueIndex: -1, currentTrack: null });
      },

      // 打乱队列
      shuffleQueue: () => {
        const { queue, currentTrack } = get();
        if (queue.length <= 1) return;
        
        const shuffled = shuffleArray(queue);
        const newIndex = currentTrack 
          ? shuffled.findIndex(t => t.id === currentTrack.id)
          : 0;
        
        set({ queue: shuffled, queueIndex: newIndex });
      },

      // 添加到历史
      addToHistory: (track) => {
        const { history } = get();
        // 避免重复添加
        const filtered = history.filter(t => t.id !== track.id);
        // 保留最近50条
        const newHistory = [track, ...filtered].slice(0, 50);
        set({ history: newHistory });
      },

      // 清空历史
      clearHistory: () => set({ history: [] }),

      // 切换收藏状态
      toggleFavorite: (track) => {
        const { favorites } = get();
        const isFav = favorites.some(t => t.id === track.id);
        if (isFav) {
          set({ favorites: favorites.filter(t => t.id !== track.id) });
        } else {
          set({ favorites: [track, ...favorites] });
        }
      },

      // 检查是否收藏
      isFavorite: (trackId) => {
        const { favorites } = get();
        return favorites.some(t => t.id === trackId);
      },

      // 清空收藏
      clearFavorites: () => set({ favorites: [] }),
    }),
    {
      name: 'melodyflow-player',
      partialize: (state) => ({
        // 只持久化必要的状态
        volume: state.volume,
        playMode: state.playMode,
        history: state.history,
        favorites: state.favorites,
      }),
    }
  )
);
