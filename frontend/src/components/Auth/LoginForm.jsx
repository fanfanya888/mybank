import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../../api/auth';
import { useAuth } from '../../hooks/useAuth';
import { storage } from '../../utils/storage';
import '../../styles/login.css';

const LoginForm = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!username || !password) {
      setError('请输入用户名和密码');
      return;
    }

    setLoading(true);

    try {
      console.log('开始登录...', { username, password });
      const response = await authAPI.login(username, password);
      console.log('登录响应:', response);

      // 后端返回格式：{ access_token: "...", token_type: "bearer", user: {...} }
      if (response.access_token) {
        console.log('登录成功，保存token');

        // 先保存token，这样axios拦截器才能使用
        storage.setToken(response.access_token);

        // 优先使用登录响应中的用户信息
        let userInfo = response.user || null;

        // 如果登录响应没有用户信息，再调用 /me 接口
        if (!userInfo) {
          try {
            userInfo = await authAPI.getCurrentUser();
          } catch (userErr) {
            console.error('获取用户信息失败:', userErr);
            userInfo = { username };
          }
        }

        console.log('用户信息:', userInfo);

        // 保存用户信息并登录
        login(response.access_token, userInfo);

        // 根据用户角色跳转到不同页面
        if (userInfo.is_admin === 1 || userInfo.is_admin === true) {
          navigate('/');
        } else {
          navigate('/user-home');
        }
      } else {
        console.error('响应中没有 access_token:', response);
        setError('登录失败，未获取到令牌');
      }
    } catch (err) {
      console.error('登录错误详情:', err);
      console.error('错误响应:', err.response);
      const errorMsg = err.response?.data?.detail || err.message || '登录失败，请检查用户名和密码';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h1>📚 题库系统</h1>
          <p>请登录以继续</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {error && <div className="error-message">{error}</div>}

          <div className="form-group">
            <label htmlFor="username">用户名</label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="请输入用户名"
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">密码</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="请输入密码"
              disabled={loading}
            />
          </div>

          <button type="submit" className="login-button" disabled={loading}>
            {loading ? '登录中...' : '登录'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default LoginForm;
