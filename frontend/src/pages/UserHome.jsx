import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import MainLayout from '../components/Layout/MainLayout';

const UserHome = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    // 如果是管理员，跳转到管理端首页
    if (user && (user.is_admin === 1 || user.is_admin === true)) {
      navigate('/');
    }
  }, [user, navigate]);

  const handleGoToExams = () => {
    navigate('/user-exam-list');
  };

  return (
    <MainLayout>
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px'
      }}>
        <div style={{
          textAlign: 'center',
          maxWidth: '600px'
        }}>
          <div style={{ fontSize: '5rem', marginBottom: '30px' }}>📝</div>

          <h1 style={{
            fontSize: '2.5rem',
            color: '#1f2937',
            marginBottom: '20px',
            fontWeight: 'bold'
          }}>
            欢迎来到在线考试系统
          </h1>

          <p style={{
            fontSize: '1.2rem',
            color: '#6b7280',
            marginBottom: '40px',
            lineHeight: '1.8'
          }}>
            {user?.username}，你好！<br />
            点击下方按钮开始你的考试之旅
          </p>

          <button
            onClick={handleGoToExams}
            style={{
              padding: '16px 48px',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              cursor: 'pointer',
              fontSize: '1.2rem',
              fontWeight: 'bold',
              boxShadow: '0 10px 25px rgba(102, 126, 234, 0.4)',
              transition: 'all 0.3s',
              marginBottom: '40px'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 15px 35px rgba(102, 126, 234, 0.5)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 10px 25px rgba(102, 126, 234, 0.4)';
            }}
          >
            📋 查看可用考试
          </button>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '20px',
            marginTop: '60px'
          }}>
            <div style={{
              padding: '20px',
              background: '#f0f9ff',
              borderRadius: '12px',
              border: '2px solid #bfdbfe'
            }}>
              <div style={{ fontSize: '2rem', marginBottom: '10px' }}>✅</div>
              <div style={{ fontSize: '0.9rem', color: '#1e40af', fontWeight: 'bold' }}>
                在线答题
              </div>
            </div>

            <div style={{
              padding: '20px',
              background: '#f0fdf4',
              borderRadius: '12px',
              border: '2px solid #bbf7d0'
            }}>
              <div style={{ fontSize: '2rem', marginBottom: '10px' }}>⏱️</div>
              <div style={{ fontSize: '0.9rem', color: '#15803d', fontWeight: 'bold' }}>
                实时保存
              </div>
            </div>

            <div style={{
              padding: '20px',
              background: '#fef3c7',
              borderRadius: '12px',
              border: '2px solid #fde68a'
            }}>
              <div style={{ fontSize: '2rem', marginBottom: '10px' }}>📊</div>
              <div style={{ fontSize: '0.9rem', color: '#92400e', fontWeight: 'bold' }}>
                即时提交
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default UserHome;
