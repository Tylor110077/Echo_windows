import MarkdownIt from 'markdown-it';
import highlightjs from 'markdown-it-highlightjs';
import footnote from 'markdown-it-footnote';
import 'highlight.js/styles/github-dark.css';

/**
 * 配置 Markdown 渲染器
 * 
 * 特性：
 * - 支持 HTML 标签
 * - 自动链接识别
 * - 表格支持
 * - 代码高亮
 * - 脚注支持
 * - 处理不完整的 Markdown（流式传输）
 */
export const createMarkdownRenderer = () => {
  const md = new MarkdownIt({
    html: true,        // 启用 HTML 标签
    linkify: true,     // 自动识别链接
    typographer: true, // 启用智能引号和其他排版替换
    breaks: true,      // 将换行符转换为 <br>
  });

  // 添加代码高亮插件
  md.use(highlightjs, {
    auto: true,
    code: true,
  });

  // 添加脚注插件
  md.use(footnote);

  return md;
};

/**
 * 渲染 Markdown 文本为 HTML
 * 
 * 处理流式传输的不完整 Markdown：
 * - 检测不完整的代码块
 * - 检测不完整的表格
 * - 安全地渲染部分内容
 * 
 * @param text - Markdown 文本
 * @param isStreaming - 是否正在流式传输
 * @returns HTML 字符串
 */
export const renderMarkdown = (text: string, isStreaming: boolean = false): string => {
  if (!text) return '';

  const md = createMarkdownRenderer();

  // 如果正在流式传输，需要处理不完整的 Markdown
  if (isStreaming) {
    return renderStreamingMarkdown(md, text);
  }

  // 完整的 Markdown 渲染
  return md.render(text);
};

/**
 * 处理流式传输的不完整 Markdown
 * 
 * 策略：
 * 1. 检测不完整的代码块（```）
 * 2. 检测不完整的表格
 * 3. 临时补全不完整的结构
 * 4. 渲染并返回
 */
const renderStreamingMarkdown = (md: MarkdownIt, text: string): string => {
  let processedText = text;
  
  // 检测不完整的代码块
  const codeBlockMatches = text.match(/```/g);
  const hasUnclosedCodeBlock = codeBlockMatches && codeBlockMatches.length % 2 !== 0;
  
  if (hasUnclosedCodeBlock) {
    // 临时关闭代码块以便渲染
    processedText += '\n```';
  }

  // 检测不完整的表格行
  const lines = processedText.split('\n');
  const lastLine = lines[lines.length - 1];
  
  // 如果最后一行看起来像表格但不完整
  if (lastLine && lastLine.includes('|') && !lastLine.trim().endsWith('|')) {
    // 暂时补全表格行
    processedText += ' |';
  }

  try {
    return md.render(processedText);
  } catch (error) {
    // 如果渲染失败，返回纯文本
    console.warn('Markdown rendering failed:', error);
    return escapeHtml(text);
  }
};

/**
 * 转义 HTML 特殊字符
 */
const escapeHtml = (text: string): string => {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  };
  return text.replace(/[&<>"']/g, (char) => map[char]);
};

/**
 * 检测文本是否包含 Markdown 语法
 */
export const hasMarkdownSyntax = (text: string): boolean => {
  const markdownPatterns = [
    /^#{1,6}\s/m,           // 标题
    /\*\*.*\*\*/,           // 粗体
    /\*.*\*/,               // 斜体
    /\[.*\]\(.*\)/,         // 链接
    /```/,                  // 代码块
    /`.*`/,                 // 行内代码
    /^\s*[-*+]\s/m,         // 无序列表
    /^\s*\d+\.\s/m,         // 有序列表
    /^\s*>\s/m,             // 引用
    /\|.*\|/,               // 表格
  ];

  return markdownPatterns.some(pattern => pattern.test(text));
};
