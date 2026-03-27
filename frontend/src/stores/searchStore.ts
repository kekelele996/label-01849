import { create } from 'zustand';
import type { SearchResultItem } from '@/types';
import { searchSongs, getHotSearch, getNewSongs } from '@/services/musicApi';

/**
 * 搜索状态管理
 */

interface SearchState {
  // 搜索关键词
  keyword: string;
  
  // 搜索结果
  results: SearchResultItem[];
  total: number;
  hasMore: boolean;
  
  // 分页
  page: number;
  
  // 状态
  isSearching: boolean;
  error: string | null;
  
  // 热门搜索
  hotSearches: string[];
  
  // 推荐歌曲
  newSongs: SearchResultItem[];
}

interface SearchActions {
  // 搜索
  setKeyword: (keyword: string) => void;
  search: (keyword?: string) => Promise<void>;
  loadMore: () => Promise<void>;
  clearResults: () => void;
  
  // 热门搜索
  fetchHotSearch: () => Promise<void>;
  
  // 推荐
  fetchNewSongs: () => Promise<void>;
}

type SearchStore = SearchState & SearchActions;

export const useSearchStore = create<SearchStore>()((set, get) => ({
  // 初始状态
  keyword: '',
  results: [],
  total: 0,
  hasMore: false,
  page: 1,
  isSearching: false,
  error: null,
  hotSearches: [],
  newSongs: [],

  // 设置关键词
  setKeyword: (keyword) => set({ keyword }),

  // 执行搜索
  search: async (keyword) => {
    const searchKeyword = keyword ?? get().keyword;
    if (!searchKeyword.trim()) {
      set({ results: [], total: 0, hasMore: false, page: 1 });
      return;
    }

    set({ isSearching: true, error: null, keyword: searchKeyword, page: 1 });

    try {
      const result = await searchSongs(searchKeyword, 1);
      set({
        results: result.items,
        total: result.total,
        hasMore: result.hasMore,
        isSearching: false,
      });
    } catch (error) {
      console.error('Search failed:', error);
      set({ error: '搜索失败，请稍后重试', isSearching: false });
    }
  },

  // 加载更多
  loadMore: async () => {
    const { keyword, page, hasMore, isSearching } = get();
    if (!hasMore || isSearching) return;

    set({ isSearching: true });

    try {
      const nextPage = page + 1;
      const result = await searchSongs(keyword, nextPage);
      
      set(state => ({
        results: [...state.results, ...result.items],
        hasMore: result.hasMore,
        page: nextPage,
        isSearching: false,
      }));
    } catch (error) {
      console.error('Load more failed:', error);
      set({ error: '加载失败', isSearching: false });
    }
  },

  // 清空结果
  clearResults: () => set({
    results: [],
    total: 0,
    hasMore: false,
    page: 1,
    keyword: '',
  }),

  // 获取热门搜索
  fetchHotSearch: async () => {
    try {
      const hotSearches = await getHotSearch();
      set({ hotSearches });
    } catch (error) {
      console.error('Fetch hot search failed:', error);
    }
  },

  // 获取推荐新歌
  fetchNewSongs: async () => {
    try {
      const newSongs = await getNewSongs();
      set({ newSongs });
    } catch (error) {
      console.error('Fetch new songs failed:', error);
    }
  },
}));
