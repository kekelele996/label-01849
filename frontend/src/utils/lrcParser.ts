/**
 * LRC 格式歌词解析器
 * 支持毫秒级时间戳 [mm:ss.xxx] 格式
 */
export interface LyricLine {
  time: number; // 毫秒
  text: string;
}

export interface ParsedLyrics {
  lines: LyricLine[];
  offset: number; // 全局时间偏移(毫秒)
  metadata: Record<string, string>;
}

/**
 * 解析 LRC 格式歌词字符串
 */
export function parseLRC(lrcContent: string): ParsedLyrics {
  const lines: LyricLine[] = [];
  const metadata: Record<string, string> = {};
  let offset = 0;

  // 分割成单行
  const lrcLines = lrcContent.split('\n');

  for (const line of lrcLines) {
    const trimmedLine = line.trim();
    if (!trimmedLine) continue;

    // 解析元数据标签 [ar:作者] [ti:标题] 等
    const metadataMatch = trimmedLine.match(/\[(\w+):([^\]]+)\]/);
    if (metadataMatch) {
      const [, key, value] = metadataMatch;
      metadata[key.toLowerCase()] = value.trim();
      if (key.toLowerCase() === 'offset') {
        offset = parseInt(value, 10) || 0;
      }
      continue;
    }

    // 解析时间戳标签 [mm:ss.xxx] 或 [mm:ss]
    // 支持一行多个时间戳的情况
    const timeTagMatches = trimmedLine.matchAll(/\[(\d{2}):(\d{2})\.(\d{2,3})\]/g);
    const timeTags = Array.from(timeTagMatches);

    if (timeTags.length > 0) {
      // 提取歌词文本(去除所有时间标签)
      const text = trimmedLine.replace(/\[\d{2}:\d{2}\.\d{2,3}\]/g, '').trim();

      for (const tag of timeTags) {
        const minutes = parseInt(tag[1], 10);
        const seconds = parseInt(tag[2], 10);
        const milliseconds = parseInt(tag[3].padEnd(3, '0'), 10); // 确保是3位毫秒

        const totalMs = minutes * 60 * 1000 + seconds * 1000 + milliseconds;
        lines.push({ time: totalMs, text });
      }
    }
  }

  // 按时间排序
  lines.sort((a, b) => a.time - b.time);

  return { lines, offset, metadata };
}

/**
 * 根据当前播放时间获取当前歌词行索引
 */
export function getCurrentLyricIndex(
  lines: LyricLine[],
  currentTimeMs: number,
  offset: number = 0
): number {
  if (lines.length === 0) return -1;

  const adjustedTime = currentTimeMs - offset;

  // 二分查找
  let left = 0;
  let right = lines.length - 1;
  let result = -1;

  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    if (lines[mid].time <= adjustedTime) {
      result = mid;
      left = mid + 1;
    } else {
      right = mid - 1;
    }
  }

  return result;
}

/**
 * 格式化毫秒时间为 mm:ss 格式
 */
export function formatTime(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}
