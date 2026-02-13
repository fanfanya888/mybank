import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

const Header = ({ title, subtitle }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  const isAdmin = user?.is_admin === 1 || user?.is_admin === true;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleHome = () => {
    navigate(isAdmin ? '/' : '/user-home');
  };

  const handleUserExamList = () => {
    navigate('/user-exam-list');
  };

  const handleRandomExam = () => {
    navigate('/exam');
  };

  const handleManageExams = () => {
    navigate('/manage-exams');
  };

  // 判断当前是否在首页（管理端 / 或用户端 /user-home）
  const isAtHome = location.pathname === '/' || location.pathname === '/user-home';

  return (
    <header>
      <div>
        <h1 style={{ margin: 0, fontSize: '1.4rem' }}>
          {title || (isAdmin ? '题库管理系统' : '在线考试系统')}
        </h1>
        <div style={{ fontSize: '0.85rem', color: '#6b7280', marginTop: '5px' }}>
          {subtitle || (isAdmin ? '管理端' : '用户端')}
        </div>
      </div>

      <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
        {user && (
          <span style={{ fontSize: '0.9rem', color: '#6b7280' }}>
            {user.username} {isAdmin && '(管理员)'}
          </span>
        )}

        {!isAtHome && (
          <button
            onClick={handleHome}
            style={{
              padding: '8px 16px',
              background: '#6b7280',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '0.9rem'
            }}
          >
            返回首页
          </button>
        )}

        <button
          onClick={handleUserExamList}
          style={{
            padding: '8px 16px',
            background: '#8b5cf6',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '0.9rem'
          }}
        >
          我的考试
        </button>

        {isAdmin && (
          <>
            <button
              onClick={handleRandomExam}
              style={{
                padding: '8px 16px',
                background: '#10b981',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '0.9rem'
              }}
            >
              组卷系统
            </button>

            <button
              onClick={handleManageExams}
              style={{
                padding: '8px 16px',
                background: '#f59e0b',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '0.9rem'
              }}
            >
              试卷管理
            </button>
          </>
        )}

        <button
          onClick={handleLogout}
          style={{
            padding: '8px 16px',
            background: '#ef4444',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '0.9rem'
          }}
        >
          退出登录
        </button>
      </div>
    </header>
  );
};

export default Header;
