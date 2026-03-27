import { useState, useCallback, useEffect, useRef } from 'react';
import { Search, Moon, Sun, Music2, X, Loader2 } from 'lucide-react';
import { useThemeStore } from '@/stores/themeStore';
import { useSearchStore } from '@/stores/searchStore';
import { cn } from '@/utils/cn';

/**
 * 顶部导航栏组件
 * 包含: Logo、搜索框、主题切换
 */
export function Header() {
  const { theme, toggleTheme } = useThemeStore();
  const { keyword, setKeyword, search, isSearching, hotSearches, fetchHotSearch } = useSearchStore();
  const [inputValue, setInputValue] = useState(keyword);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const isDark = theme === 'dark';

  // 加载热门搜索
  useEffect(() => {
    fetchHotSearch();
  }, [fetchHotSearch]);

  // 同步外部关键词
  useEffect(() => {
    setInputValue(keyword);
  }, [keyword]);

  // 处理搜索
  const handleSearch = useCallback((e?: React.FormEvent) => {
    e?.preventDefault();
    if (inputValue.trim()) {
      search(inputValue.trim());
      setShowSuggestions(false);
    }
  }, [inputValue, search]);

  // 处理快捷搜索
  const handleQuickSearch = useCallback((term: string) => {
    setInputValue(term);
    search(term);
    setShowSuggestions(false);
  }, [search]);

  // 清空搜索
  const handleClear = useCallback(() => {
    setInputValue('');
    setKeyword('');
    inputRef.current?.focus();
  }, [setKeyword]);

  return (
    <header className="flex h-14 items-center justify-between border-b border-border bg-card/95 backdrop-blur-xl px-4 lg:px-6">
      {/* Logo */}
      <div className="flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-primary/70">
          <Music2 className="h-5 w-5 text-primary-foreground" />
        </div>
        <span className="hidden text-lg font-bold sm:inline-block">
          MelodyFlow
        </span>
      </div>

      {/* 搜索框 */}
      <div className="flex flex-1 justify-center px-4 lg:px-8">
        <div className="relative w-full max-w-md">
          <form onSubmit={handleSearch}>
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
              placeholder="搜索歌曲、艺术家..."
              className={cn(
                'w-full rounded-full border-0 bg-muted py-2 pl-10 pr-10',
                'text-sm placeholder:text-muted-foreground',
                'focus:outline-none focus:ring-2 focus:ring-primary/50',
                'transition-all duration-200'
              )}
            />
            
            {/* 清空/加载状态 */}
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              {isSearching ? (
                <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
              ) : inputValue && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </form>

          {/* 搜索建议/热门搜索 */}
          {showSuggestions && hotSearches.length > 0 && !keyword && (
            <div className="absolute top-full left-0 right-0 mt-2 rounded-xl bg-card border border-border shadow-lg overflow-hidden z-50">
              <div className="p-3">
                <p className="text-xs text-muted-foreground mb-2">热门搜索</p>
                <div className="flex flex-wrap gap-2">
                  {hotSearches.map((term, i) => (
                    <button
                      key={i}
                      onClick={() => handleQuickSearch(term)}
                      className={cn(
                        'px-3 py-1 rounded-full text-xs',
                        'bg-muted hover:bg-primary/10 hover:text-primary',
                        'transition-colors'
                      )}
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 右侧操作区 */}
      <div className="flex items-center gap-2">
        {/* 主题切换按钮 */}
        <button
          onClick={toggleTheme}
          className={cn(
            'flex h-9 w-9 items-center justify-center rounded-full',
            'hover:bg-accent transition-colors duration-200'
          )}
          aria-label="切换主题"
        >
          {isDark ? (
            <Sun className="h-5 w-5" />
          ) : (
            <Moon className="h-5 w-5" />
          )}
        </button>
      </div>
    </header>
  );
}
