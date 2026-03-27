import { useState } from 'react';
import { Play, Pause, MoreHorizontal, Clock, Music2, Plus, ListMusic } from 'lucide-react';
import { usePlayerStore } from '@/stores/playerStore';
import { useLibraryStore } from '@/stores/libraryStore';
import type { Track, Playlist } from '@/types';
import { cn } from '@/utils/cn';
import { formatTime } from '@/utils/format';

interface TrackListProps {
  tracks: Track[];
  title?: string;
  showIndex?: boolean;
  playlists?: Playlist[];
  onPlayAll?: () => void;
}

/**
 * 曲目列表组件
 * 展示歌曲列表，支持播放控制和添加到播放列表
 */
export function TrackList({ tracks, title, showIndex = true, playlists, onPlayAll }: TrackListProps) {
  const { currentTrack, isPlaying, setQueue, togglePlay } = usePlayerStore();

  // 播放全部
  const handlePlayAll = () => {
    if (tracks.length > 0) {
      setQueue(tracks, 0);
    }
    onPlayAll?.();
  };

  // 播放单曲
  const handlePlayTrack = (track: Track, index: number) => {
    if (currentTrack?.id === track.id) {
      togglePlay();
    } else {
      setQueue(tracks, index);
    }
  };

  if (tracks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <Music2 className="mb-4 h-12 w-12 text-muted-foreground/30" />
        <p className="text-muted-foreground">暂无歌曲</p>
        <p className="text-sm text-muted-foreground/70">上传音乐或搜索网络歌曲</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {/* 标题和操作栏 */}
      {title && (
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-h2 font-semibold">{title}</h2>
          <button
            onClick={handlePlayAll}
            className="btn-primary text-sm"
          >
            <Play className="mr-1 h-4 w-4" fill="currentColor" />
            播放全部
          </button>
        </div>
      )}

      {/* 表头 */}
      <div className="grid grid-cols-[auto_1fr_auto_auto] gap-4 px-4 py-2 text-xs text-muted-foreground border-b border-border">
        <div className="w-8 text-center">#</div>
        <div>标题</div>
        <div className="hidden sm:block w-32">专辑</div>
        <div className="w-16 text-right">
          <Clock className="inline h-4 w-4" />
        </div>
      </div>

      {/* 曲目列表 */}
      <div className="space-y-0.5">
        {tracks.map((track, index) => (
          <TrackItem
            key={track.id}
            track={track}
            index={index}
            isActive={currentTrack?.id === track.id}
            isPlaying={currentTrack?.id === track.id && isPlaying}
            showIndex={showIndex}
            playlists={playlists}
            onPlay={() => handlePlayTrack(track, index)}
          />
        ))}
      </div>
    </div>
  );
}

interface TrackItemProps {
  track: Track;
  index: number;
  isActive: boolean;
  isPlaying: boolean;
  showIndex: boolean;
  playlists?: Playlist[];
  onPlay: () => void;
}

/**
 * 单个曲目行组件
 */
function TrackItem({ track, index, isActive, isPlaying, showIndex, playlists, onPlay }: TrackItemProps) {
  const [showMenu, setShowMenu] = useState(false);
  const { addToQueue } = usePlayerStore();
  const { addToPlaylist } = useLibraryStore();

  const handleAddToQueue = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToQueue(track);
    setShowMenu(false);
  };

  const handleAddToPlaylist = async (playlistId: string) => {
    await addToPlaylist(playlistId, track);
    setShowMenu(false);
  };

  return (
    <div
      onClick={onPlay}
      className={cn(
        'group grid grid-cols-[auto_1fr_auto_auto] gap-4 items-center',
        'px-4 py-2.5 rounded-lg cursor-pointer',
        'transition-colors duration-150',
        isActive
          ? 'bg-primary/10'
          : 'hover:bg-accent'
      )}
    >
      {/* 序号/播放按钮 */}
      <div className="w-8 flex items-center justify-center">
        {isActive ? (
          isPlaying ? (
            <div className="flex gap-0.5">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="w-0.5 bg-primary rounded-full animate-equalizer"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </div>
          ) : (
            <Pause className="h-4 w-4 text-primary" />
          )
        ) : (
          <>
            <span className="text-sm text-muted-foreground group-hover:hidden">
              {showIndex ? index + 1 : ''}
            </span>
            <Play className="h-4 w-4 hidden group-hover:block" fill="currentColor" />
          </>
        )}
      </div>

      {/* 歌曲信息 */}
      <div className="flex items-center gap-3 min-w-0">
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
        
        {/* 标题和艺术家 */}
        <div className="min-w-0">
          <p className={cn(
            'truncate text-sm font-medium',
            isActive && 'text-primary'
          )}>
            {track.metadata.title}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {track.metadata.artist}
          </p>
        </div>
      </div>

      {/* 专辑 */}
      <div className="hidden sm:block w-32 truncate text-sm text-muted-foreground">
        {track.metadata.album}
      </div>

      {/* 时长和更多操作 */}
      <div className="flex items-center gap-2 w-16 justify-end">
        <span className="text-sm text-muted-foreground tabular-nums">
          {formatTime(track.metadata.duration)}
        </span>
        
        {/* 更多操作按钮 */}
        <div className="relative">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowMenu(!showMenu);
            }}
            className="btn-icon h-8 w-8 opacity-0 group-hover:opacity-100"
          >
            <MoreHorizontal className="h-4 w-4" />
          </button>

          {/* 下拉菜单 */}
          {showMenu && (
            <>
              <div 
                className="fixed inset-0 z-10" 
                onClick={(e) => {
                  e.stopPropagation();
                  setShowMenu(false);
                }} 
              />
              <div className="absolute right-0 top-full mt-1 z-20 w-44 rounded-lg bg-card border border-border shadow-lg overflow-hidden">
                {/* 添加到播放队列 */}
                <button
                  onClick={handleAddToQueue}
                  className="flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-accent"
                >
                  <ListMusic className="h-4 w-4" />
                  添加到播放队列
                </button>
                
                {/* 分隔线 */}
                {playlists && playlists.length > 0 && (
                  <>
                    <div className="h-px bg-border" />
                    <p className="px-3 py-2 text-xs text-muted-foreground">添加到播放列表</p>
                    {playlists.map((playlist) => (
                      <button
                        key={playlist.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAddToPlaylist(playlist.id);
                        }}
                        className="flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-accent"
                      >
                        <Plus className="h-4 w-4" />
                        <span className="truncate">{playlist.name}</span>
                      </button>
                    ))}
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
