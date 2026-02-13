import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MainLayout from '../components/Layout/MainLayout';
import { publishedExamAPI, userExamAPI } from '../api/publishedExam';
import { renderMarkdown, renderMath } from '../utils/markdown';

const UserExam = () => {
  const { examId } = useParams();
  const navigate = useNavigate();
  const [exam, setExam] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const contentRef = useRef(null);

  useEffect(() => {
    fetchExamDetail();
    checkExamStatus();
  }, [examId]);

  useEffect(() => {
    if (contentRef.current) {
      renderMath(contentRef.current);
    }
  }, [exam, answers]);

  const fetchExamDetail = async () => {
    try {
      const data = await publishedExamAPI.getExamDetail(examId);
      setExam(data);
    } catch (err) {
      console.error('获取试卷详情失败:', err);
      alert('获取试卷失败');
      navigate('/user-exam-list');
    } finally {
      setLoading(false);
    }
  };

  const checkExamStatus = async () => {
    try {
      const status = await userExamAPI.checkExamStatus(examId);
      if (status.has_submitted) {
        setHasSubmitted(true);
        alert('您已提交过该试卷');
        navigate('/user-exam-list');
      } else if (status.has_started) {
        // 加载之前的答案
        const myAnswers = await userExamAPI.getMyAnswers(examId);
        const answerMap = {};
        myAnswers.forEach(ans => {
          answerMap[ans.question_id] = ans.user_answer;
        });
        setAnswers(answerMap);
      } else {
        // 开始答题
        await userExamAPI.startExam(examId);
      }
    } catch (err) {
      console.error('检查答题状态失败:', err);
    }
  };

  const handleAnswerChange = (questionId, value) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: value
    }));
  };

  const handleSubmit = async () => {
    if (!exam) return;

    // 检查是否所有题目都已作答
    const unansweredCount = exam.questions.filter(q => !answers[q.id] || answers[q.id].trim() === '').length;

    if (unansweredCount > 0) {
      const confirm = window.confirm(`还有 ${unansweredCount} 道题未作答，确定要提交吗？`);
      if (!confirm) return;
    } else {
      const confirm = window.confirm('确定要提交试卷吗？提交后将无法修改。');
      if (!confirm) return;
    }

    setSubmitting(true);
    try {
      const answerList = Object.keys(answers).map(questionId => ({
        question_id: parseInt(questionId),
        user_answer: answers[questionId]
      }));

      await userExamAPI.submitExam(examId, answerList);
      alert('提交成功！');
      navigate('/user-exam-list');
    } catch (err) {
      console.error('提交失败:', err);
      alert(err.response?.data?.detail || '提交失败');
    } finally {
      setSubmitting(false);
    }
  };

  const handleBack = () => {
    const confirm = window.confirm('确定要退出吗？您的答案已自动保存。');
    if (confirm) {
      navigate('/user-exam-list');
    }
  };

  if (loading) {
    return (
      <MainLayout>
        <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
          加载中...
        </div>
      </MainLayout>
    );
  }

  if (!exam) {
    return (
      <MainLayout>
        <div style={{ textAlign: 'center', padding: '40px', color: '#ef4444' }}>
          试卷不存在
        </div>
      </MainLayout>
    );
  }

  const answeredCount = Object.keys(answers).filter(k => answers[k] && answers[k].trim() !== '').length;

  return (
    <MainLayout>
      <div ref={contentRef} style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', padding: '20px' }}>
        {/* 试卷头部 */}
        <div style={{
          background: 'var(--card-bg)',
          padding: '20px',
          borderRadius: '12px',
          marginBottom: '20px',
          boxShadow: '0 2px 5px rgba(0,0,0,0.05)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
            <h2 style={{ margin: 0, fontSize: '1.4rem', color: '#1f2937' }}>
              📝 {exam.title}
            </h2>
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
              返回列表
            </button>
          </div>

          <div style={{ display: 'flex', gap: '20px', fontSize: '0.9rem', color: '#6b7280' }}>
            <span>📚 {exam.category_name || '综合'}</span>
            <span>📝 共 {exam.question_count} 道题</span>
            <span style={{ color: answeredCount === exam.question_count ? '#10b981' : '#f59e0b' }}>
              ✍️ 已答 {answeredCount}/{exam.question_count}
            </span>
          </div>
        </div>

        {/* 答题区域 */}
        <div style={{
          flex: 1,
          overflow: 'auto',
          background: 'var(--card-bg)',
          borderRadius: '12px',
          padding: '20px',
          boxShadow: '0 2px 5px rgba(0,0,0,0.05)'
        }}>
          {exam.questions.map((question, index) => {
            const contentHtml = renderMarkdown(question.content || '');
            const tags = question.tag_names ? [...new Set(question.tag_names.split(','))] : [];

            return (
              <div key={question.id} style={{ marginBottom: '30px', paddingBottom: '30px', borderBottom: '2px solid #f3f4f6' }}>
                <div style={{ marginBottom: '15px' }}>
                  <div style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#2563eb', marginBottom: '10px' }}>
                    第 {index + 1} 题
                  </div>
                  {tags.length > 0 && (
                    <div style={{ display: 'flex', gap: '6px', marginBottom: '10px' }}>
                      {tags.map((tag, idx) => (
                        <span key={idx} style={{
                          background: '#f3f4f6',
                          color: '#4b5563',
                          border: '1px solid #e5e7eb',
                          padding: '2px 8px',
                          borderRadius: '4px',
                          fontSize: '0.75rem'
                        }}>
                          # {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div
                  style={{ lineHeight: '1.8', fontSize: '1rem', marginBottom: '15px', color: '#1f2937' }}
                  dangerouslySetInnerHTML={{ __html: contentHtml }}
                />

                {question.images && (
                  <div style={{ margin: '15px 0' }}>
                    <img
                      src={`http://localhost:8000/static/images/${question.images}`}
                      alt="题目图片"
                      style={{ maxWidth: '100%', maxHeight: '400px', borderRadius: '8px', border: '1px solid #e5e7eb' }}
                    />
                  </div>
                )}

                <div style={{ marginTop: '15px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 'bold', color: '#374151' }}>
                    您的答案：
                  </label>
                  <textarea
                    value={answers[question.id] || ''}
                    onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                    placeholder="请输入您的答案..."
                    style={{
                      width: '100%',
                      minHeight: '120px',
                      padding: '12px',
                      border: '2px solid #e5e7eb',
                      borderRadius: '8px',
                      fontSize: '0.95rem',
                      lineHeight: '1.6',
                      resize: 'vertical',
                      fontFamily: 'inherit',
                      outline: 'none',
                      transition: 'border-color 0.2s'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                    onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                  />
                </div>
              </div>
            );
          })}

          {/* 提交按钮 */}
          <div style={{ textAlign: 'center', marginTop: '30px', paddingTop: '30px', borderTop: '2px solid #e5e7eb' }}>
            <button
              onClick={handleSubmit}
              disabled={submitting}
              style={{
                padding: '12px 40px',
                background: submitting ? '#9ca3af' : '#10b981',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: submitting ? 'not-allowed' : 'pointer',
                fontSize: '1rem',
                fontWeight: 'bold',
                boxShadow: '0 4px 6px rgba(16, 185, 129, 0.3)',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                if (!submitting) e.currentTarget.style.background = '#059669';
              }}
              onMouseLeave={(e) => {
                if (!submitting) e.currentTarget.style.background = '#10b981';
              }}
            >
              {submitting ? '提交中...' : '✅ 提交试卷'}
            </button>
            <div style={{ marginTop: '10px', fontSize: '0.85rem', color: '#6b7280' }}>
              提交后将无法修改，请仔细检查
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default UserExam;
