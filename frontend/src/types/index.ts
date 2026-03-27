/**
 * 音乐播放器类型定义
 */

// 歌曲来源类型
export type TrackSource = 'local' | 'network';

// 播放模式
export type PlayMode = 'sequence' | 'repeat' | 'shuffle';

// 歌曲元数据
export interface TrackMetadata {
  title: string;
  artist: string;
  album: string;
  duration: number; // 秒
  cover?: string; // Base64 或 URL
  year?: number;
  genre?: string;
}

// 歌曲实体
export interface Track {
  id: string;
  source: TrackSource;
  metadata: TrackMetadata;
  // 本地文件相关
  file?: File;
  objectUrl?: string;
  // 网络音乐相关
  networkId?: string;
  streamUrl?: string;
}

// 播放列表
export interface Playlist {
  id: string;
  name: string;
  description?: string;
  cover?: string;
  tracks: Track[];
  createdAt: number;
  updatedAt: number;
}

// 播放器状态
export interface PlayerState {
  currentTrack: Track | null;
  isPlaying: boolean;
  volume: number; // 0-1
  isMuted: boolean;
  currentTime: number; // 秒
  duration: number; // 秒
  playMode: PlayMode;
  queue: Track[];
  queueIndex: number;
}

// 搜索结果项
export interface SearchResultItem {
  id: string;
  name: string;
  artist: string;
  album: string;
  duration: number;
  cover?: string;
}

// 搜索结果
export interface SearchResult {
  items: SearchResultItem[];
  total: number;
  hasMore: boolean;
}

// 主题类型
export type Theme = 'light' | 'dark' | 'system';

// 用户偏好设置
export interface UserPreferences {
  theme: Theme;
  volume: number;
  playMode: PlayMode;
  lastPlayedTrackId?: string;
  lastPlayedTime?: number;
}

// 歌词相关类型
export interface LyricLine {
  time: number; // 毫秒
  text: string;
}

export interface ParsedLyrics {
  lines: LyricLine[];
  offset: number; // 全局时间偏移(毫秒)
  metadata: Record<string, string>;
}

export interface LyricsState {
  lyricsByTrackId: Record<string, ParsedLyrics>;
  isLyricsVisible: boolean;
}
