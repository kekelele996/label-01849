import { Home, Search, FolderOpen, ListMusic, User } from 'lucide-react';
import type { NavView } from './index';
import { cn } from '@/utils/cn';

interface MobileNavProps {
  currentView: NavView;
  onNavigate: (view: NavView) => void;
}

/**
 * 移动端底部导航栏
 */
export function MobileNav({ currentView, onNavigate }: MobileNavProps) {
  const navItems = [
    { icon: Home, label: '首页', view: 'home' as NavView },
    { icon: Search, label: '发现', view: 'discover' as NavView },
    { icon: FolderOpen, label: '本地', view: 'local' as NavView },
    { icon: ListMusic, label: '歌单', view: 'playlists' as NavView },
    { icon: User, label: '我的', view: 'profile' as NavView },
  ];

  return (
    <nav className="lg:hidden fixed bottom-20 left-0 right-0 bg-card border-t border-border safe-area-pb">
      <div className="flex items-center justify-around py-2">
        {navItems.map(({ icon: Icon, label, view }) => {
          const isActive = currentView === view || 
            (view === 'home' && currentView === 'home') ||
            (view === 'playlists' && currentView.startsWith('playlist-'));
          
          return (
            <button
              key={view}
              onClick={() => onNavigate(view)}
              className={cn(
                'flex flex-col items-center gap-1 px-3 py-1',
                'transition-colors duration-200',
                isActive ? 'text-primary' : 'text-muted-foreground'
              )}
            >
              <Icon className="h-5 w-5" />
              <span className="text-[10px]">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
