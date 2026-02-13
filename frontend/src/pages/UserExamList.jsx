import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import MainLayout from '../components/Layout/MainLayout';
import { publishedExamAPI } from '../api/publishedExam';

const UserExamList = () => {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchExams();
  }, []);

  const fetchExams = async () => {
    try {
      const data = await publishedExamAPI.getPublishedExams(1);
      setExams(data);
    } catch (err) {
      console.error('获取试卷列表失败:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStartExam = (examId) => {
    navigate(`/user-exam/${examId}`);
  };

  const handleBack = () => {
    navigate('/user-home');
  };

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
          <h2 style={{ margin: 0, fontSize: '1.3rem', color: '#1f2937' }}>
            📋 可用试卷列表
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
            返回主页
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
          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
              加载中...
            </div>
          ) : exams.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: '#9ca3af' }}>
              <div style={{ fontSize: '3rem', marginBottom: '20px' }}>📭</div>
              <p style={{ fontSize: '1.1rem', margin: 0 }}>暂无可用试卷</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
              {exams.map((exam) => (
                <div
                  key={exam.id}
                  style={{
                    background: '#fff',
                    border: '2px solid #e5e7eb',
                    borderRadius: '12px',
                    padding: '20px',
                    transition: 'all 0.3s',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = '#3b82f6';
                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(59, 130, 246, 0.15)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = '#e5e7eb';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  <div style={{ marginBottom: '15px' }}>
                    <h3 style={{ margin: '0 0 10px 0', fontSize: '1.2rem', color: '#1f2937' }}>
                      {exam.title}
                    </h3>
                    <div style={{ fontSize: '0.85rem', color: '#6b7280' }}>
                      {exam.category_name && (
                        <span style={{ marginRight: '10px' }}>📚 {exam.category_name}</span>
                      )}
                      <span>📝 {exam.question_count} 道题</span>
                    </div>
                  </div>

                  <div style={{ fontSize: '0.8rem', color: '#9ca3af', marginBottom: '15px' }}>
                    发布时间：{new Date(exam.created_at).toLocaleString('zh-CN')}
                  </div>

                  <button
                    onClick={() => handleStartExam(exam.id)}
                    style={{
                      width: '100%',
                      padding: '10px',
                      background: '#3b82f6',
                      color: 'white',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '0.95rem',
                      fontWeight: '500',
                      transition: 'background 0.2s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = '#2563eb'}
                    onMouseLeave={(e) => e.currentTarget.style.background = '#3b82f6'}
                  >
                    开始答题
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
};

export default UserExamList;
