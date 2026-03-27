import { useEffect, useRef } from 'react';
import { Upload, X, FileText, Music2 } from 'lucide-react';
import { usePlayerStore } from '@/stores/playerStore';
import { useLyricsStore } from '@/stores/lyricsStore';
import { parseLRC, findCurrentLyricIndex } from '@/utils/lrcParser';
import { cn } from '@/utils/cn';

export function LyricsPanel() {
  const { currentTrack, currentTime } = usePlayerStore();
  const {
    lyricsMap,
    currentLyrics,
    isLyricsPanelOpen,
    currentLyricIndex,
    setLyricsForTrack,
    setCurrentLyrics,
    setIsLyricsPanelOpen,
    setCurrentLyricIndex
  } = useLyricsStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const lyricsContainerRef = useRef<HTMLDivElement>(null);
  const lyricLinesRef = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (currentTrack) {
      const trackLyrics = lyricsMap[currentTrack.id];
      setCurrentLyrics(trackLyrics || null);
    } else {
      setCurrentLyrics(null);
    }
  }, [currentTrack, lyricsMap, setCurrentLyrics]);

  useEffect(() => {
    if (currentLyrics && currentLyrics.lines.length > 0) {
      const currentTimeMs = currentTime * 1000;
      const offset = currentLyrics.metadata.offset || 0;
      const adjustedTime = currentTimeMs + offset;
      const index = findCurrentLyricIndex(currentLyrics.lines, adjustedTime);
      setCurrentLyricIndex(index);
    } else {
      setCurrentLyricIndex(-1);
    }
  }, [currentTime, currentLyrics, setCurrentLyricIndex]);

  useEffect(() => {
    if (lyricsContainerRef.current && lyricLinesRef.current[currentLyricIndex]) {
      const container = lyricsContainerRef.current;
      const currentLine = lyricLinesRef.current[currentLyricIndex];
      
      if (currentLine) {
        const containerHeight = container.clientHeight;
        const lineTop = currentLine.offsetTop;
        const lineHeight = currentLine.clientHeight;
        const scrollTo = lineTop - containerHeight / 2 + lineHeight / 2;
        
        container.scrollTo({
          top: scrollTo,
          behavior: 'smooth'
        });
      }
    }
  }, [currentLyricIndex]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && currentTrack) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        const lyrics = parseLRC(content);
        setLyricsForTrack(currentTrack.id, lyrics);
        setCurrentLyrics(lyrics);
      };
      reader.readAsText(file);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleClosePanel = () => {
    setIsLyricsPanelOpen(false);
  };

  if (!isLyricsPanelOpen) return null;

  return (
    <div className="absolute inset-0 z-50 bg-background/95 backdrop-blur-xl flex flex-col">
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center gap-2">
          <Music2 className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold">歌词</h2>
        </div>
        <div className="flex items-center gap-2">
          {currentTrack && (
            <button
              onClick={handleUploadClick}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors text-sm"
            >
              <Upload className="h-4 w-4" />
              <span>上传歌词</span>
            </button>
          )}
          <button
            onClick={handleClosePanel}
            className="btn-icon h-8 w-8"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".lrc,.txt"
          onChange={handleFileUpload}
          className="hidden"
        />
      </div>

      <div ref={lyricsContainerRef} className="flex-1 overflow-y-auto px-6 py-8">
        {!currentTrack ? (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
            <FileText className="h-16 w-16 mb-4 opacity-30" />
            <p className="text-lg">请先选择一首歌曲</p>
          </div>
        ) : !currentLyrics || currentLyrics.lines.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
            <FileText className="h-16 w-16 mb-4 opacity-30" />
            <p className="text-lg mb-2">暂无歌词</p>
            <p className="text-sm">点击上方按钮上传 LRC 格式歌词文件</p>
          </div>
        ) : (
          <div className="max-w-2xl mx-auto">
            {currentLyrics.metadata.title && (
              <p className="text-center text-sm text-muted-foreground mb-2">
                {currentLyrics.metadata.title}
              </p>
            )}
            {currentLyrics.metadata.artist && (
              <p className="text-center text-xs text-muted-foreground mb-8">
                {currentLyrics.metadata.artist}
              </p>
            )}
            <div className="space-y-4">
              {currentLyrics.lines.map((line, index) => (
                <div
                  key={index}
                  ref={(el) => {
                    lyricLinesRef.current[index] = el;
                  }}
                  className={cn(
                    "text-center py-2 transition-all duration-300",
                    index === currentLyricIndex
                      ? "text-primary text-[1.1em] font-medium"
                      : "text-muted-foreground hover:text-foreground/70"
                  )}
                >
                  {line.text}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
