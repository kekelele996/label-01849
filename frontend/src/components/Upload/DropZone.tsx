import { useCallback, useState } from 'react';
import { Upload, Music, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { useLibraryStore } from '@/stores/libraryStore';
import { usePlayerStore } from '@/stores/playerStore';
import { isAudioFile, SUPPORTED_EXTENSIONS } from '@/services/audioParser';
import { cn } from '@/utils/cn';

/**
 * 文件拖放上传区域组件
 * 支持拖放和点击选择文件
 */
export function DropZone() {
  const [isDragging, setIsDragging] = useState(false);
  const { importFiles, isImporting, error } = useLibraryStore();
  const { setQueue } = usePlayerStore();
  const [importResult, setImportResult] = useState<{ count: number } | null>(null);

  // 处理文件
  const handleFiles = useCallback(async (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    const audioFiles = fileArray.filter(isAudioFile);
    
    if (audioFiles.length === 0) {
      return;
    }

    const tracks = await importFiles(audioFiles);
    
    if (tracks.length > 0) {
      setImportResult({ count: tracks.length });
      // 自动开始播放
      setQueue(tracks, 0);
      
      // 3秒后清除结果提示
      setTimeout(() => setImportResult(null), 3000);
    }
  }, [importFiles, setQueue]);

  // 拖拽事件处理
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFiles(files);
    }
  }, [handleFiles]);

  // 点击选择文件
  const handleClick = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.multiple = true;
    input.accept = SUPPORTED_EXTENSIONS.join(',');
    
    input.onchange = (e) => {
      const files = (e.target as HTMLInputElement).files;
      if (files && files.length > 0) {
        handleFiles(files);
      }
    };
    
    input.click();
  }, [handleFiles]);

  return (
    <div
      onClick={handleClick}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        'flex flex-col items-center justify-center',
        'rounded-2xl border-2 border-dashed',
        'p-8 lg:p-12',
        'transition-all duration-300 ease-out',
        'cursor-pointer select-none',
        isDragging
          ? 'border-primary bg-primary/10 scale-[1.02]'
          : 'border-border bg-muted/30 hover:border-primary/50 hover:bg-muted/50',
        isImporting && 'pointer-events-none'
      )}
    >
      {/* 图标 */}
      <div 
        className={cn(
          'mb-4 flex h-16 w-16 items-center justify-center rounded-full',
          'transition-all duration-300',
          isDragging 
            ? 'bg-primary scale-110' 
            : 'bg-primary/10',
          isImporting && 'animate-pulse'
        )}
      >
        {isImporting ? (
          <Loader2 className="h-8 w-8 text-primary animate-spin" />
        ) : importResult ? (
          <CheckCircle className="h-8 w-8 text-success" />
        ) : error ? (
          <AlertCircle className="h-8 w-8 text-destructive" />
        ) : isDragging ? (
          <Music className="h-8 w-8 text-primary-foreground" />
        ) : (
          <Upload className="h-8 w-8 text-primary" />
        )}
      </div>

      {/* 文字提示 */}
      <p className="mb-2 text-lg font-medium">
        {isImporting
          ? '正在导入...'
          : importResult
            ? `成功导入 ${importResult.count} 首歌曲`
            : error
              ? error
              : isDragging
                ? '松开以添加音乐'
                : '拖放音乐文件到此处'}
      </p>
      
      <p className="mb-4 text-sm text-muted-foreground">
        {isImporting
          ? '正在解析音频元数据'
          : importResult
            ? '已自动开始播放'
            : '或点击选择文件上传'}
      </p>

      {/* 上传按钮 */}
      {!isImporting && !importResult && !error && (
        <button
          className={cn(
            'rounded-full px-6 py-2 text-sm font-medium',
            'transition-all duration-200',
            isDragging
              ? 'bg-primary text-primary-foreground'
              : 'bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground'
          )}
        >
          选择文件
        </button>
      )}

      {/* 支持格式提示 */}
      <p className="mt-4 text-xs text-muted-foreground">
        支持 MP3、WAV、FLAC、OGG、AAC、M4A 格式
      </p>
    </div>
  );
}
