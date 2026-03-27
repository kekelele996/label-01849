import { Play, Pause, X, Trash2, Music2, GripVertical } from 'lucide-react';
import { usePlayerStore } from '@/stores/playerStore';
import type { Track } from '@/types';
import { cn } from '@/utils/cn';
import { formatTime } from '@/utils/format';

interface QueuePanelProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * 播放队列面板组件
 */
export function QueuePanel({ isOpen, onClose }: QueuePanelProps) {
  const {
    queue,
    queueIndex,
    currentTrack,
    isPlaying,
    playTrack,
    removeFromQueue,
    clearQueue,
    togglePlay,
  } = usePlayerStore();

  if (!isOpen) return null;

  return (
    <>
      {/* 背景遮罩 */}
      <div 
        className="fixed inset-0 bg-black/50 z-40 lg:bg-transparent"
        onClick={onClose}
      />
      
      {/* 队列面板 */}
      <div 
        className={cn(
          'fixed z-50 bg-card border-l border-border shadow-xl',
          'w-full sm:w-96 h-[calc(100vh-5rem)] bottom-20 right-0',
          'flex flex-col',
          'animate-slide-up lg:animate-none'
        )}
      >
        {/* 头部 */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <div>
            <h2 className="font-semibold">播放队列</h2>
            <p className="text-xs text-muted-foreground">
              {queue.length} 首歌曲
            </p>
          </div>
          <div className="flex items-center gap-2">
            {queue.length > 0 && (
              <button
                onClick={clearQueue}
                className="text-sm text-muted-foreground hover:text-destructive flex items-center gap-1"
              >
                <Trash2 className="h-4 w-4" />
                清空
              </button>
            )}
            <button onClick={onClose} className="btn-icon h-8 w-8">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* 当前播放 */}
        {currentTrack && (
          <div className="px-4 py-3 bg-primary/5 border-b border-border">
            <p className="text-xs text-muted-foreground mb-2">正在播放</p>
            <div className="flex items-center gap-3">
              <div className="relative h-12 w-12 flex-shrink-0 rounded overflow-hidden bg-muted">
                {currentTrack.metadata.cover ? (
                  <img
                    src={currentTrack.metadata.cover}
                    alt={currentTrack.metadata.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="h-full w-full flex items-center justify-center">
                    <Music2 className="h-5 w-5 text-muted-foreground/50" />
                  </div>
                )}
                {isPlaying && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                    <div className="flex gap-0.5">
                      {[0, 1, 2].map((i) => (
                        <div
                          key={i}
                          className="w-0.5 bg-white rounded-full animate-equalizer"
                          style={{ animationDelay: `${i * 0.15}s` }}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="truncate text-sm font-medium text-primary">
                  {currentTrack.metadata.title}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {currentTrack.metadata.artist}
                </p>
              </div>
              <button
                onClick={togglePlay}
                className="btn-icon h-9 w-9 bg-primary text-primary-foreground hover:bg-primary/90"
              >
                {isPlaying ? (
                  <Pause className="h-4 w-4" fill="currentColor" />
                ) : (
                  <Play className="h-4 w-4 ml-0.5" fill="currentColor" />
                )}
              </button>
            </div>
          </div>
        )}

        {/* 队列列表 */}
        <div className="flex-1 overflow-y-auto">
          {queue.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center px-4">
              <Music2 className="mb-4 h-12 w-12 text-muted-foreground/30" />
              <p className="text-muted-foreground">播放队列为空</p>
              <p className="text-sm text-muted-foreground/70">
                播放歌曲后将自动添加到队列
              </p>
            </div>
          ) : (
            <div className="p-2">
              <p className="px-2 py-2 text-xs text-muted-foreground">
                接下来播放
              </p>
              {queue.map((track, index) => (
                <QueueItem
                  key={`${track.id}-${index}`}
                  track={track}
                  isCurrent={index === queueIndex}
                  onPlay={() => playTrack(track, false)}
                  onRemove={() => removeFromQueue(index)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

/**
 * 队列项组件
 */
function QueueItem({
  track,
  isCurrent,
  onPlay,
  onRemove,
}: {
  track: Track;
  isCurrent: boolean;
  onPlay: () => void;
  onRemove: () => void;
}) {
  return (
    <div
      onClick={onPlay}
      className={cn(
        'group flex items-center gap-3 px-2 py-2 rounded-lg cursor-pointer',
        'transition-colors duration-150',
        isCurrent ? 'bg-primary/10' : 'hover:bg-accent'
      )}
    >
      {/* 拖拽手柄 (视觉) */}
      <div className="w-6 flex items-center justify-center opacity-0 group-hover:opacity-50">
        <GripVertical className="h-4 w-4" />
      </div>

      {/* 封面 */}
      <div className="h-10 w-10 flex-shrink-0 rounded overflow-hidden bg-muted">
        {track.metadata.cover ? (
          <img
            src={track.metadata.cover}
            alt={track.metadata.title}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center">
            <Music2 className="h-4 w-4 text-muted-foreground/50" />
          </div>
        )}
      </div>

      {/* 信息 */}
      <div className="flex-1 min-w-0">
        <p className={cn(
          'truncate text-sm font-medium',
          isCurrent && 'text-primary'
        )}>
          {track.metadata.title}
        </p>
        <p className="truncate text-xs text-muted-foreground">
          {track.metadata.artist}
        </p>
      </div>

      {/* 时长 */}
      <span className="text-xs text-muted-foreground tabular-nums">
        {formatTime(track.metadata.duration)}
      </span>

      {/* 删除按钮 */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onRemove();
        }}
        className="btn-icon h-7 w-7 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
