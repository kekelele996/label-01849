import { useState, useEffect } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  Volume1,
  VolumeX,
  Repeat,
  Repeat1,
  Shuffle,
  ListMusic,
  Maximize2,
  Heart,
  Timer,
} from 'lucide-react';
import { usePlayerStore } from '@/stores/playerStore';
import { useLyricsStore } from '@/stores/lyricsStore';
import { SleepTimer } from '@/components/Player/SleepTimer';
import { QueuePanel } from '@/components/Player/QueuePanel';
import { MiniLyrics, LyricsPanel } from '@/components/Lyrics';
import { cn } from '@/utils/cn';
import { formatTime } from '@/utils/format';
import { findCurrentLyricIndex } from '@/utils/lrcParser';

/**
 * 底部播放控制栏组件
 * 网易云音乐风格设计
 */
export function PlayerBar() {
  const [showSleepTimer, setShowSleepTimer] = useState(false);
  const [showQueuePanel, setShowQueuePanel] = useState(false);
  const {
    queue,
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    playMode,
    togglePlay,
    playNext,
    playPrevious,
    seek,
    setVolume,
    toggleMute,
    togglePlayMode,
    toggleFavorite,
    isFavorite,
  } = usePlayerStore();
  const {
    currentLyrics,
    currentLyricIndex,
    setCurrentLyricIndex,
  } = useLyricsStore();

  // 处理进度条变化
  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    seek(time);
  };

  // 处理音量变化
  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vol = parseFloat(e.target.value);
    setVolume(vol);
  };

  // 获取音量图标
  const VolumeIcon = isMuted || volume === 0 
    ? VolumeX 
    : volume < 0.5 
      ? Volume1 
      : Volume2;

  // 监听播放时间变化，更新当前歌词索引
  useEffect(() => {
    if (currentLyrics && currentLyrics.lines.length > 0) {
      const index = findCurrentLyricIndex(currentLyrics.lines, currentTime * 1000);
      if (index !== currentLyricIndex) {
        setCurrentLyricIndex(index);
      }
    } else if (currentLyricIndex !== -1) {
      setCurrentLyricIndex(-1);
    }
  }, [currentTime, currentLyrics, currentLyricIndex, setCurrentLyricIndex]);

  // 获取播放模式图标和提示
  const getPlayModeInfo = () => {
    switch (playMode) {
      case 'repeat':
        return { icon: Repeat1, label: '单曲循环', active: true };
      case 'shuffle':
        return { icon: Shuffle, label: '随机播放', active: true };
      default:
        return { icon: Repeat, label: '顺序播放', active: false };
    }
  };

  const playModeInfo = getPlayModeInfo();
  const PlayModeIcon = playModeInfo.icon;

  return (
    <footer className="h-20 border-t border-border bg-card/95 backdrop-blur-xl px-4">
      <div className="flex h-full items-center gap-4">
        {/* 左侧: 当前歌曲信息 */}
        <div className="flex w-[30%] min-w-0 items-center gap-3">
          {/* 封面 */}
          <div 
            className={cn(
              "relative h-14 w-14 flex-shrink-0 rounded-lg overflow-hidden",
              "bg-muted flex items-center justify-center",
              "shadow-cover"
            )}
          >
            {currentTrack?.metadata.cover ? (
              <img 
                src={currentTrack.metadata.cover} 
                alt={currentTrack.metadata.title}
                className={cn(
                  "h-full w-full object-cover",
                  isPlaying && "animate-pulse"
                )}
              />
            ) : (
              <ListMusic className="h-6 w-6 text-muted-foreground/50" />
            )}
            
            {/* 播放状态指示 */}
            {currentTrack && isPlaying && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                <div className="flex gap-0.5">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className="w-0.5 bg-primary rounded-full animate-equalizer"
                      style={{ 
                        animationDelay: `${i * 0.15}s`,
                        height: '12px'
                      }}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
          
          {/* 歌曲信息和迷你歌词 */}
          <div className="min-w-0 flex-1">
            {currentTrack ? (
              <>
                <p className="truncate text-sm font-medium">
                  {currentTrack.metadata.title}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {currentTrack.metadata.artist}
                </p>
                <MiniLyrics />
              </>
            ) : (
              <>
                <p className="truncate text-sm font-medium text-muted-foreground">
                  未在播放
                </p>
                <p className="truncate text-xs text-muted-foreground/70">
                  选择一首歌曲开始播放
                </p>
              </>
            )}
          </div>

          {/* 喜欢按钮 */}
          {currentTrack && (
            <button
              onClick={() => toggleFavorite(currentTrack)}
              className={cn(
                "btn-icon h-8 w-8 transition-colors",
                isFavorite(currentTrack.id)
                  ? "text-primary"
                  : "text-muted-foreground hover:text-primary"
              )}
              aria-label={isFavorite(currentTrack.id) ? "取消喜欢" : "喜欢"}
            >
              <Heart 
                className="h-4 w-4" 
                fill={isFavorite(currentTrack.id) ? "currentColor" : "none"}
              />
            </button>
          )}
        </div>

        {/* 中间: 播放控制 */}
        <div className="flex flex-1 flex-col items-center justify-center gap-1">
          {/* 控制按钮 */}
          <div className="flex items-center gap-1">
            {/* 播放模式 */}
            <button
              onClick={togglePlayMode}
              className={cn(
                "btn-icon h-8 w-8",
                playModeInfo.active ? "text-primary" : "text-muted-foreground"
              )}
              title={playModeInfo.label}
            >
              <PlayModeIcon className="h-4 w-4" />
            </button>
            
            {/* 上一曲 */}
            <button
              onClick={playPrevious}
              disabled={!currentTrack}
              className="btn-icon h-9 w-9 disabled:opacity-50"
            >
              <SkipBack className="h-5 w-5" fill="currentColor" />
            </button>
            
            {/* 播放/暂停 */}
            <button
              onClick={togglePlay}
              disabled={!currentTrack}
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-full",
                "bg-primary text-primary-foreground",
                "hover:scale-105 active:scale-95",
                "transition-transform duration-200",
                "disabled:opacity-50 disabled:hover:scale-100",
                "shadow-primary"
              )}
            >
              {isPlaying ? (
                <Pause className="h-5 w-5" fill="currentColor" />
              ) : (
                <Play className="h-5 w-5 ml-0.5" fill="currentColor" />
              )}
            </button>
            
            {/* 下一曲 */}
            <button
              onClick={playNext}
              disabled={!currentTrack}
              className="btn-icon h-9 w-9 disabled:opacity-50"
            >
              <SkipForward className="h-5 w-5" fill="currentColor" />
            </button>
            
            {/* 随机播放快捷键 */}
            <button
              onClick={() => usePlayerStore.getState().shuffleQueue()}
              disabled={!currentTrack}
              className="btn-icon h-8 w-8 text-muted-foreground disabled:opacity-50"
              title="打乱队列"
            >
              <Shuffle className="h-4 w-4" />
            </button>
          </div>

          {/* 进度条 */}
          <div className="flex w-full max-w-xl items-center gap-2">
            <span className="w-10 text-right text-xs tabular-nums text-muted-foreground">
              {formatTime(currentTime)}
            </span>
            
            <div className="relative flex-1 group">
              {/* 轨道背景 */}
              <div className="h-1 rounded-full bg-muted group-hover:h-1.5 transition-all">
                {/* 已播放进度 */}
                <div
                  className="absolute h-full rounded-full bg-primary transition-all"
                  style={{ 
                    width: duration ? `${(currentTime / duration) * 100}%` : '0%' 
                  }}
                />
              </div>
              
              {/* 滑块 */}
              <input
                type="range"
                min={0}
                max={duration || 100}
                step={0.1}
                value={currentTime}
                onChange={handleProgressChange}
                disabled={!currentTrack}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
              />
            </div>
            
            <span className="w-10 text-xs tabular-nums text-muted-foreground">
              {formatTime(duration)}
            </span>
          </div>
        </div>

        {/* 右侧: 音量和其他控制 */}
        <div className="flex w-[30%] items-center justify-end gap-2">
          {/* 音量控制 */}
          <div className="flex items-center gap-1">
            <button 
              onClick={toggleMute}
              className="btn-icon h-8 w-8 text-muted-foreground"
            >
              <VolumeIcon className="h-4 w-4" />
            </button>
            
            <div className="relative hidden w-20 group sm:block">
              <div className="h-1 rounded-full bg-muted group-hover:h-1.5 transition-all">
                <div
                  className="absolute h-full rounded-full bg-foreground/70 transition-all"
                  style={{ width: `${(isMuted ? 0 : volume) * 100}%` }}
                />
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              />
            </div>
          </div>

          {/* 睡眠定时器 */}
          <button 
            onClick={() => setShowSleepTimer(true)}
            className="btn-icon h-8 w-8 text-muted-foreground hidden sm:flex"
            title="睡眠定时"
          >
            <Timer className="h-4 w-4" />
          </button>

          {/* 播放队列按钮 */}
          <button 
            onClick={() => setShowQueuePanel(!showQueuePanel)}
            className={cn(
              "btn-icon h-8 w-8 hidden sm:flex relative",
              showQueuePanel ? "text-primary" : "text-muted-foreground"
            )}
            title="播放队列"
          >
            <ListMusic className="h-4 w-4" />
            {queue.length > 0 && (
              <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-primary text-[10px] text-primary-foreground flex items-center justify-center">
                {queue.length > 99 ? '99+' : queue.length}
              </span>
            )}
          </button>

          {/* 最大化/迷你模式 */}
          <button 
            className="btn-icon h-8 w-8 text-muted-foreground hidden sm:flex"
            title="展开播放页"
          >
            <Maximize2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* 睡眠定时器弹窗 */}
      <SleepTimer isOpen={showSleepTimer} onClose={() => setShowSleepTimer(false)} />

      {/* 播放队列面板 */}
      <QueuePanel isOpen={showQueuePanel} onClose={() => setShowQueuePanel(false)} />

      {/* 歌词面板 */}
      <LyricsPanel />
    </footer>
  );
}
