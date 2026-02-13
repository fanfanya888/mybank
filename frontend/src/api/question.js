import axios from './axios';

export const questionAPI = {
  // 查询题目
  getQuestions(params) {
    return axios.get('/api/questions', { params });
  },

  // 获取单个题目
  getById(id) {
    return axios.get(`/api/questions/${id}`);
  }
};
