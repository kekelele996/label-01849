import { useState } from 'react';
import { Play, Pause, Plus, Loader2, Music2, MoreHorizontal, ListMusic } from 'lucide-react';
import { useSearchStore } from '@/stores/searchStore';
import { usePlayerStore } from '@/stores/playerStore';
import { useLibraryStore } from '@/stores/libraryStore';
import { convertToTrack } from '@/services/musicApi';
import type { SearchResultItem, Playlist } from '@/types';
import { cn } from '@/utils/cn';
import { formatTime } from '@/utils/format';

interface SearchResultsProps {
  playlists?: Playlist[];
}

/**
 * 搜索结果组件
 */
export function SearchResults({ playlists }: SearchResultsProps) {
  const { 
    results, 
    total, 
    hasMore, 
    isSearching, 
    keyword,
    loadMore 
  } = useSearchStore();
  
  const { currentTrack, isPlaying } = usePlayerStore();

  if (!keyword) {
    return null;
  }

  if (isSearching && results.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">搜索中...</p>
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <Music2 className="mb-4 h-12 w-12 text-muted-foreground/30" />
        <p className="text-muted-foreground">未找到相关歌曲</p>
        <p className="text-sm text-muted-foreground/70">换个关键词试试</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* 结果统计 */}
      <p className="text-sm text-muted-foreground">
        找到 {total} 首相关歌曲
      </p>

      {/* 结果列表 */}
      <div className="space-y-1">
        {results.map((item, index) => (
          <SearchResultItemComponent
            key={`${item.id}-${index}`}
            item={item}
            isActive={currentTrack?.networkId === item.id}
            isPlaying={currentTrack?.networkId === item.id && isPlaying}
            playlists={playlists}
          />
        ))}
      </div>

      {/* 加载更多 */}
      {hasMore && (
        <div className="flex justify-center pt-4">
          <button
            onClick={loadMore}
            disabled={isSearching}
            className={cn(
              'px-6 py-2 rounded-full text-sm',
              'bg-accent hover:bg-accent/80',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              'transition-colors'
            )}
          >
            {isSearching ? (
              <>
                <Loader2 className="inline mr-2 h-4 w-4 animate-spin" />
                加载中...
              </>
            ) : (
              '加载更多'
            )}
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * 单个搜索结果项
 */
function SearchResultItemComponent({ 
  item, 
  isActive, 
  isPlaying: isCurrentPlaying,
  playlists,
}: { 
  item: SearchResultItem;
  isActive: boolean;
  isPlaying: boolean;
  playlists?: Playlist[];
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const { playTrack, togglePlay, addToQueue } = usePlayerStore();
  const { addToPlaylist } = useLibraryStore();

  // 播放歌曲
  const handlePlay = async () => {
    if (isActive) {
      togglePlay();
      return;
    }

    setIsLoading(true);
    try {
      const track = await convertToTrack(item);
      if (track) {
        playTrack(track);
      }
    } catch (error) {
      console.error('Failed to play:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // 添加到队列
  const handleAddToQueue = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsLoading(true);
    try {
      const track = await convertToTrack(item);
      if (track) {
        addToQueue(track);
      }
    } catch (error) {
      console.error('Failed to add to queue:', error);
    } finally {
      setIsLoading(false);
      setShowMenu(false);
    }
  };

  // 添加到播放列表
  const handleAddToPlaylist = async (playlistId: string) => {
    setIsLoading(true);
    try {
      const track = await convertToTrack(item);
      if (track) {
        await addToPlaylist(playlistId, track);
      }
    } catch (error) {
      console.error('Failed to add to playlist:', error);
    } finally {
      setIsLoading(false);
      setShowMenu(false);
    }
  };

  return (
    <div
      onClick={handlePlay}
      className={cn(
        'group flex items-center gap-4 p-3 rounded-lg cursor-pointer',
        'transition-colors duration-150',
        isActive ? 'bg-primary/10' : 'hover:bg-accent'
      )}
    >
      {/* 封面 */}
      <div className="relative h-12 w-12 flex-shrink-0 rounded overflow-hidden bg-muted">
        {item.cover ? (
          <img
            src={`${item.cover}?param=100y100`}
            alt={item.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center">
            <Music2 className="h-5 w-5 text-muted-foreground/50" />
          </div>
        )}
        
        {/* 播放状态覆盖层 */}
        <div className={cn(
          'absolute inset-0 flex items-center justify-center',
          'bg-black/40 opacity-0 group-hover:opacity-100',
          'transition-opacity',
          (isLoading || isActive) && 'opacity-100'
        )}>
          {isLoading ? (
            <Loader2 className="h-5 w-5 text-white animate-spin" />
          ) : isActive && isCurrentPlaying ? (
            <Pause className="h-5 w-5 text-white" fill="white" />
          ) : (
            <Play className="h-5 w-5 text-white" fill="white" />
          )}
        </div>
      </div>

      {/* 歌曲信息 */}
      <div className="flex-1 min-w-0">
        <p className={cn(
          'truncate text-sm font-medium',
          isActive && 'text-primary'
        )}>
          {item.name}
        </p>
        <p className="truncate text-xs text-muted-foreground">
          {item.artist} · {item.album}
        </p>
      </div>

      {/* 时长 */}
      <span className="text-sm text-muted-foreground tabular-nums">
        {formatTime(item.duration)}
      </span>

      {/* 更多操作 */}
      <div className="relative">
        <button
          onClick={(e) => {
            e.stopPropagation();
            setShowMenu(!showMenu);
          }}
          disabled={isLoading}
          className={cn(
            'btn-icon h-8 w-8 opacity-0 group-hover:opacity-100',
            'disabled:opacity-50'
          )}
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
              
              {/* 添加到播放列表 */}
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
  );
}
