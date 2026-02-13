import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MainLayout from '../components/Layout/MainLayout';
import { publishedExamAPI } from '../api/publishedExam';
import { renderMarkdown, renderMath } from '../utils/markdown';

const ExamSubmissions = () => {
  const { examId } = useParams();
  const navigate = useNavigate();
  const [submissions, setSubmissions] = useState([]);
  const [examTitle, setExamTitle] = useState('');
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [loading, setLoading] = useState(true);
  const contentRef = useRef(null);

  useEffect(() => {
    fetchSubmissions();
  }, [examId]);

  useEffect(() => {
    if (contentRef.current && selectedSubmission) {
      renderMath(contentRef.current);
    }
  }, [selectedSubmission]);

  const fetchSubmissions = async () => {
    try {
      const data = await publishedExamAPI.getExamSubmissions(examId);
      setSubmissions(data);

      // 获取试卷标题
      const exam = await publishedExamAPI.getExamDetail(examId);
      setExamTitle(exam.title);
    } catch (err) {
      console.error('获取提交记录失败:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetail = async (userId, username) => {
    try {
      const detail = await publishedExamAPI.getUserSubmissionDetail(examId, userId);
      setSelectedSubmission({ ...detail, username });
    } catch (err) {
      console.error('获取答题详情失败:', err);
      alert('获取详情失败');
    }
  };

  const handleBack = () => {
    navigate('/manage-exams');
  };

  const handleCloseDetail = () => {
    setSelectedSubmission(null);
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

  // 显示答题详情
  if (selectedSubmission) {
    const { exam, username } = selectedSubmission;

    return (
      <MainLayout>
        <div ref={contentRef} style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', padding: '20px' }}>
          <div style={{
            background: 'var(--card-bg)',
            padding: '20px',
            borderRadius: '12px',
            marginBottom: '20px',
            boxShadow: '0 2px 5px rgba(0,0,0,0.05)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div>
              <h2 style={{ margin: '0 0 8px 0', fontSize: '1.3rem', color: '#1f2937' }}>
                {username} 的答题详情
              </h2>
              <div style={{ fontSize: '0.9rem', color: '#6b7280' }}>
                试卷：{exam.title}
              </div>
            </div>
            <button
              onClick={handleCloseDetail}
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
              const answerHtml = renderMarkdown(question.answer || '暂无解析');
              const userAnswerHtml = renderMarkdown(question.user_answer || '未作答');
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

                  {/* 用户答案 */}
                  <div style={{
                    marginTop: '15px',
                    padding: '15px',
                    background: '#eff6ff',
                    borderLeft: '4px solid #3b82f6',
                    borderRadius: '4px'
                  }}>
                    <div style={{ marginBottom: '8px' }}>
                      <b style={{ color: '#1e40af', fontSize: '0.85rem' }}>【用户答案】</b>
                    </div>
                    <div
                      style={{ lineHeight: '1.8', fontSize: '0.95rem', color: '#1e3a8a', paddingLeft: '10px' }}
                      dangerouslySetInnerHTML={{ __html: userAnswerHtml }}
                    />
                  </div>

                  {/* 参考答案 */}
                  <div style={{
                    marginTop: '15px',
                    padding: '15px',
                    background: '#f0fdf4',
                    borderLeft: '4px solid #10b981',
                    borderRadius: '4px'
                  }}>
                    <div style={{ marginBottom: '8px' }}>
                      <b style={{ color: '#065f46', fontSize: '0.85rem' }}>【参考答案】</b>
                    </div>
                    <div
                      style={{ lineHeight: '1.8', fontSize: '0.95rem', color: '#064e3b', paddingLeft: '10px' }}
                      dangerouslySetInnerHTML={{ __html: answerHtml }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </MainLayout>
    );
  }

  // 显示提交列表
  return (
    <MainLayout>
      <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', padding: '20px' }}>
        <div style={{
          background: 'var(--card-bg)',
          padding: '20px',
          borderRadius: '12px',
          marginBottom: '20px',
          boxShadow: '0 2px 5px rgba(0,0,0,0.05)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <h2 style={{ margin: '0 0 8px 0', fontSize: '1.3rem', color: '#1f2937' }}>
              📊 提交记录
            </h2>
            <div style={{ fontSize: '0.9rem', color: '#6b7280' }}>
              试卷：{examTitle}
            </div>
          </div>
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
            返回管理
          </button>
        </div>

        <div style={{
          flex: 1,
          overflow: 'auto',
          background: 'var(--card-bg)',
          borderRadius: '12px',
          padding: '20px',
          boxShadow: '0 2px 5px rgba(0,0,0,0.05)'
        }}>
          {submissions.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: '#9ca3af' }}>
              <div style={{ fontSize: '3rem', marginBottom: '20px' }}>📭</div>
              <p style={{ fontSize: '1.1rem', margin: 0 }}>暂无提交记录</p>
            </div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f9fafb', borderBottom: '2px solid #e5e7eb' }}>
                  <th style={{ padding: '12px', textAlign: 'left', fontSize: '0.9rem', color: '#6b7280', fontWeight: 'bold' }}>用户名</th>
                  <th style={{ padding: '12px', textAlign: 'left', fontSize: '0.9rem', color: '#6b7280', fontWeight: 'bold' }}>开始时间</th>
                  <th style={{ padding: '12px', textAlign: 'left', fontSize: '0.9rem', color: '#6b7280', fontWeight: 'bold' }}>提交时间</th>
                  <th style={{ padding: '12px', textAlign: 'center', fontSize: '0.9rem', color: '#6b7280', fontWeight: 'bold' }}>状态</th>
                  <th style={{ padding: '12px', textAlign: 'center', fontSize: '0.9rem', color: '#6b7280', fontWeight: 'bold' }}>答题数</th>
                  <th style={{ padding: '12px', textAlign: 'center', fontSize: '0.9rem', color: '#6b7280', fontWeight: 'bold' }}>操作</th>
                </tr>
              </thead>
              <tbody>
                {submissions.map((submission) => (
                  <tr key={submission.session_id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                    <td style={{ padding: '15px', fontSize: '0.95rem', color: '#1f2937', fontWeight: '500' }}>
                      {submission.username}
                    </td>
                    <td style={{ padding: '15px', fontSize: '0.85rem', color: '#6b7280' }}>
                      {new Date(submission.started_at).toLocaleString('zh-CN')}
                    </td>
                    <td style={{ padding: '15px', fontSize: '0.85rem', color: '#6b7280' }}>
                      {submission.submitted_at ? new Date(submission.submitted_at).toLocaleString('zh-CN') : '-'}
                    </td>
                    <td style={{ padding: '15px', textAlign: 'center' }}>
                      <span style={{
                        padding: '4px 12px',
                        borderRadius: '12px',
                        fontSize: '0.8rem',
                        fontWeight: '500',
                        background: submission.status === 1 ? '#d1fae5' : '#fef3c7',
                        color: submission.status === 1 ? '#065f46' : '#92400e'
                      }}>
                        {submission.status === 1 ? '已提交' : '答题中'}
                      </span>
                    </td>
                    <td style={{ padding: '15px', fontSize: '0.9rem', color: '#6b7280', textAlign: 'center' }}>
                      {submission.answer_count}
                    </td>
                    <td style={{ padding: '15px', textAlign: 'center' }}>
                      <button
                        onClick={() => handleViewDetail(submission.user_id, submission.username)}
                        style={{
                          padding: '6px 12px',
                          background: '#3b82f6',
                          color: 'white',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '0.85rem'
                        }}
                      >
                        查看详情
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </MainLayout>
  );
};

export default ExamSubmissions;
