import React, { useState, useRef } from 'react';
import { Upload, X, FileText } from 'lucide-react';
import { usePlayerStore } from '@/stores/playerStore';
import { useLyricsStore } from '@/stores/lyricsStore';
import { parseLRC } from '@/utils/lrcParser';
import { cn } from '@/utils/cn';

interface LyricsUploadProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LyricsUpload: React.FC<LyricsUploadProps> = ({ isOpen, onClose }) => {
  const { currentTrack } = usePlayerStore();
  const { setLyrics } = useLyricsStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState(false);

  // 处理文件上传
  const handleFileUpload = (file: File) => {
    setUploadError(null);
    setUploadSuccess(false);

    // 检查文件类型
    if (file.type !== 'text/plain' && !file.name.endsWith('.lrc')) {
      setUploadError('请上传 .lrc 或 .txt 格式的歌词文件');
      return;
    }

    // 读取文件内容
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const parsedLyrics = parseLRC(content);

        if (parsedLyrics.lines.length === 0) {
          setUploadError('无法解析歌词文件，请检查格式是否正确');
          return;
        }

        // 将解析后的歌词保存到 store
        if (currentTrack) {
          setLyrics(currentTrack.id, parsedLyrics);
          setUploadSuccess(true);
          
          // 延迟关闭
          setTimeout(() => {
            onClose();
            setUploadSuccess(false);
          }, 1500);
        }
      } catch (error) {
        setUploadError('解析歌词文件时出错');
        console.error('LRC parsing error:', error);
      }
    };

    reader.onerror = () => {
      setUploadError('读取文件时出错');
    };

    reader.readAsText(file);
  };

  // 处理拖放事件
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileUpload(files[0]);
    }
  };

  // 处理文件选择
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileUpload(files[0]);
    }
    // 重置 input，允许重复上传同一个文件
    e.target.value = '';
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* 背景遮罩 */}
      <div 
        className="absolute inset-0 bg-black/60"
        onClick={onClose}
      />
      
      {/* 上传面板 */}
      <div className={cn(
        "relative w-full max-w-md mx-4 bg-background rounded-2xl",
        "shadow-2xl border border-border overflow-hidden"
      )}>
        {/* 头部 */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h3 className="text-lg font-semibold">上传歌词</h3>
          <button
            onClick={onClose}
            className="btn-icon h-9 w-9 text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        
        {/* 内容 */}
        <div className="p-6">
          {currentTrack ? (
            <>
              {/* 当前曲目信息 */}
              <div className="mb-4 p-4 bg-muted rounded-lg">
                <p className="text-sm font-medium truncate">
                  {currentTrack.metadata.title}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {currentTrack.metadata.artist}
                </p>
              </div>

              {/* 拖放区域 */}
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={cn(
                  "relative flex flex-col items-center justify-center p-8",
                  "border-2 border-dashed rounded-xl cursor-pointer",
                  "transition-all duration-300",
                  isDragging
                    ? "border-primary bg-primary/10"
                    : "border-border hover:border-primary/50 hover:bg-muted/50"
                )}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".lrc,.txt"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                
                {uploadSuccess ? (
                  <div className="text-center">
                    <div className="w-12 h-12 rounded-full bg-green-500/20 text-green-500 flex items-center justify-center mb-3">
                      <FileText className="h-6 w-6" />
                    </div>
                    <p className="text-sm font-medium text-green-500">歌词上传成功！</p>
                  </div>
                ) : (
                  <>
                    <Upload className="w-12 h-12 text-muted-foreground mb-3" />
                    <p className="text-sm font-medium mb-1">
                      {isDragging ? "释放以上传文件" : "点击或拖放上传"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      支持 .lrc 或 .txt 格式
                    </p>
                  </>
                )}
              </div>

              {/* 错误提示 */}
              {uploadError && (
                <p className="mt-4 text-sm text-destructive text-center">
                  {uploadError}
                </p>
              )}

              {/* LRC 格式说明 */}
              <div className="mt-4 p-4 bg-muted/50 rounded-lg">
                <p className="text-xs font-medium text-muted-foreground mb-2">
                  LRC 格式示例：
                </p>
                <code className="text-xs text-foreground/70 block">
                  [00:00.000] 歌词内容
                </code>
                <code className="text-xs text-foreground/70 block">
                  [00:05.123] 支持毫秒级精度
                </code>
              </div>
            </>
          ) : (
            <div className="text-center py-8">
              <p className="text-muted-foreground">
                请先选择一首歌曲
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
