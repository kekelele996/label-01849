import { useEffect, useRef } from 'react';
import { FileText, X } from 'lucide-react';
import { usePlayerStore } from '@/stores/playerStore';
import { useLyricsStore } from '@/stores/lyricsStore';
import { parseLRC, findCurrentLyricIndex } from '@/utils/lrcParser';
import { cn } from '@/utils/cn';

export function MiniLyrics() {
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

  const toggleLyricsPanel = () => {
    setIsLyricsPanelOpen(!isLyricsPanelOpen);
  };

  if (!currentTrack) return null;

  const currentLyricText = currentLyrics && currentLyricIndex >= 0 
    ? currentLyrics.lines[currentLyricIndex]?.text 
    : null;

  return (
    <div className="flex items-center gap-2">
      <input
        ref={fileInputRef}
        type="file"
        accept=".lrc,.txt"
        onChange={handleFileUpload}
        className="hidden"
      />
      
      {currentLyricText ? (
        <div 
          className="flex-1 truncate text-sm text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
          onClick={toggleLyricsPanel}
          title="点击展开歌词面板"
        >
          {currentLyricText}
        </div>
      ) : (
        <button
          onClick={handleUploadClick}
          className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors"
        >
          <FileText className="h-3 w-3" />
          <span>上传歌词</span>
        </button>
      )}
      
      {currentLyrics && (
        <button
          onClick={toggleLyricsPanel}
          className={cn(
            "btn-icon h-6 w-6",
            isLyricsPanelOpen ? "text-primary" : "text-muted-foreground hover:text-primary"
          )}
          title={isLyricsPanelOpen ? "收起歌词" : "展开歌词"}
        >
          {isLyricsPanelOpen ? (
            <X className="h-3 w-3" />
          ) : (
            <FileText className="h-3 w-3" />
          )}
        </button>
      )}
    </div>
  );
}
