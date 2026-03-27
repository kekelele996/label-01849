import { useEffect, useRef, useState } from 'react';
import { usePlayerStore } from '@/stores/playerStore';
import { cn } from '@/utils/cn';

interface VisualizerProps {
  className?: string;
  barCount?: number;
}

/**
 * 音乐可视化组件
 * 简化版：使用随机数据模拟音频波形
 */
export function Visualizer({ className, barCount = 32 }: VisualizerProps) {
  const { isPlaying } = usePlayerStore();
  const [bars, setBars] = useState<number[]>(Array(barCount).fill(0.1));
  const animationRef = useRef<number>();

  useEffect(() => {
    if (!isPlaying) {
      // 停止时，条形归零
      setBars(Array(barCount).fill(0.1));
      return;
    }

    // 模拟音频数据
    const animate = () => {
      setBars(prev => prev.map(() => 
        0.1 + Math.random() * 0.9
      ));
      animationRef.current = requestAnimationFrame(animate);
    };

    // 降低更新频率以优化性能
    const interval = setInterval(() => {
      animate();
    }, 100);

    return () => {
      clearInterval(interval);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isPlaying, barCount]);

  return (
    <div className={cn('flex items-end justify-center gap-[2px] h-16', className)}>
      {bars.map((height, i) => (
        <div
          key={i}
          className="w-1 bg-primary/80 rounded-full transition-all duration-100"
          style={{
            height: `${height * 100}%`,
            opacity: isPlaying ? 0.8 : 0.3,
          }}
        />
      ))}
    </div>
  );
}

/**
 * 迷你音波指示器
 */
export function MiniEqualizer({ className }: { className?: string }) {
  const { isPlaying } = usePlayerStore();

  if (!isPlaying) return null;

  return (
    <div className={cn('flex items-end gap-0.5 h-4', className)}>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="w-0.5 bg-primary rounded-full animate-equalizer"
          style={{ 
            animationDelay: `${i * 0.15}s`,
            height: '100%'
          }}
        />
      ))}
    </div>
  );
}
