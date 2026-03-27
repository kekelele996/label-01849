import { useEffect, useState } from 'react';
import { Layout } from '@/components/Layout';
import { AudioProvider } from '@/components/Player/AudioProvider';
import { LyricsPanel } from '@/components/Lyrics/LyricsPanel';
import { LyricsUpload } from '@/components/Lyrics/LyricsUpload';
import { useThemeStore } from '@/stores/themeStore';

function App() {
  const { theme } = useThemeStore();
  const [showLyricsUpload, setShowLyricsUpload] = useState(false);

  // 应用主题
  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');

    if (theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
      root.classList.add(systemTheme);
    } else {
      root.classList.add(theme);
    }
  }, [theme]);

  return (
    <AudioProvider>
      <Layout />
      <LyricsPanel onUploadClick={() => setShowLyricsUpload(true)} />
      <LyricsUpload 
        isOpen={showLyricsUpload} 
        onClose={() => setShowLyricsUpload(false)} 
      />
    </AudioProvider>
  );
}

export default App;
