import axios from './axios';

export const examAPI = {
  // 随机抽题生成试卷
  generateExam(params) {
    return axios.get('/api/exam/generate', { params });
  },

  // 获取试卷详情
  getExam(id) {
    return axios.get(`/api/exam/${id}`);
  }
};
