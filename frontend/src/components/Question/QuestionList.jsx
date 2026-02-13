import QuestionCard from './QuestionCard';

const QuestionList = ({ questions, loading, error }) => {
  if (loading) {
    return <div className="loading">正在检索题库数据...</div>;
  }

  if (error) {
    return <div className="empty-state">❌ {error}</div>;
  }

  if (!questions || questions.length === 0) {
    return <div className="empty-state">💡 该筛选组合下暂无题目。</div>;
  }

  return (
    <div style={{ width: '100%' }}>
      {questions.map(question => (
        <QuestionCard key={question.id} question={question} />
      ))}
    </div>
  );
};

export default QuestionList;
