import { useState, useEffect, useCallback } from 'react';
import { Timer, X } from 'lucide-react';
import { usePlayerStore } from '@/stores/playerStore';
import { cn } from '@/utils/cn';

interface SleepTimerProps {
  isOpen: boolean;
  onClose: () => void;
}

const TIMER_OPTIONS = [
  { label: '15 分钟', minutes: 15 },
  { label: '30 分钟', minutes: 30 },
  { label: '45 分钟', minutes: 45 },
  { label: '60 分钟', minutes: 60 },
  { label: '90 分钟', minutes: 90 },
];

/**
 * 睡眠定时器组件
 */
export function SleepTimer({ isOpen, onClose }: SleepTimerProps) {
  const { pause } = usePlayerStore();
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);

  // 设置定时器
  const setTimer = useCallback((minutes: number) => {
    setRemainingSeconds(minutes * 60);
    onClose();
  }, [onClose]);

  // 取消定时器
  const cancelTimer = useCallback(() => {
    setRemainingSeconds(null);
  }, []);

  // 倒计时逻辑
  useEffect(() => {
    if (remainingSeconds === null || remainingSeconds <= 0) return;

    const interval = setInterval(() => {
      setRemainingSeconds(prev => {
        if (prev === null || prev <= 1) {
          // 时间到，暂停播放
          pause();
          return null;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [remainingSeconds, pause]);

  // 格式化剩余时间
  const formatRemaining = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!isOpen) return null;

  return (
    <>
      {/* 背景遮罩 */}
      <div 
        className="fixed inset-0 bg-black/50 z-40"
        onClick={onClose}
      />
      
      {/* 弹窗 */}
      <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 w-72 rounded-2xl bg-card border border-border shadow-xl overflow-hidden animate-slide-up">
        {/* 标题 */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <div className="flex items-center gap-2">
            <Timer className="h-5 w-5 text-primary" />
            <span className="font-medium">睡眠定时</span>
          </div>
          <button onClick={onClose} className="btn-icon h-8 w-8">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 当前状态 */}
        {remainingSeconds !== null && (
          <div className="px-4 py-3 bg-primary/10 flex items-center justify-between">
            <span className="text-sm">
              剩余 <span className="font-mono font-bold text-primary">{formatRemaining(remainingSeconds)}</span>
            </span>
            <button
              onClick={cancelTimer}
              className="text-sm text-destructive hover:underline"
            >
              取消
            </button>
          </div>
        )}

        {/* 选项列表 */}
        <div className="p-2">
          {TIMER_OPTIONS.map((option) => (
            <button
              key={option.minutes}
              onClick={() => setTimer(option.minutes)}
              className={cn(
                'w-full px-4 py-2.5 rounded-lg text-left text-sm',
                'hover:bg-accent transition-colors'
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

/**
 * 睡眠定时器状态显示
 */
export function useSleepTimer() {
  const [isOpen, setIsOpen] = useState(false);

  return {
    isOpen,
    open: () => setIsOpen(true),
    close: () => setIsOpen(false),
    toggle: () => setIsOpen(prev => !prev),
  };
}
