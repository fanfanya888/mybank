import axios from './axios';

export const authAPI = {
  // 登录
  login(username, password) {
    return axios.post('/api/auth/login/json', { username, password });
  },

  // 获取当前用户信息
  getCurrentUser() {
    return axios.get('/api/auth/me');
  }
};
