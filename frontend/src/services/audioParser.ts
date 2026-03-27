import * as musicMetadata from 'music-metadata-browser';
import type { Track, TrackMetadata } from '@/types';
import { generateId } from '@/utils/format';

/**
 * 音频文件解析服务
 * 使用 music-metadata-browser 提取音频元数据
 */

// 支持的音频格式
export const SUPPORTED_FORMATS = [
  'audio/mpeg',      // MP3
  'audio/mp3',
  'audio/wav',       // WAV
  'audio/wave',
  'audio/x-wav',
  'audio/flac',      // FLAC
  'audio/x-flac',
  'audio/ogg',       // OGG
  'audio/aac',       // AAC
  'audio/mp4',       // M4A
  'audio/x-m4a',
];

// 支持的文件扩展名
export const SUPPORTED_EXTENSIONS = ['.mp3', '.wav', '.flac', '.ogg', '.aac', '.m4a'];

/**
 * 检查文件是否为支持的音频格式
 */
export function isAudioFile(file: File): boolean {
  // 检查 MIME 类型
  if (SUPPORTED_FORMATS.includes(file.type)) {
    return true;
  }
  
  // 检查扩展名
  const ext = '.' + file.name.split('.').pop()?.toLowerCase();
  return SUPPORTED_EXTENSIONS.includes(ext);
}

/**
 * 解析音频文件元数据
 */
export async function parseAudioFile(file: File): Promise<Track> {
  try {
    // 使用 music-metadata-browser 解析
    const metadata = await musicMetadata.parseBlob(file);
    
    // 提取封面图片
    let coverUrl: string | undefined;
    if (metadata.common.picture && metadata.common.picture.length > 0) {
      const picture = metadata.common.picture[0];
      // 将 Buffer 转换为 Uint8Array 以兼容 Blob 构造函数
      const uint8Array = new Uint8Array(picture.data);
      const blob = new Blob([uint8Array], { type: picture.format });
      coverUrl = URL.createObjectURL(blob);
    }

    // 构建元数据
    const trackMetadata: TrackMetadata = {
      title: metadata.common.title || extractTitleFromFilename(file.name),
      artist: metadata.common.artist || '未知艺术家',
      album: metadata.common.album || '未知专辑',
      duration: metadata.format.duration || 0,
      cover: coverUrl,
      year: metadata.common.year,
      genre: metadata.common.genre?.[0],
    };

    // 创建 ObjectURL 用于播放
    const objectUrl = URL.createObjectURL(file);

    // 构建 Track 对象
    const track: Track = {
      id: generateId(),
      source: 'local',
      metadata: trackMetadata,
      file,
      objectUrl,
    };

    return track;
  } catch (error) {
    console.error('Failed to parse audio file:', error);
    
    // 降级处理：使用基本信息
    const objectUrl = URL.createObjectURL(file);
    
    // 尝试获取时长
    const duration = await getAudioDuration(objectUrl);
    
    const track: Track = {
      id: generateId(),
      source: 'local',
      metadata: {
        title: extractTitleFromFilename(file.name),
        artist: '未知艺术家',
        album: '未知专辑',
        duration,
      },
      file,
      objectUrl,
    };

    return track;
  }
}

/**
 * 批量解析音频文件
 */
export async function parseAudioFiles(files: File[]): Promise<Track[]> {
  const audioFiles = files.filter(isAudioFile);
  const tracks = await Promise.all(audioFiles.map(parseAudioFile));
  return tracks;
}

/**
 * 从文件名提取标题
 */
function extractTitleFromFilename(filename: string): string {
  // 移除扩展名
  const name = filename.replace(/\.[^/.]+$/, '');
  
  // 尝试清理常见的文件名格式
  // 格式: "艺术家 - 歌曲名" 或 "01. 歌曲名"
  const patterns = [
    /^\d+\.\s*/,           // 移除开头的序号
    /^\d+\s*-\s*/,         // 移除开头的序号和分隔符
    /\s*\[.*?\]\s*/g,      // 移除方括号内容
    /\s*\(.*?\)\s*/g,      // 移除圆括号内容（可选）
  ];

  let title = name;
  patterns.slice(0, 2).forEach(pattern => {
    title = title.replace(pattern, '');
  });

  return title.trim() || name;
}

/**
 * 获取音频时长
 */
function getAudioDuration(url: string): Promise<number> {
  return new Promise((resolve) => {
    const audio = new Audio();
    audio.preload = 'metadata';
    
    audio.onloadedmetadata = () => {
      resolve(audio.duration);
      audio.src = '';
    };
    
    audio.onerror = () => {
      resolve(0);
    };
    
    audio.src = url;
  });
}

/**
 * 格式化文件大小
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}
