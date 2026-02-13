import { Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Home from './pages/Home';
import UserHome from './pages/UserHome';
import Exam from './pages/Exam';
import UserExamList from './pages/UserExamList';
import UserExam from './pages/UserExam';
import ManageExams from './pages/ManageExams';
import ExamSubmissions from './pages/ExamSubmissions';

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<Home />} />
      <Route path="/user-home" element={<UserHome />} />
      <Route path="/exam" element={<Exam />} />
      <Route path="/user-exam-list" element={<UserExamList />} />
      <Route path="/user-exam/:examId" element={<UserExam />} />
      <Route path="/manage-exams" element={<ManageExams />} />
      <Route path="/manage-exam/:examId/submissions" element={<ExamSubmissions />} />
    </Routes>
  );
}

export default App;
