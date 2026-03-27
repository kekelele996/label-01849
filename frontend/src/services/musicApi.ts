import type { Track, SearchResult, SearchResultItem } from '@/types';
import { generateId } from '@/utils/format';

/**
 * 网易云音乐 API 服务
 * 封装搜索、获取歌曲详情和播放地址的接口
 */

// API 基础地址
const API_BASE = '/api';

// 请求封装
async function request<T>(endpoint: string, params?: Record<string, any>): Promise<T> {
  const url = new URL(`${API_BASE}${endpoint}`, window.location.origin);
  
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        url.searchParams.append(key, String(value));
      }
    });
  }

  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`);
  }

  return response.json();
}

/**
 * 搜索歌曲
 */
export async function searchSongs(
  keyword: string, 
  page: number = 1, 
  limit: number = 30
): Promise<SearchResult> {
  try {
    const offset = (page - 1) * limit;
    const data = await request<any>('/search', {
      keywords: keyword,
      type: 1, // 1: 单曲
      limit,
      offset,
    });

    if (data.code !== 200 || !data.result?.songs) {
      return { items: [], total: 0, hasMore: false };
    }

    const songs = data.result.songs;
    const total = data.result.songCount || 0;

    const items: SearchResultItem[] = songs.map((song: any) => ({
      id: String(song.id),
      name: song.name,
      artist: song.artists?.map((a: any) => a.name).join(' / ') || '未知艺术家',
      album: song.album?.name || '未知专辑',
      duration: Math.floor((song.duration || 0) / 1000),
      cover: song.album?.picUrl,
    }));

    return {
      items,
      total,
      hasMore: offset + songs.length < total,
    };
  } catch (error) {
    console.error('Search failed:', error);
    return { items: [], total: 0, hasMore: false };
  }
}

/**
 * 获取歌曲详情
 */
export async function getSongDetail(id: string): Promise<SearchResultItem | null> {
  try {
    const data = await request<any>('/song/detail', { ids: id });
    
    if (data.code !== 200 || !data.songs?.[0]) {
      return null;
    }

    const song = data.songs[0];
    return {
      id: String(song.id),
      name: song.name,
      artist: song.ar?.map((a: any) => a.name).join(' / ') || '未知艺术家',
      album: song.al?.name || '未知专辑',
      duration: Math.floor((song.dt || 0) / 1000),
      cover: song.al?.picUrl,
    };
  } catch (error) {
    console.error('Get song detail failed:', error);
    return null;
  }
}

/**
 * 获取歌曲播放地址
 */
export async function getSongUrl(id: string): Promise<string | null> {
  try {
    const data = await request<any>('/song/url', { id });
    
    if (data.code !== 200 || !data.data?.[0]?.url) {
      return null;
    }

    return data.data[0].url;
  } catch (error) {
    console.error('Get song URL failed:', error);
    return null;
  }
}

/**
 * 将搜索结果转换为 Track 对象
 */
export async function convertToTrack(item: SearchResultItem): Promise<Track | null> {
  // 获取播放地址
  const streamUrl = await getSongUrl(item.id);
  
  if (!streamUrl) {
    console.warn('No stream URL available for song:', item.id);
    return null;
  }

  return {
    id: generateId(),
    source: 'network',
    metadata: {
      title: item.name,
      artist: item.artist,
      album: item.album,
      duration: item.duration,
      cover: item.cover,
    },
    networkId: item.id,
    streamUrl,
  };
}

/**
 * 批量转换搜索结果
 */
export async function convertToTracks(items: SearchResultItem[]): Promise<Track[]> {
  const tracks = await Promise.all(items.map(convertToTrack));
  return tracks.filter((t): t is Track => t !== null);
}

/**
 * 获取热门搜索
 */
export async function getHotSearch(): Promise<string[]> {
  try {
    const data = await request<any>('/search/hot');
    
    if (data.code !== 200 || !data.result?.hots) {
      return [];
    }

    return data.result.hots.map((h: any) => h.first).slice(0, 10);
  } catch (error) {
    console.error('Get hot search failed:', error);
    return [];
  }
}

/**
 * 获取推荐歌曲（新歌速递）
 */
export async function getNewSongs(type: number = 0): Promise<SearchResultItem[]> {
  try {
    // type: 0-全部, 7-华语, 96-欧美, 8-日本, 16-韩国
    const data = await request<any>('/top/song', { type });
    
    if (data.code !== 200 || !data.data) {
      return [];
    }

    return data.data.slice(0, 20).map((song: any) => ({
      id: String(song.id),
      name: song.name,
      artist: song.artists?.map((a: any) => a.name).join(' / ') || '未知艺术家',
      album: song.album?.name || '未知专辑',
      duration: Math.floor((song.duration || 0) / 1000),
      cover: song.album?.picUrl,
    }));
  } catch (error) {
    console.error('Get new songs failed:', error);
    return [];
  }
}
