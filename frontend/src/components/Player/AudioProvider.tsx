import { useEffect, useRef } from 'react';
import { usePlayerStore } from '@/stores/playerStore';

/**
 * 音频提供者组件
 * 创建并管理全局 Audio 元素，绑定播放器状态
 */
export function AudioProvider({ children }: { children: React.ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  
  const {
    setAudioRef,
    setCurrentTime,
    setDuration,
    volume,
    isMuted,
    playMode,
    playNext,
  } = usePlayerStore();

  // 初始化 Audio 元素
  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'metadata';
    audioRef.current = audio;
    setAudioRef(audio);

    // 清理
    return () => {
      audio.pause();
      audio.src = '';
      setAudioRef(null);
    };
  }, [setAudioRef]);

  // 绑定音频事件
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    // 时间更新
    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
    };

    // 加载元数据
    const handleLoadedMetadata = () => {
      setDuration(audio.duration);
    };

    // 播放结束
    const handleEnded = () => {
      if (playMode === 'repeat') {
        // 单曲循环
        audio.currentTime = 0;
        audio.play().catch(console.error);
      } else {
        // 播放下一曲
        playNext();
      }
    };

    // 错误处理
    const handleError = (e: Event) => {
      console.error('Audio error:', e);
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
    };
  }, [setCurrentTime, setDuration, playMode, playNext]);

  // 同步音量
  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.volume = volume;
      audio.muted = isMuted;
    }
  }, [volume, isMuted]);

  return <>{children}</>;
}
