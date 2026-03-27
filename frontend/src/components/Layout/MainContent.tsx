import { useEffect, useState } from 'react';
import { Upload, FolderOpen, Search, Disc3, TrendingUp, ChevronLeft, Clock, Heart, Music2, Plus } from 'lucide-react';
import { DropZone } from '@/components/Upload/DropZone';
import { TrackList } from '@/components/Track/TrackList';
import { SearchResults } from '@/components/Search/SearchResults';
import { useLibraryStore } from '@/stores/libraryStore';
import { useSearchStore } from '@/stores/searchStore';
import { usePlayerStore } from '@/stores/playerStore';
import { convertToTrack } from '@/services/musicApi';
import type { NavView } from './index';
import type { SearchResultItem, Playlist, Track } from '@/types';
import { cn } from '@/utils/cn';

interface MainContentProps {
  currentView: NavView;
  onNavigate: (view: NavView) => void;
}

/**
 * 主内容区组件
 */
export function MainContent({ currentView, onNavigate }: MainContentProps) {
  const { localTracks, playlists, isLoading, initialize } = useLibraryStore();
  const { keyword, results, newSongs, fetchNewSongs } = useSearchStore();
  const { history } = usePlayerStore();

  // 初始化
  useEffect(() => {
    initialize();
    fetchNewSongs();
  }, [initialize, fetchNewSongs]);

  // 根据搜索状态自动切换视图（仅在首页时）
  useEffect(() => {
    if (keyword && results.length > 0 && currentView === 'home') {
      onNavigate('search');
    }
  }, [keyword, results, currentView, onNavigate]);

  // 获取当前播放列表
  const currentPlaylist = currentView.startsWith('playlist-')
    ? playlists.find(p => p.id === currentView.replace('playlist-', ''))
    : null;

  // 处理导航，同时清除搜索状态
  const handleNavigate = (view: NavView) => {
    // 离开搜索页时清除搜索状态
    if (currentView === 'search' && view !== 'search') {
      useSearchStore.getState().clearResults();
    }
    onNavigate(view);
  };

  return (
    <main className="flex-1 overflow-y-auto bg-background p-4 lg:p-6 pb-24 lg:pb-6">
      {currentView === 'home' && (
        <HomeView 
          onNavigate={handleNavigate} 
          hasLocalTracks={localTracks.length > 0}
          newSongs={newSongs}
          localTracks={localTracks}
          playlists={playlists}
        />
      )}
      
      {currentView === 'local' && (
        <LocalMusicView 
          tracks={localTracks} 
          isLoading={isLoading}
          onBack={() => handleNavigate('home')}
          playlists={playlists}
        />
      )}

      {currentView === 'discover' && (
        <DiscoverView 
          newSongs={newSongs}
          onBack={() => handleNavigate('home')}
          playlists={playlists}
        />
      )}

      {currentView === 'search' && (
        <SearchView 
          onBack={() => {
            handleNavigate('home');
          }}
          playlists={playlists}
        />
      )}

      {currentView === 'recent' && (
        <RecentView 
          tracks={history}
          onBack={() => handleNavigate('home')}
          playlists={playlists}
        />
      )}

      {currentView === 'favorites' && (
        <FavoritesView onBack={() => handleNavigate('home')} playlists={playlists} />
      )}

      {currentPlaylist && (
        <PlaylistView 
          playlist={currentPlaylist}
          onBack={() => handleNavigate('home')}
        />
      )}
    </main>
  );
}

/**
 * 首页视图
 */
function HomeView({ 
  onNavigate, 
  hasLocalTracks,
  newSongs,
  localTracks,
  playlists,
}: { 
  onNavigate: (view: NavView) => void;
  hasLocalTracks: boolean;
  newSongs: SearchResultItem[];
  localTracks: Track[];
  playlists: Playlist[];
}) {
  return (
    <>
      {/* 欢迎区域 */}
      <section className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary/70 shadow-primary">
            <Disc3 className="h-6 w-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-2xl font-bold lg:text-3xl">MelodyFlow</h1>
            <p className="text-muted-foreground">
              上传本地音乐或搜索网络歌曲
            </p>
          </div>
        </div>
      </section>

      {/* 上传区域 */}
      <section className="mb-8">
        <DropZone />
      </section>

      {/* 本地音乐 */}
      {hasLocalTracks && (
        <section className="mb-8">
          <SectionHeader
            icon={FolderOpen}
            title="本地音乐"
            action={{ label: `查看全部 (${localTracks.length})`, onClick: () => onNavigate('local') }}
          />
          <TrackList tracks={localTracks.slice(0, 5)} showIndex={false} playlists={playlists} />
        </section>
      )}

      {/* 新歌推荐 */}
      {newSongs.length > 0 && (
        <section className="mb-8">
          <SectionHeader
            icon={TrendingUp}
            title="新歌速递"
            action={{ label: '查看更多', onClick: () => onNavigate('discover') }}
          />
          <NewSongsGrid songs={newSongs.slice(0, 8)} />
        </section>
      )}

      {/* 快速入口 */}
      <section>
        <h2 className="mb-4 text-lg font-semibold">快速开始</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <QuickStartCard icon={Upload} title="上传音乐" description="支持 MP3、WAV、FLAC" onClick={() => {}} />
          <QuickStartCard icon={Search} title="搜索歌曲" description="搜索网络音乐" onClick={() => onNavigate('search')} />
          <QuickStartCard icon={FolderOpen} title="本地音乐" description={hasLocalTracks ? `${localTracks.length} 首` : '本地音乐库'} onClick={() => onNavigate('local')} />
        </div>
      </section>
    </>
  );
}

/**
 * 区块标题
 */
function SectionHeader({ 
  icon: Icon, 
  title, 
  action 
}: { 
  icon: React.ElementType; 
  title: string; 
  action?: { label: string; onClick: () => void };
}) {
  return (
    <div className="flex items-center justify-between mb-4">
      <h2 className="text-lg font-semibold flex items-center gap-2">
        <Icon className="h-5 w-5 text-primary" />
        {title}
      </h2>
      {action && (
        <button onClick={action.onClick} className="text-sm text-primary hover:underline">
          {action.label}
        </button>
      )}
    </div>
  );
}

/**
 * 新歌网格
 */
function NewSongsGrid({ songs, playlists }: { songs: SearchResultItem[]; playlists?: Playlist[] }) {
  const { playTrack } = usePlayerStore();
  const { addToPlaylist } = useLibraryStore();
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [menuSongId, setMenuSongId] = useState<string | null>(null);

  const handlePlay = async (song: SearchResultItem) => {
    setLoadingId(song.id);
    try {
      const track = await convertToTrack(song);
      if (track) playTrack(track);
    } finally {
      setLoadingId(null);
    }
  };

  const handleAddToPlaylist = async (song: SearchResultItem, playlistId: string) => {
    const track = await convertToTrack(song);
    if (track) {
      await addToPlaylist(playlistId, track);
    }
    setMenuSongId(null);
  };

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
      {songs.map((song) => (
        <div key={song.id} className="relative group">
          <button
            onClick={() => handlePlay(song)}
            disabled={loadingId === song.id}
            className="w-full flex flex-col items-center p-3 rounded-xl bg-card hover:bg-accent transition-all text-left"
          >
            <div className="relative w-full aspect-square rounded-lg overflow-hidden mb-3 bg-muted">
              {song.cover ? (
                <img src={`${song.cover}?param=200y200`} alt={song.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Disc3 className="h-8 w-8 text-muted-foreground/30" />
                </div>
              )}
              <div className={cn('absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity')}>
                {loadingId === song.id ? (
                  <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-white" />
                ) : (
                  <div className="h-12 w-12 rounded-full bg-primary flex items-center justify-center shadow-primary">
                    <svg className="h-6 w-6 text-white ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
                  </div>
                )}
              </div>
            </div>
            <p className="w-full truncate text-sm font-medium">{song.name}</p>
            <p className="w-full truncate text-xs text-muted-foreground">{song.artist}</p>
          </button>
          
          {/* 添加到播放列表按钮 */}
          {playlists && playlists.length > 0 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setMenuSongId(menuSongId === song.id ? null : song.id);
              }}
              className="absolute top-2 right-2 h-7 w-7 rounded-full bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/80"
            >
              <Plus className="h-4 w-4 text-white" />
            </button>
          )}
          
          {/* 播放列表菜单 */}
          {menuSongId === song.id && playlists && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenuSongId(null)} />
              <div className="absolute top-10 right-2 z-20 w-40 rounded-lg bg-card border border-border shadow-lg overflow-hidden">
                <p className="px-3 py-2 text-xs text-muted-foreground border-b border-border">添加到播放列表</p>
                {playlists.map((playlist) => (
                  <button
                    key={playlist.id}
                    onClick={() => handleAddToPlaylist(song, playlist.id)}
                    className="flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-accent truncate"
                  >
                    <Music2 className="h-4 w-4 flex-shrink-0" />
                    <span className="truncate">{playlist.name}</span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      ))}
    </div>
  );
}

/**
 * 本地音乐视图
 */
function LocalMusicView({ tracks, isLoading, onBack, playlists }: { tracks: Track[]; isLoading: boolean; onBack: () => void; playlists: Playlist[] }) {
  return (
    <>
      <ViewHeader title="本地音乐" subtitle={`${tracks.length} 首歌曲`} onBack={onBack} />
      <section className="mb-6"><DropZone /></section>
      {isLoading ? <LoadingState /> : <TrackList tracks={tracks} playlists={playlists} />}
    </>
  );
}

/**
 * 发现音乐视图
 */
function DiscoverView({ newSongs, onBack, playlists }: { newSongs: SearchResultItem[]; onBack: () => void; playlists: Playlist[] }) {
  return (
    <>
      <ViewHeader title="发现音乐" subtitle="新歌速递" onBack={onBack} />
      <NewSongsGrid songs={newSongs} playlists={playlists} />
    </>
  );
}

/**
 * 搜索视图
 */
function SearchView({ onBack, playlists }: { onBack: () => void; playlists: Playlist[] }) {
  const { keyword, total } = useSearchStore();
  return (
    <>
      <ViewHeader title="搜索结果" subtitle={keyword ? `"${keyword}" - ${total} 首` : '输入关键词搜索'} onBack={onBack} />
      <SearchResults playlists={playlists} />
    </>
  );
}

/**
 * 最近播放视图
 */
function RecentView({ tracks, onBack, playlists }: { tracks: Track[]; onBack: () => void; playlists: Playlist[] }) {
  const { clearHistory } = usePlayerStore();
  return (
    <>
      <ViewHeader title="最近播放" subtitle={`${tracks.length} 首歌曲`} onBack={onBack} />
      {tracks.length > 0 ? (
        <>
          <div className="flex justify-end mb-4">
            <button onClick={clearHistory} className="text-sm text-muted-foreground hover:text-destructive">
              清空历史
            </button>
          </div>
          <TrackList tracks={tracks} playlists={playlists} />
        </>
      ) : (
        <EmptyState icon={Clock} message="暂无播放历史" />
      )}
    </>
  );
}

/**
 * 我喜欢视图
 */
function FavoritesView({ onBack, playlists }: { onBack: () => void; playlists: Playlist[] }) {
  const { favorites, clearFavorites, setQueue } = usePlayerStore();
  
  const handlePlayAll = () => {
    if (favorites.length > 0) {
      setQueue(favorites, 0);
    }
  };

  return (
    <>
      <ViewHeader title="我喜欢" subtitle={`${favorites.length} 首歌曲`} onBack={onBack} />
      {favorites.length > 0 ? (
        <>
          <div className="flex gap-3 mb-6">
            <button onClick={handlePlayAll} className="btn-primary">
              <svg className="h-4 w-4 mr-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
              播放全部
            </button>
            <button onClick={clearFavorites} className="text-sm text-muted-foreground hover:text-destructive">
              清空收藏
            </button>
          </div>
          <TrackList tracks={favorites} playlists={playlists} />
        </>
      ) : (
        <EmptyState icon={Heart} message="还没有喜欢的歌曲" description="播放时点击爱心收藏" />
      )}
    </>
  );
}

/**
 * 播放列表视图
 */
function PlaylistView({ playlist, onBack }: { playlist: Playlist; onBack: () => void }) {
  const { setQueue } = usePlayerStore();
  
  const handlePlayAll = () => {
    if (playlist.tracks.length > 0) {
      setQueue(playlist.tracks, 0);
    }
  };

  return (
    <>
      <ViewHeader title={playlist.name} subtitle={`${playlist.tracks.length} 首歌曲`} onBack={onBack} />
      
      {playlist.tracks.length > 0 ? (
        <>
          <div className="flex gap-3 mb-6">
            <button onClick={handlePlayAll} className="btn-primary">
              <svg className="h-4 w-4 mr-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
              播放全部
            </button>
          </div>
          <TrackList tracks={playlist.tracks} />
        </>
      ) : (
        <EmptyState icon={Music2} message="播放列表为空" description="添加歌曲到此列表" />
      )}
    </>
  );
}

/**
 * 视图头部
 */
function ViewHeader({ title, subtitle, onBack }: { title: string; subtitle: string; onBack: () => void }) {
  return (
    <div className="flex items-center gap-4 mb-6">
      <button onClick={onBack} className="btn-icon h-10 w-10">
        <ChevronLeft className="h-5 w-5" />
      </button>
      <div>
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="text-sm text-muted-foreground">{subtitle}</p>
      </div>
    </div>
  );
}

/**
 * 空状态
 */
function EmptyState({ icon: Icon, message, description }: { icon: React.ElementType; message: string; description?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <Icon className="mb-4 h-12 w-12 text-muted-foreground/30" />
      <p className="text-muted-foreground">{message}</p>
      {description && <p className="text-sm text-muted-foreground/70">{description}</p>}
    </div>
  );
}

/**
 * 加载状态
 */
function LoadingState() {
  return (
    <div className="flex items-center justify-center py-16">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
    </div>
  );
}

/**
 * 快速开始卡片
 */
function QuickStartCard({ icon: Icon, title, description, onClick }: { icon: React.ElementType; title: string; description: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className={cn('flex items-start gap-4 rounded-xl border border-border bg-card p-4 text-left transition-all hover:border-primary/30 hover:bg-accent active:scale-[0.98]')}>
      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10">
        <Icon className="h-5 w-5 text-primary" />
      </div>
      <div>
        <h3 className="font-medium">{title}</h3>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
    </button>
  );
}
