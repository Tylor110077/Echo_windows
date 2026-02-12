import { useMemo } from 'react';
import { renderMarkdown } from '../utils/markdown';

interface MarkdownRendererProps {
  content: string;
  isStreaming?: boolean;
  className?: string;
}

/**
 * Markdown 渲染器组件
 * 
 * 特性：
 * - 支持完整的 Markdown 语法
 * - 代码高亮
 * - 表格支持
 * - 脚注支持
 * - 处理流式传输的不完整 Markdown
 * - 流式输出时显示跟随文字的闪烁光标
 */
export function MarkdownRenderer({ 
  content, 
  isStreaming = false,
  className = '' 
}: MarkdownRendererProps) {
  // 使用 useMemo 优化性能，避免不必要的重新渲染
  const html = useMemo(() => {
    return renderMarkdown(content, isStreaming);
  }, [content, isStreaming]);

  return (
    <div className={`markdown-content ${className}`} style={{ position: 'relative', display: 'inline', color: '#e8f5e3' }}>
      <span dangerouslySetInnerHTML={{ __html: html }} />
      {isStreaming && (
        <span
          className="streaming-cursor"
          style={{
            display: 'inline-block',
            width: '2px',
            height: '1.2em',
            marginLeft: '2px',
            background: '#22c55e',
            verticalAlign: 'text-bottom',
            boxShadow: '0 0 10px rgba(34, 197, 94, 0.6), 0 0 5px rgba(34, 197, 94, 0.4)',
            animation: 'cursor-blink 1s ease-in-out infinite'
          }}
        />
      )}
      <style>{`
        @keyframes cursor-blink {
          0%, 49% {
            opacity: 1;
          }
          50%, 100% {
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}
