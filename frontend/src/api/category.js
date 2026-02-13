import axios from './axios';

export const categoryAPI = {
  // 获取所有分类
  getAll() {
    return axios.get('/api/categories');
  },

  // 获取分类树
  getTree() {
    return axios.get('/api/categories/tree');
  }
};
