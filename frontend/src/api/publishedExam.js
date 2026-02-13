import axios from './axios';

export const publishedExamAPI = {
  // 发布试卷
  publishExam(data) {
    return axios.post('/api/published-exam/publish', data);
  },

  // 获取已发布试卷列表
  getPublishedExams(status = 1) {
    return axios.get('/api/published-exam/list', { params: { status } });
  },

  // 获取试卷详情
  getExamDetail(examId) {
    return axios.get(`/api/published-exam/${examId}`);
  },

  // 更新试卷状态
  updateExamStatus(examId, status) {
    return axios.put(`/api/published-exam/${examId}/status`, null, { params: { status } });
  },

  // 删除试卷
  deleteExam(examId) {
    return axios.delete(`/api/published-exam/${examId}`);
  },

  // 获取试卷提交记录
  getExamSubmissions(examId) {
    return axios.get(`/api/published-exam/${examId}/submissions`);
  },

  // 获取用户答题详情
  getUserSubmissionDetail(examId, userId) {
    return axios.get(`/api/published-exam/${examId}/submission/${userId}`);
  }
};

export const userExamAPI = {
  // 开始答题
  startExam(examId) {
    return axios.post(`/api/user-exam/${examId}/start`);
  },

  // 检查答题状态
  checkExamStatus(examId) {
    return axios.get(`/api/user-exam/${examId}/status`);
  },

  // 提交试卷
  submitExam(examId, answers) {
    return axios.post(`/api/user-exam/${examId}/submit`, { answers });
  },

  // 获取我的答案
  getMyAnswers(examId) {
    return axios.get(`/api/user-exam/${examId}/my-answers`);
  }
};
