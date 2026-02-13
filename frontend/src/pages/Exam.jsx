import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import MainLayout from '../components/Layout/MainLayout';
import QuestionCard from '../components/Question/QuestionCard';
import { examAPI } from '../api/exam';
import { categoryAPI } from '../api/category';
import { tagAPI } from '../api/tag';
import { publishedExamAPI } from '../api/publishedExam';

const Exam = () => {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedTag, setSelectedTag] = useState(null);
  const [count, setCount] = useState(10);
  const [publishing, setPublishing] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      const categoriesData = await categoryAPI.getTree();
      const tagsData = await tagAPI.getTree();

      if (Array.isArray(categoriesData)) {
        setCategories(categoriesData);
      }

      if (Array.isArray(tagsData)) {
        setTags(tagsData);
      }
    } catch (err) {
      console.error('Failed to fetch data:', err);
    }
  };

  const generateExam = async () => {
    setLoading(true);
    setError(null);

    try {
      const params = { count };
      if (selectedCategory) params.category_id = selectedCategory;
      if (selectedTag) params.tag_id = selectedTag;

      const result = await examAPI.generateExam(params);

      // 后端返回数组格式
      if (Array.isArray(result)) {
        setQuestions(result);
        if (result.length === 0) {
          setError('该条件下没有题目，请重新选择');
        }
      } else {
        setError('数据格式错误');
      }
    } catch (err) {
      console.error('生成试卷失败:', err);
      setError(err.response?.data?.detail || err.message || '网络请求失败');
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    navigate('/');
  };

  // 递归渲染分类选项（大标签下显示子标签）
  const renderCategoryOptions = (items, level = 0) => {
    const result = [];
    items.forEach(item => {
      // 添加当前项
      result.push(
        <option key={item.id} value={item.id}>
          {'├─'.repeat(level)}{level > 0 ? ' ' : ''}{item.name}
        </option>
      );
      // 如果有子项，递归添加
      if (item.children && item.children.length > 0) {
        result.push(...renderCategoryOptions(item.children, level + 1));
      }
    });
    return result;
  };

  // 递归渲染标签选项（大标签下显示子标签）
  const renderTagOptions = (items, level = 0) => {
    const result = [];
    items.forEach(item => {
      // 添加当前项
      result.push(
        <option key={item.id} value={item.id}>
          {'├─'.repeat(level)}{level > 0 ? ' ' : ''}{item.name}
        </option>
      );
      // 如果有子项，递归添加
      if (item.children && item.children.length > 0) {
        result.push(...renderTagOptions(item.children, level + 1));
      }
    });
    return result;
  };

  // 导出试卷功能
  const exportExam = () => {
    if (questions.length === 0) {
      alert('请先生成试卷');
      return;
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);

    // 生成题目HTML
    const questionsHtml = generateQuestionsHtml(questions);
    // 生成答案HTML
    const answersHtml = generateAnswersHtml(questions);

    // 下载题目文件
    downloadHtml(questionsHtml, `试卷_题目_${timestamp}.html`);
    // 下载答案文件
    setTimeout(() => {
      downloadHtml(answersHtml, `试卷_答案_${timestamp}.html`);
    }, 500);
  };

  // 发布试卷功能
  const publishExam = async () => {
    if (questions.length === 0) {
      alert('请先生成试卷');
      return;
    }

    setPublishing(true);
    try {
      // 获取分类名称
      let categoryName = '综合';
      if (selectedCategory) {
        const findCategoryName = (items) => {
          for (const item of items) {
            if (item.id === parseInt(selectedCategory)) {
              return item.name;
            }
            if (item.children && item.children.length > 0) {
              const found = findCategoryName(item.children);
              if (found) return found;
            }
          }
          return null;
        };
        categoryName = findCategoryName(categories) || '综合';
      }

      // 提取题目ID列表
      const questionIds = questions.map(q => q.id);

      const result = await publishedExamAPI.publishExam({
        category_id: selectedCategory ? parseInt(selectedCategory) : null,
        category_name: categoryName,
        tag_id: selectedTag ? parseInt(selectedTag) : null,
        question_ids: questionIds
      });

      alert(`试卷发布成功！\n试卷名称：${result.title}\n题目数量：${result.question_count}`);
    } catch (err) {
      console.error('发布试卷失败:', err);
      alert(err.response?.data?.detail || err.message || '发布失败');
    } finally {
      setPublishing(false);
    }
  };

  const generateQuestionsHtml = (questions) => {
    const questionsContent = questions.map((q, index) => {
      const imgHtml = q.images ? `
        <div class="q-image-container">
          <img src="http://localhost:8000/static/images/${q.images}" class="q-img" alt="题目图片" />
        </div>` : '';

      const tags = q.tag_names ? [...new Set(q.tag_names.split(','))] : [];
      const tagsHtml = tags.map(tag => `<span class="badge-tag"># ${tag}</span>`).join('');

      return `
        <div class="real-question-card">
          <div style="font-size: 1.1rem; font-weight: bold; color: #2563eb; margin-bottom: 12px;">
            第 ${index + 1} 题
          </div>
          <div class="q-badges">
            ${tagsHtml}
          </div>
          <div class="q-content">
            ${q.content}
          </div>
          ${imgHtml}
        </div>
      `;
    }).join('');

    return `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>试卷 - 题目</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css">
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.js"></script>
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/contrib/auto-render.min.js"></script>
  <style>
    :root {
      --primary-color: #3b82f6;
      --card-bg: #ffffff;
      --border-color: #e5e7eb;
    }

    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Microsoft YaHei", sans-serif;
      max-width: 1000px;
      margin: 0 auto;
      padding: 40px 20px;
      background: #f9fafb;
      color: #1f2937;
    }

    h1 {
      text-align: center;
      color: #1f2937;
      font-size: 2rem;
      margin-bottom: 10px;
    }

    .info {
      text-align: center;
      color: #6b7280;
      margin-bottom: 40px;
      font-size: 1rem;
      padding-bottom: 20px;
      border-bottom: 2px solid #d1d5db;
    }

    .real-question-card {
      background: #fff;
      border: 1px solid var(--border-color);
      border-radius: 8px;
      padding: 20px;
      margin-bottom: 20px;
      text-align: left;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
      page-break-inside: avoid;
    }

    .q-badges {
      margin-bottom: 12px;
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }

    .badge-tag {
      background: #f3f4f6;
      color: #4b5563;
      border: 1px solid #e5e7eb;
      padding: 3px 10px;
      border-radius: 4px;
      font-size: 0.75rem;
    }

    .q-content {
      white-space: normal;
      word-wrap: break-word;
      text-indent: 0 !important;
      padding: 5px 0;
      text-align: left;
      line-height: 1.8;
      color: #1f2937;
      font-size: 1rem;
    }

    .q-content p {
      margin: 0 0 12px 0;
      text-indent: 0;
    }

    .q-content ul,
    .q-content ol {
      padding-left: 1.5rem;
      margin: 10px 0;
    }

    .q-content li {
      margin-bottom: 5px;
    }

    .q-content :not(pre) > code {
      background: #f3f4f6;
      color: #ef4444;
      padding: 2px 5px;
      border-radius: 4px;
      font-family: 'Consolas', 'Monaco', monospace;
      font-size: 0.9em;
    }

    .q-content pre {
      background: #1f2937;
      color: #f9fafb;
      padding: 15px;
      border-radius: 8px;
      overflow-x: auto;
      margin: 15px 0;
      line-height: 1.4;
    }

    .q-image-container {
      margin: 15px 0;
      text-align: left;
    }

    .q-img {
      max-width: 100%;
      max-height: 400px;
      border-radius: 8px;
      border: 1px solid #e5e7eb;
    }

    .katex-display {
      overflow-x: auto;
      overflow-y: hidden;
      padding: 10px 0;
      margin: 10px 0;
      text-align: center;
    }

    .katex {
      font-size: 1.05em;
    }

    @media print {
      body {
        background: white;
      }
    }
  </style>
</head>
<body>
  <h1>📝 试卷</h1>
  <div class="info">
    <div style="margin-bottom: 8px;">共 ${questions.length} 道题目</div>
    <div style="font-size: 0.9rem;">生成时间：${new Date().toLocaleString('zh-CN')}</div>
  </div>
  ${questionsContent}
  <script>
    document.addEventListener('DOMContentLoaded', function() {
      setTimeout(function() {
        if (window.renderMathInElement) {
          renderMathInElement(document.body, {
            delimiters: [
              {left: '$$', right: '$$', display: true},
              {left: '$', right: '$', display: false}
            ],
            throwOnError: false
          });
        }
      }, 100);
    });
  </script>
</body>
</html>
    `;
  };

  const generateAnswersHtml = (questions) => {
    const answersContent = questions.map((q, index) => {
      return `
        <div class="real-question-card">
          <div style="font-size: 1.1rem; font-weight: bold; color: #10b981; margin-bottom: 12px;">
            第 ${index + 1} 题 答案
          </div>
          <div class="q-answer-box">
            <div style="margin-bottom: 8px;">
              <b style="color: #065f46; font-size: 0.85rem;">【参考答案】</b>
            </div>
            <div class="answer-text">
              ${q.answer || '暂无解析'}
            </div>
          </div>
        </div>
      `;
    }).join('');

    return `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>试卷 - 答案</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css">
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.js"></script>
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/contrib/auto-render.min.js"></script>
  <style>
    :root {
      --primary-color: #3b82f6;
      --card-bg: #ffffff;
      --border-color: #e5e7eb;
    }

    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Microsoft YaHei", sans-serif;
      max-width: 1000px;
      margin: 0 auto;
      padding: 40px 20px;
      background: #f9fafb;
      color: #1f2937;
    }

    h1 {
      text-align: center;
      color: #1f2937;
      font-size: 2rem;
      margin-bottom: 10px;
    }

    .info {
      text-align: center;
      color: #6b7280;
      margin-bottom: 40px;
      font-size: 1rem;
      padding-bottom: 20px;
      border-bottom: 2px solid #d1d5db;
    }

    .real-question-card {
      background: #fff;
      border: 1px solid var(--border-color);
      border-radius: 8px;
      padding: 20px;
      margin-bottom: 20px;
      text-align: left;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
      page-break-inside: avoid;
    }

    .q-answer-box {
      margin-top: 12px;
      padding: 15px;
      background-color: #f0fdf4;
      border-left: 4px solid #10b981;
      border-radius: 4px;
    }

    .answer-text {
      color: #064e3b;
      font-size: 1rem;
      line-height: 1.8;
      padding-left: 10px;
    }

    .answer-text p {
      margin: 0 0 12px 0;
      text-indent: 0;
    }

    .answer-text ul,
    .answer-text ol {
      padding-left: 1.5rem;
      margin: 10px 0;
    }

    .answer-text li {
      margin-bottom: 5px;
    }

    .answer-text :not(pre) > code {
      background: #f3f4f6;
      color: #ef4444;
      padding: 2px 5px;
      border-radius: 4px;
      font-family: 'Consolas', 'Monaco', monospace;
      font-size: 0.9em;
    }

    .answer-text pre {
      background: #1f2937;
      color: #f9fafb;
      padding: 15px;
      border-radius: 8px;
      overflow-x: auto;
      margin: 15px 0;
      line-height: 1.4;
    }

    .katex-display {
      overflow-x: auto;
      overflow-y: hidden;
      padding: 10px 0;
      margin: 10px 0;
      text-align: center;
    }

    .katex {
      font-size: 1.05em;
    }

    @media print {
      body {
        background: white;
      }
    }
  </style>
</head>
<body>
  <h1>✅ 试卷答案</h1>
  <div class="info">
    <div style="margin-bottom: 8px;">共 ${questions.length} 道题目</div>
    <div style="font-size: 0.9rem;">生成时间：${new Date().toLocaleString('zh-CN')}</div>
  </div>
  ${answersContent}
  <script>
    document.addEventListener('DOMContentLoaded', function() {
      setTimeout(function() {
        if (window.renderMathInElement) {
          renderMathInElement(document.body, {
            delimiters: [
              {left: '$$', right: '$$', display: true},
              {left: '$', right: '$', display: false}
            ],
            throwOnError: false
          });
        }
      }, 100);
    });
  </script>
</body>
</html>
    `;
  };

  const downloadHtml = (content, filename) => {
    const blob = new Blob([content], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <MainLayout>
      <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', padding: '20px' }}>
        {/* 组卷配置区 */}
        <div style={{
          background: 'var(--card-bg)',
          padding: '20px',
          borderRadius: '12px',
          marginBottom: '20px',
          boxShadow: '0 2px 5px rgba(0,0,0,0.05)'
        }}>
          <h2 style={{ margin: '0 0 20px 0', fontSize: '1.3rem', color: '#1f2937' }}>
            📝 组卷系统
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: '15px', alignItems: 'end' }}>
            {/* 选择分类 */}
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#4b5563' }}>
                选择学科分类
              </label>
              <select
                value={selectedCategory || ''}
                onChange={(e) => setSelectedCategory(e.target.value || null)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '0.9rem'
                }}
              >
                <option value="">全部分类</option>
                {renderCategoryOptions(categories)}
              </select>
            </div>

            {/* 选择标签 */}
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#4b5563' }}>
                选择标签
              </label>
              <select
                value={selectedTag || ''}
                onChange={(e) => setSelectedTag(e.target.value || null)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '0.9rem'
                }}
              >
                <option value="">全部标签</option>
                {renderTagOptions(tags)}
              </select>
            </div>

            {/* 题目数量 */}
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#4b5563' }}>
                题目数量
              </label>
              <input
                type="number"
                min="1"
                max="100"
                value={count}
                onChange={(e) => setCount(parseInt(e.target.value) || 10)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '0.9rem'
                }}
              />
            </div>

            {/* 操作按钮 */}
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={generateExam}
                disabled={loading}
                style={{
                  padding: '8px 20px',
                  background: loading ? '#9ca3af' : '#3b82f6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  fontSize: '0.9rem',
                  fontWeight: '500'
                }}
              >
                {loading ? '生成中...' : '开始组卷'}
              </button>

              <button
                onClick={publishExam}
                disabled={questions.length === 0 || publishing}
                style={{
                  padding: '8px 20px',
                  background: (questions.length === 0 || publishing) ? '#9ca3af' : '#f59e0b',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: (questions.length === 0 || publishing) ? 'not-allowed' : 'pointer',
                  fontSize: '0.9rem',
                  fontWeight: '500'
                }}
              >
                {publishing ? '发布中...' : '📤 发布试卷'}
              </button>

              <button
                onClick={exportExam}
                disabled={questions.length === 0}
                style={{
                  padding: '8px 20px',
                  background: questions.length === 0 ? '#9ca3af' : '#10b981',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: questions.length === 0 ? 'not-allowed' : 'pointer',
                  fontSize: '0.9rem',
                  fontWeight: '500'
                }}
              >
                📥 导出试卷
              </button>

              <button
                onClick={handleBack}
                style={{
                  padding: '8px 20px',
                  background: '#6b7280',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '0.9rem'
                }}
              >
                返回主页
              </button>
            </div>
          </div>

          {/* 提示信息 */}
          <div style={{ marginTop: '15px', fontSize: '0.85rem', color: '#6b7280' }}>
            💡 提示：默认抽取10道题，如果该条件下题目不足10道，将返回所有可用题目
          </div>
        </div>

        {/* 试卷展示区 */}
        <div style={{
          flex: 1,
          overflow: 'auto',
          background: 'var(--card-bg)',
          borderRadius: '12px',
          padding: '20px',
          boxShadow: '0 2px 5px rgba(0,0,0,0.05)'
        }}>
          {!questions.length && !loading && !error ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: '#9ca3af' }}>
              <div style={{ fontSize: '3rem', marginBottom: '20px' }}>📋</div>
              <p style={{ fontSize: '1.1rem', margin: 0 }}>请选择条件后点击"开始组卷"</p>
            </div>
          ) : loading ? (
            <div className="loading" style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
              正在生成试卷...
            </div>
          ) : error ? (
            <div className="empty-state" style={{ textAlign: 'center', padding: '40px', color: '#ef4444' }}>
              ❌ {error}
            </div>
          ) : (
            <>
              <div style={{
                marginBottom: '20px',
                padding: '15px',
                background: '#eff6ff',
                borderRadius: '8px',
                borderLeft: '4px solid #3b82f6'
              }}>
                <div style={{ fontSize: '1rem', fontWeight: 'bold', color: '#1e40af', marginBottom: '5px' }}>
                  试卷已生成
                </div>
                <div style={{ fontSize: '0.9rem', color: '#1e40af' }}>
                  共 {questions.length} 道题目
                  {selectedCategory && ` · 分类筛选`}
                  {selectedTag && ` · 标签筛选`}
                </div>
              </div>

              {questions.map((question, index) => (
                <div key={question.id} style={{ marginBottom: '25px' }}>
                  <div style={{
                    fontSize: '1.05rem',
                    fontWeight: 'bold',
                    color: '#2563eb',
                    marginBottom: '12px',
                    padding: '8px 12px',
                    background: '#eff6ff',
                    borderRadius: '6px',
                    display: 'inline-block'
                  }}>
                    第 {index + 1} 题
                  </div>
                  <QuestionCard question={question} />
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </MainLayout>
  );
};

export default Exam;
