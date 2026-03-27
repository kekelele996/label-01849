import React, { useRef, useEffect, useCallback } from 'react';
import { X, Plus } from 'lucide-react';
import { usePlayerStore } from '@/stores/playerStore';
import { useLyricsStore } from '@/stores/lyricsStore';
import { useThemeStore } from '@/stores/themeStore';
import { getCurrentLyricIndex } from '@/utils/lrcParser';
import { cn } from '@/utils/cn';

interface LyricsPanelProps {
  onUploadClick: () => void;
}

export const LyricsPanel: React.FC<LyricsPanelProps> = ({ onUploadClick }) => {
  const { currentTrack, currentTime, isPlaying } = usePlayerStore();
  const { lyricsByTrackId, isLyricsVisible, setLyricsVisibility, hasLyrics } = useLyricsStore();
  const { theme } = useThemeStore();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const activeLineRef = useRef<HTMLDivElement>(null);

  const currentTrackId = currentTrack?.id || '';
  const lyrics = lyricsByTrackId[currentTrackId];
  const currentTimeMs = currentTime * 1000; // 转换为毫秒
  const currentLineIndex = lyrics 
    ? getCurrentLyricIndex(lyrics.lines, currentTimeMs, lyrics.offset)
    : -1;

  // 滚动到当前歌词行
  const scrollToActiveLine = useCallback(() => {
    if (activeLineRef.current && scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      const line = activeLineRef.current;
      
      const containerRect = container.getBoundingClientRect();
      const lineRect = line.getBoundingClientRect();
      
      const scrollTop = container.scrollTop;
      const lineOffsetTop = line.offsetTop;
      const containerHeight = container.clientHeight;
      const lineHeight = lineRect.height;
      
      // 计算居中位置
      const targetScrollTop = lineOffsetTop - (containerHeight / 2) + (lineHeight / 2);
      
      // 平滑滚动
      container.scrollTo({
        top: Math.max(0, targetScrollTop),
        behavior: 'smooth'
      });
    }
  }, []);

  // 当当前歌词行变化时滚动
  useEffect(() => {
    if (isLyricsVisible && currentLineIndex >= 0) {
      scrollToActiveLine();
    }
  }, [currentLineIndex, isLyricsVisible, scrollToActiveLine]);

  if (!isLyricsVisible) return null;

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center">
      {/* 背景遮罩 */}
      <div 
        className="absolute inset-0 bg-black/80"
        onClick={() => setLyricsVisibility(false)}
      />
      
      {/* 歌词面板 */}
      <div className={cn(
        "relative w-full max-w-2xl mx-4 h-[80vh] rounded-2xl overflow-hidden",
        "bg-background/95 backdrop-blur-xl shadow-2xl border border-border"
      )}>
        {/* 头部 */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <div>
            <h3 className="text-lg font-semibold">
              {currentTrack?.metadata.title || '歌词'}
            </h3>
            {currentTrack?.metadata.artist && (
              <p className="text-sm text-muted-foreground">
                {currentTrack.metadata.artist}
              </p>
            )}
          </div>
          
          <div className="flex items-center gap-2">
            {/* 上传歌词按钮 */}
            <button
              onClick={onUploadClick}
              className={cn(
                "btn-icon h-9 w-9 text-muted-foreground hover:text-primary",
                "transition-colors"
              )}
              title="上传歌词"
            >
              <Plus className="h-4 w-4" />
            </button>
            
            {/* 关闭按钮 */}
            <button
              onClick={() => setLyricsVisibility(false)}
              className={cn(
                "btn-icon h-9 w-9 text-muted-foreground hover:text-foreground",
                "transition-colors"
              )}
              title="关闭"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
        
        {/* 歌词内容 */}
        <div 
          ref={scrollContainerRef}
          className="h-[calc(80vh-80px)] overflow-y-auto p-6"
        >
          {lyrics && lyrics.lines.length > 0 ? (
            <div className="space-y-3">
              {lyrics.lines.map((line, index) => (
                <div
                  key={index}
                  ref={index === currentLineIndex ? activeLineRef : null}
                  className={cn(
                    "text-center py-2 px-4 rounded-lg transition-all duration-300",
                    index === currentLineIndex
                      ? cn(
                          "text-xl font-semibold transform scale-110",
                          "text-primary bg-primary/10"
                        )
                      : cn(
                          "text-base text-muted-foreground/80",
                          "hover:text-muted-foreground hover:bg-muted/50",
                          "cursor-pointer"
                        )
                  )}
                  onClick={() => {
                    // 点击跳转到对应时间
                    if (currentTrack) {
                      usePlayerStore.getState().seek(line.time / 1000);
                    }
                  }}
                >
                  {line.text || '...'}
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <div className="text-6xl mb-4 opacity-50">🎵</div>
              <p className="text-lg text-muted-foreground font-medium">
                暂无歌词
              </p>
              <p className="text-sm text-muted-foreground/60 mt-2">
                点击上方 + 按钮上传 LRC 格式歌词文件
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
