import { useState, useEffect } from 'react';
import { 
  Home, 
  ListMusic, 
  Clock, 
  Heart, 
  Plus, 
  FolderOpen,
  Globe,
  MoreHorizontal,
  Edit2,
  Trash2,
  Music2,
} from 'lucide-react';
import { useLibraryStore } from '@/stores/libraryStore';
import { usePlayerStore } from '@/stores/playerStore';
import { useSearchStore } from '@/stores/searchStore';
import type { Playlist } from '@/types';
import { cn } from '@/utils/cn';

type NavView = 'home' | 'discover' | 'local' | 'recent' | 'favorites' | string;

interface SidebarProps {
  currentView: NavView;
  onNavigate: (view: NavView) => void;
}

/**
 * 左侧边栏组件
 */
export function Sidebar({ currentView, onNavigate }: SidebarProps) {
  const { playlists, createPlaylist, deletePlaylist, updatePlaylist, initialize } = useLibraryStore();
  const { history } = usePlayerStore();
  const { clearResults } = useSearchStore();
  const [isCreating, setIsCreating] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

  // 初始化
  useEffect(() => {
    initialize();
  }, [initialize]);

  // 处理导航，同时清除搜索状态
  const handleNavigate = (view: NavView) => {
    // 清除搜索状态
    if (currentView === 'search' || view !== 'search') {
      clearResults();
    }
    onNavigate(view);
  };

  // 创建播放列表
  const handleCreate = async () => {
    if (!newPlaylistName.trim()) return;
    await createPlaylist(newPlaylistName.trim());
    setNewPlaylistName('');
    setIsCreating(false);
  };

  // 重命名播放列表
  const handleRename = async (id: string) => {
    if (!editingName.trim()) return;
    await updatePlaylist(id, { name: editingName.trim() });
    setEditingId(null);
    setEditingName('');
  };

  return (
    <aside className="hidden w-60 flex-shrink-0 border-r border-border bg-card lg:block">
      <nav className="flex h-full flex-col p-4">
        {/* 主导航 */}
        <div className="space-y-1">
          <NavButton 
            icon={Home} 
            label="首页" 
            active={currentView === 'home'}
            onClick={() => handleNavigate('home')}
          />
          <NavButton 
            icon={Globe} 
            label="发现音乐" 
            active={currentView === 'discover'}
            onClick={() => handleNavigate('discover')}
          />
          <NavButton 
            icon={FolderOpen} 
            label="本地音乐" 
            active={currentView === 'local'}
            onClick={() => handleNavigate('local')}
          />
        </div>

        {/* 分隔线 */}
        <div className="my-4 h-px bg-border" />

        {/* 音乐库 */}
        <div className="space-y-1">
          <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            音乐库
          </p>
          <NavButton 
            icon={Clock} 
            label="最近播放" 
            badge={history.length > 0 ? String(history.length) : undefined}
            active={currentView === 'recent'}
            onClick={() => handleNavigate('recent')}
          />
          <NavButton 
            icon={Heart} 
            label="我喜欢" 
            active={currentView === 'favorites'}
            onClick={() => handleNavigate('favorites')}
          />
        </div>

        {/* 分隔线 */}
        <div className="my-4 h-px bg-border" />

        {/* 播放列表 */}
        <div className="flex-1 overflow-hidden flex flex-col">
          <div className="mb-2 flex items-center justify-between px-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              播放列表
            </p>
            <button
              onClick={() => setIsCreating(true)}
              className="flex h-6 w-6 items-center justify-center rounded hover:bg-accent transition-colors"
              aria-label="创建播放列表"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          {/* 创建输入框 */}
          {isCreating && (
            <div className="px-3 mb-2">
              <input
                autoFocus
                type="text"
                value={newPlaylistName}
                onChange={(e) => setNewPlaylistName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleCreate();
                  if (e.key === 'Escape') setIsCreating(false);
                }}
                onBlur={() => {
                  if (!newPlaylistName.trim()) setIsCreating(false);
                }}
                placeholder="输入列表名称..."
                className={cn(
                  'w-full px-3 py-1.5 rounded-lg text-sm',
                  'bg-muted border-0',
                  'focus:outline-none focus:ring-2 focus:ring-primary/50'
                )}
              />
            </div>
          )}
          
          {/* 播放列表 */}
          <div className="flex-1 overflow-y-auto space-y-0.5 no-scrollbar">
            {playlists.length === 0 && !isCreating ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <ListMusic className="mb-2 h-8 w-8 text-muted-foreground/50" />
                <p className="text-sm text-muted-foreground">
                  暂无播放列表
                </p>
                <p className="text-xs text-muted-foreground/70">
                  点击 + 创建新列表
                </p>
              </div>
            ) : (
              playlists.map((playlist) => (
                <PlaylistItem
                  key={playlist.id}
                  playlist={playlist}
                  isActive={currentView === `playlist-${playlist.id}`}
                  isEditing={editingId === playlist.id}
                  editingName={editingName}
                  onSelect={() => handleNavigate(`playlist-${playlist.id}`)}
                  onStartEdit={() => {
                    setEditingId(playlist.id);
                    setEditingName(playlist.name);
                  }}
                  onEditChange={setEditingName}
                  onSaveEdit={() => handleRename(playlist.id)}
                  onCancelEdit={() => setEditingId(null)}
                  onDelete={() => deletePlaylist(playlist.id)}
                />
              ))
            )}
          </div>
        </div>
      </nav>
    </aside>
  );
}

/**
 * 导航按钮
 */
function NavButton({ 
  icon: Icon, 
  label, 
  badge,
  active,
  onClick,
}: { 
  icon: React.ElementType;
  label: string;
  badge?: string;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm',
        'transition-colors duration-200',
        active
          ? 'bg-primary/10 text-primary font-medium'
          : 'text-muted-foreground hover:bg-accent hover:text-foreground'
      )}
    >
      <div className="flex items-center gap-3">
        <Icon className="h-5 w-5" />
        <span>{label}</span>
      </div>
      {badge && (
        <span className="text-xs bg-muted px-1.5 py-0.5 rounded">
          {badge}
        </span>
      )}
    </button>
  );
}

/**
 * 播放列表项
 */
function PlaylistItem({
  playlist,
  isActive,
  isEditing,
  editingName,
  onSelect,
  onStartEdit,
  onEditChange,
  onSaveEdit,
  onCancelEdit,
  onDelete,
}: {
  playlist: Playlist;
  isActive: boolean;
  isEditing: boolean;
  editingName: string;
  onSelect: () => void;
  onStartEdit: () => void;
  onEditChange: (name: string) => void;
  onSaveEdit: () => void;
  onCancelEdit: () => void;
  onDelete: () => void;
}) {
  const [showMenu, setShowMenu] = useState(false);

  if (isEditing) {
    return (
      <div className="px-3 py-1">
        <input
          autoFocus
          type="text"
          value={editingName}
          onChange={(e) => onEditChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') onSaveEdit();
            if (e.key === 'Escape') onCancelEdit();
          }}
          onBlur={onSaveEdit}
          className={cn(
            'w-full px-3 py-1.5 rounded-lg text-sm',
            'bg-muted border-0',
            'focus:outline-none focus:ring-2 focus:ring-primary/50'
          )}
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        'group flex items-center justify-between px-3 py-2 rounded-lg cursor-pointer',
        'transition-colors duration-150',
        isActive
          ? 'bg-primary/10 text-primary'
          : 'text-muted-foreground hover:bg-accent hover:text-foreground'
      )}
      onClick={onSelect}
    >
      <div className="flex items-center gap-3 min-w-0">
        <Music2 className="h-4 w-4 flex-shrink-0" />
        <span className="truncate text-sm">{playlist.name}</span>
        <span className="text-xs text-muted-foreground/70">
          {playlist.tracks.length}
        </span>
      </div>
      
      {/* 更多操作 */}
      <div className="relative">
        <button
          onClick={(e) => {
            e.stopPropagation();
            setShowMenu(!showMenu);
          }}
          className="opacity-0 group-hover:opacity-100 btn-icon h-6 w-6"
        >
          <MoreHorizontal className="h-4 w-4" />
        </button>

        {showMenu && (
          <>
            <div 
              className="fixed inset-0 z-10" 
              onClick={() => setShowMenu(false)} 
            />
            <div className="absolute right-0 top-full mt-1 z-20 w-32 rounded-lg bg-card border border-border shadow-lg overflow-hidden">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onStartEdit();
                  setShowMenu(false);
                }}
                className="flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-accent"
              >
                <Edit2 className="h-4 w-4" />
                重命名
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete();
                  setShowMenu(false);
                }}
                className="flex w-full items-center gap-2 px-3 py-2 text-sm text-destructive hover:bg-destructive/10"
              >
                <Trash2 className="h-4 w-4" />
                删除
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Sidebar;
