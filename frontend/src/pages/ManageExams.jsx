import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import MainLayout from '../components/Layout/MainLayout';
import { publishedExamAPI } from '../api/publishedExam';

const ManageExams = () => {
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

  const handleViewSubmissions = (examId) => {
    navigate(`/manage-exam/${examId}/submissions`);
  };

  const handleDeleteExam = async (examId, title) => {
    const confirm = window.confirm(`确定要删除试卷"${title}"吗？此操作不可恢复。`);
    if (!confirm) return;

    try {
      await publishedExamAPI.deleteExam(examId);
      alert('删除成功');
      fetchExams();
    } catch (err) {
      console.error('删除失败:', err);
      alert('删除失败');
    }
  };

  const handleBack = () => {
    navigate('/');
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
            📊 试卷管理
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
              <p style={{ fontSize: '1.1rem', margin: 0 }}>暂无已发布试卷</p>
            </div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f9fafb', borderBottom: '2px solid #e5e7eb' }}>
                  <th style={{ padding: '12px', textAlign: 'left', fontSize: '0.9rem', color: '#6b7280', fontWeight: 'bold' }}>试卷名称</th>
                  <th style={{ padding: '12px', textAlign: 'left', fontSize: '0.9rem', color: '#6b7280', fontWeight: 'bold' }}>分类</th>
                  <th style={{ padding: '12px', textAlign: 'center', fontSize: '0.9rem', color: '#6b7280', fontWeight: 'bold' }}>题目数</th>
                  <th style={{ padding: '12px', textAlign: 'left', fontSize: '0.9rem', color: '#6b7280', fontWeight: 'bold' }}>发布时间</th>
                  <th style={{ padding: '12px', textAlign: 'center', fontSize: '0.9rem', color: '#6b7280', fontWeight: 'bold' }}>操作</th>
                </tr>
              </thead>
              <tbody>
                {exams.map((exam) => (
                  <tr key={exam.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                    <td style={{ padding: '15px', fontSize: '0.95rem', color: '#1f2937', fontWeight: '500' }}>
                      {exam.title}
                    </td>
                    <td style={{ padding: '15px', fontSize: '0.9rem', color: '#6b7280' }}>
                      {exam.category_name || '综合'}
                    </td>
                    <td style={{ padding: '15px', fontSize: '0.9rem', color: '#6b7280', textAlign: 'center' }}>
                      {exam.question_count}
                    </td>
                    <td style={{ padding: '15px', fontSize: '0.85rem', color: '#9ca3af' }}>
                      {new Date(exam.created_at).toLocaleString('zh-CN')}
                    </td>
                    <td style={{ padding: '15px', textAlign: 'center' }}>
                      <button
                        onClick={() => handleViewSubmissions(exam.id)}
                        style={{
                          padding: '6px 12px',
                          background: '#3b82f6',
                          color: 'white',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '0.85rem',
                          marginRight: '8px'
                        }}
                      >
                        查看提交
                      </button>
                      <button
                        onClick={() => handleDeleteExam(exam.id, exam.title)}
                        style={{
                          padding: '6px 12px',
                          background: '#ef4444',
                          color: 'white',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '0.85rem'
                        }}
                      >
                        删除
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

export default ManageExams;
