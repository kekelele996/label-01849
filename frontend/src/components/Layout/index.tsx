import { useState, useCallback } from 'react';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { MainContent } from './MainContent';
import { PlayerBar } from './PlayerBar';
import { MobileNav } from './MobileNav';
import { useSearchStore } from '@/stores/searchStore';

export type NavView = 'home' | 'discover' | 'local' | 'search' | 'recent' | 'favorites' | string;

/**
 * 应用主布局组件
 * 采用经典的音乐播放器布局
 */
export function Layout() {
  const [currentView, setCurrentView] = useState<NavView>('home');
  const { clearResults } = useSearchStore();

  const handleNavigate = useCallback((view: NavView) => {
    // 如果离开搜索页面，清除搜索状态
    if (currentView === 'search' && view !== 'search') {
      clearResults();
    }
    setCurrentView(view);
  }, [currentView, clearResults]);

  return (
    <div className="flex h-screen flex-col bg-background">
      {/* 顶部导航 */}
      <Header />
      
      {/* 主体内容区 */}
      <div className="flex flex-1 overflow-hidden">
        {/* 左侧边栏 - 桌面端 */}
        <Sidebar currentView={currentView} onNavigate={handleNavigate} />
        
        {/* 主内容区 */}
        <MainContent currentView={currentView} onNavigate={handleNavigate} />
      </div>
      
      {/* 底部播放控制栏 */}
      <PlayerBar />

      {/* 移动端底部导航 */}
      <MobileNav currentView={currentView} onNavigate={handleNavigate} />
    </div>
  );
}
