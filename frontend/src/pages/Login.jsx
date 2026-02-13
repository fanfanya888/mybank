import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import LoginForm from '../components/Auth/LoginForm';

const Login = () => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return <div>加载中...</div>;
  }

  if (isAuthenticated) {
    const isAdmin = user?.is_admin === 1 || user?.is_admin === true;
    return <Navigate to={isAdmin ? '/' : '/user-home'} replace />;
  }

  return <LoginForm />;
};

export default Login;
