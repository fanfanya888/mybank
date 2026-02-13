import { marked } from 'marked';
import katex from 'katex';

// 配置 Marked
marked.use({
  breaks: true,
  gfm: true,
  extensions: [
    {
      name: 'inlineMath',
      level: 'inline',
      start(src) { return src.indexOf('$'); },
      tokenizer(src) {
        const match = src.match(/^\$((?:[^\$\n]|\\\$)+)\$/);
        if (match) {
          return {
            type: 'inlineMath',
            raw: match[0],
            text: match[1].trim()
          };
        }
      },
      renderer(token) {
        return token.raw;
      }
    },
    {
      name: 'blockMath',
      level: 'block',
      start(src) { return src.indexOf('$$'); },
      tokenizer(src) {
        const match = src.match(/^\$\$([\s\S]+?)\$\$/);
        if (match) {
          return {
            type: 'blockMath',
            raw: match[0],
            text: match[1].trim()
          };
        }
      },
      renderer(token) {
        return `<div class="math-block">${token.raw}</div>`;
      }
    }
  ]
});

// 渲染 Markdown
export const renderMarkdown = (content) => {
  if (!content) return '';
  return marked.parse(content);
};

// 渲染 LaTeX（在 DOM 元素上）
export const renderMath = (element) => {
  if (!element) return;

  // 等待 KaTeX auto-render 加载完成
  const tryRender = () => {
    if (window.renderMathInElement) {
      window.renderMathInElement(element, {
        delimiters: [
          {left: '$$', right: '$$', display: true},
          {left: '$', right: '$', display: false},
          {left: '\\(', right: '\\)', display: false},
          {left: '\\[', right: '\\]', display: true}
        ],
        throwOnError: false
      });
    } else {
      // 如果还没加载完，等待一下再试
      setTimeout(tryRender, 100);
    }
  };

  tryRender();
};
