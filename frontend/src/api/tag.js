import axios from './axios';

export const tagAPI = {
  // 获取所有标签
  getAll() {
    return axios.get('/api/tags');
  },

  // 获取标签树
  getTree() {
    return axios.get('/api/tags/tree');
  }
};
