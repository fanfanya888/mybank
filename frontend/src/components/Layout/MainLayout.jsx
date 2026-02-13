import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Header from './Header';

const MainLayout = ({ children, title, subtitle }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh'
      }}>
        <div>加载中...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      padding: '20px',
      boxSizing: 'border-box'
    }}>
      <Header title={title} subtitle={subtitle} />
      {children}
    </div>
  );
};

export default MainLayout;
