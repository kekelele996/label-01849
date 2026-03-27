import type { LyricLine, LyricsData, LyricMetadata } from '@/types';

export function parseLRC(lrcContent: string): LyricsData {
  const lines = lrcContent.split('\n');
  const metadata: LyricMetadata = {};
  const lyricLines: LyricLine[] = [];

  const timeTagRegex = /\[(\d{2}):(\d{2})\.(\d{2,3})\]/g;
  const metaTagRegex = /\[(\w+):([^\]]*)\]/;

  for (const line of lines) {
    const trimmedLine = line.trim();
    if (!trimmedLine) continue;

    const metaMatch = trimmedLine.match(metaTagRegex);
    if (metaMatch && !timeTagRegex.test(trimmedLine)) {
      const [, key, value] = metaMatch;
      const trimmedValue = value.trim();
      
      switch (key.toLowerCase()) {
        case 'ti':
          metadata.title = trimmedValue;
          break;
        case 'ar':
          metadata.artist = trimmedValue;
          break;
        case 'al':
          metadata.album = trimmedValue;
          break;
        case 'offset':
          metadata.offset = parseInt(trimmedValue, 10) || 0;
          break;
      }
      continue;
    }

    timeTagRegex.lastIndex = 0;
    const timeMatches: { minutes: number; seconds: number; milliseconds: number }[] = [];
    let match: RegExpExecArray | null;

    while ((match = timeTagRegex.exec(trimmedLine)) !== null) {
      const [, minutes, seconds, ms] = match;
      timeMatches.push({
        minutes: parseInt(minutes, 10),
        seconds: parseInt(seconds, 10),
        milliseconds: parseInt(ms.padEnd(3, '0'), 10)
      });
    }

    if (timeMatches.length > 0) {
      const text = trimmedLine.replace(timeTagRegex, '').trim();
      if (text) {
        for (const time of timeMatches) {
          const totalMs = time.minutes * 60 * 1000 + time.seconds * 1000 + time.milliseconds;
          lyricLines.push({
            time: totalMs,
            text
          });
        }
      }
    }
  }

  lyricLines.sort((a, b) => a.time - b.time);

  return {
    metadata,
    lines: lyricLines
  };
}

export function findCurrentLyricIndex(lyrics: LyricLine[], currentTimeMs: number): number {
  if (lyrics.length === 0) return -1;

  let left = 0;
  let right = lyrics.length - 1;
  let result = -1;

  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    if (lyrics[mid].time <= currentTimeMs) {
      result = mid;
      left = mid + 1;
    } else {
      right = mid - 1;
    }
  }

  return result;
}