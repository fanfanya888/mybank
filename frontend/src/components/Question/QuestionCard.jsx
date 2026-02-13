import { useState, useEffect, useRef } from 'react';
import { renderMarkdown, renderMath } from '../../utils/markdown';

const QuestionCard = ({ question }) => {
  const [showAnswer, setShowAnswer] = useState(false);
  const cardRef = useRef(null);

  useEffect(() => {
    if (cardRef.current) {
      renderMath(cardRef.current);
    }
  }, [question, showAnswer]);

  const contentHtml = renderMarkdown(question.content || '');
  const answerHtml = renderMarkdown(question.answer || '暂无解析');

  const toggleAnswer = () => {
    setShowAnswer(!showAnswer);
  };

  // 处理图片路径
  const renderImage = () => {
    if (!question.images || question.images.trim() === '') {
      return null;
    }

    // 图片路径处理：如果是相对路径，指向后端静态文件
    let imgPath = question.images;
    if (!imgPath.startsWith('http') && !imgPath.startsWith('/')) {
      imgPath = `http://localhost:8000/static/images/${imgPath}`;
    }

    return (
      <div className="q-image-container">
        <img
          src={imgPath}
          className="q-img"
          alt="题目图片"
          onClick={() => window.open(imgPath)}
          style={{ cursor: 'pointer' }}
        />
      </div>
    );
  };

  // 处理标签
  const tags = question.tag_names
    ? [...new Set(question.tag_names.split(','))]
    : [];

  return (
    <div className="real-question-card" ref={cardRef}>
      <div className="q-badges">
        <span className="badge-cat">{question.cat_name || '未分类'}</span>
        {tags.map((tag, index) => (
          <span key={index} className="badge-tag"># {tag}</span>
        ))}
      </div>

      <div
        className="q-content"
        dangerouslySetInnerHTML={{ __html: contentHtml }}
      />

      {renderImage()}

      <button className="btn-show-answer" onClick={toggleAnswer}>
        {showAnswer ? '隐藏答案' : '查看答案与解析'}
      </button>

      {showAnswer && (
        <div className="q-answer-box" style={{ display: 'block' }}>
          <div style={{ marginBottom: '8px' }}>
            <b style={{ color: '#065f46', fontSize: '0.85rem' }}>【参考答案】</b>
          </div>
          <div
            className="answer-text"
            style={{ paddingLeft: '10px' }}
            dangerouslySetInnerHTML={{ __html: answerHtml }}
          />
        </div>
      )}
    </div>
  );
};

export default QuestionCard;
