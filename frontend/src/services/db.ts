import Dexie, { type Table } from 'dexie';
import type { Track, Playlist, UserPreferences } from '@/types';

/**
 * IndexedDB 数据库服务
 * 使用 Dexie.js 管理本地存储
 */

// 数据库表类型
export interface LocalTrack extends Omit<Track, 'file' | 'objectUrl'> {
  // 存储文件的 ArrayBuffer 用于重新创建 ObjectURL
  fileData?: ArrayBuffer;
  fileName?: string;
  fileType?: string;
}

export interface LocalPlaylist extends Playlist {
  trackIds: string[]; // 只存储 ID 引用
}

// 数据库类
class MelodyFlowDB extends Dexie {
  tracks!: Table<LocalTrack, string>;
  playlists!: Table<LocalPlaylist, string>;
  preferences!: Table<UserPreferences, string>;

  constructor() {
    super('MelodyFlowDB');
    
    this.version(1).stores({
      tracks: 'id, source, metadata.title, metadata.artist, metadata.album, createdAt',
      playlists: 'id, name, createdAt, updatedAt',
      preferences: 'id',
    });
  }
}

// 数据库实例
export const db = new MelodyFlowDB();

/**
 * 曲目存储服务
 */
export const trackService = {
  // 添加曲目
  async add(track: Track): Promise<string> {
    const localTrack: LocalTrack = {
      id: track.id,
      source: track.source,
      metadata: track.metadata,
      networkId: track.networkId,
      streamUrl: track.streamUrl,
    };

    // 如果是本地文件，存储文件数据
    if (track.source === 'local' && track.file) {
      localTrack.fileData = await track.file.arrayBuffer();
      localTrack.fileName = track.file.name;
      localTrack.fileType = track.file.type;
    }

    await db.tracks.put(localTrack);
    return track.id;
  },

  // 批量添加
  async addBatch(tracks: Track[]): Promise<void> {
    const localTracks: LocalTrack[] = await Promise.all(
      tracks.map(async (track) => {
        const localTrack: LocalTrack = {
          id: track.id,
          source: track.source,
          metadata: track.metadata,
          networkId: track.networkId,
          streamUrl: track.streamUrl,
        };

        if (track.source === 'local' && track.file) {
          localTrack.fileData = await track.file.arrayBuffer();
          localTrack.fileName = track.file.name;
          localTrack.fileType = track.file.type;
        }

        return localTrack;
      })
    );

    await db.tracks.bulkPut(localTracks);
  },

  // 获取曲目
  async get(id: string): Promise<Track | undefined> {
    const localTrack = await db.tracks.get(id);
    if (!localTrack) return undefined;

    return convertToTrack(localTrack);
  },

  // 获取所有本地曲目
  async getAllLocal(): Promise<Track[]> {
    const localTracks = await db.tracks
      .where('source')
      .equals('local')
      .toArray();
    
    return localTracks.map(convertToTrack);
  },

  // 获取所有曲目
  async getAll(): Promise<Track[]> {
    const localTracks = await db.tracks.toArray();
    return localTracks.map(convertToTrack);
  },

  // 删除曲目
  async delete(id: string): Promise<void> {
    await db.tracks.delete(id);
  },

  // 批量删除
  async deleteBatch(ids: string[]): Promise<void> {
    await db.tracks.bulkDelete(ids);
  },

  // 清空所有
  async clear(): Promise<void> {
    await db.tracks.clear();
  },

  // 搜索曲目
  async search(query: string): Promise<Track[]> {
    const lowerQuery = query.toLowerCase();
    const allTracks = await db.tracks.toArray();
    
    const filtered = allTracks.filter(track => 
      track.metadata.title.toLowerCase().includes(lowerQuery) ||
      track.metadata.artist.toLowerCase().includes(lowerQuery) ||
      track.metadata.album.toLowerCase().includes(lowerQuery)
    );

    return filtered.map(convertToTrack);
  },
};

/**
 * 播放列表存储服务
 */
export const playlistService = {
  // 创建播放列表
  async create(playlist: Omit<LocalPlaylist, 'trackIds'> & { tracks: Track[] }): Promise<string> {
    const localPlaylist: LocalPlaylist = {
      ...playlist,
      trackIds: playlist.tracks.map(t => t.id),
    };
    delete (localPlaylist as any).tracks;
    
    await db.playlists.put(localPlaylist);
    return playlist.id;
  },

  // 获取播放列表
  async get(id: string): Promise<Playlist | undefined> {
    const localPlaylist = await db.playlists.get(id);
    if (!localPlaylist) return undefined;

    const tracks = await Promise.all(
      localPlaylist.trackIds.map(async (trackId) => {
        const track = await trackService.get(trackId);
        return track;
      })
    );

    return {
      ...localPlaylist,
      tracks: tracks.filter((t): t is Track => t !== undefined),
    };
  },

  // 获取所有播放列表
  async getAll(): Promise<Playlist[]> {
    const localPlaylists = await db.playlists.toArray();
    
    return Promise.all(
      localPlaylists.map(async (lp) => {
        const tracks = await Promise.all(
          lp.trackIds.map(async (trackId) => {
            const track = await trackService.get(trackId);
            return track;
          })
        );

        return {
          ...lp,
          tracks: tracks.filter((t): t is Track => t !== undefined),
        };
      })
    );
  },

  // 更新播放列表
  async update(id: string, updates: Partial<Omit<LocalPlaylist, 'id'>>): Promise<void> {
    await db.playlists.update(id, {
      ...updates,
      updatedAt: Date.now(),
    });
  },

  // 添加曲目到播放列表
  async addTrack(playlistId: string, trackId: string): Promise<void> {
    const playlist = await db.playlists.get(playlistId);
    if (!playlist) return;

    if (!playlist.trackIds.includes(trackId)) {
      playlist.trackIds.push(trackId);
      await db.playlists.update(playlistId, {
        trackIds: playlist.trackIds,
        updatedAt: Date.now(),
      });
    }
  },

  // 从播放列表移除曲目
  async removeTrack(playlistId: string, trackId: string): Promise<void> {
    const playlist = await db.playlists.get(playlistId);
    if (!playlist) return;

    playlist.trackIds = playlist.trackIds.filter(id => id !== trackId);
    await db.playlists.update(playlistId, {
      trackIds: playlist.trackIds,
      updatedAt: Date.now(),
    });
  },

  // 删除播放列表
  async delete(id: string): Promise<void> {
    await db.playlists.delete(id);
  },

  // 清空所有
  async clear(): Promise<void> {
    await db.playlists.clear();
  },
};

// 辅助函数：转换存储格式到运行时格式
function convertToTrack(localTrack: LocalTrack): Track {
  const track: Track = {
    id: localTrack.id,
    source: localTrack.source,
    metadata: localTrack.metadata,
    networkId: localTrack.networkId,
    streamUrl: localTrack.streamUrl,
  };

  // 如果有文件数据，重新创建 ObjectURL
  if (localTrack.fileData && localTrack.fileType) {
    const blob = new Blob([localTrack.fileData], { type: localTrack.fileType });
    track.objectUrl = URL.createObjectURL(blob);
    track.file = new File([blob], localTrack.fileName || 'audio', { type: localTrack.fileType });
  }

  return track;
}
