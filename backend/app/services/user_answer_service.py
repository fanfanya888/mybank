from typing import List, Optional
from datetime import datetime


class UserAnswerService:
    """用户答题服务"""

    def __init__(self, cursor):
        self.cursor = cursor

    def start_exam(self, exam_id: int, user_id: int) -> dict:
        """开始答题（创建答题会话）"""
        # 检查是否已经有答题会话
        sql = """
            SELECT id, status FROM exam_sessions
            WHERE exam_id = %s AND user_id = %s
            ORDER BY started_at DESC LIMIT 1
        """
        self.cursor.execute(sql, (exam_id, user_id))
        session = self.cursor.fetchone()

        if session and session['status'] == 0:
            # 已有未完成的会话，返回该会话
            return {'session_id': session['id'], 'is_new': False}

        # 创建新的答题会话
        sql = """
            INSERT INTO exam_sessions (exam_id, user_id, status)
            VALUES (%s, %s, 0)
        """
        self.cursor.execute(sql, (exam_id, user_id))
        session_id = self.cursor.lastrowid

        return {'session_id': session_id, 'is_new': True}

    def save_answer(self, exam_id: int, user_id: int, question_id: int, user_answer: str):
        """保存单题答案"""
        # 先检查是否已有答案
        sql = """
            SELECT id FROM user_answers
            WHERE exam_id = %s AND user_id = %s AND question_id = %s
        """
        self.cursor.execute(sql, (exam_id, user_id, question_id))
        existing = self.cursor.fetchone()

        if existing:
            # 更新答案
            sql = """
                UPDATE user_answers
                SET user_answer = %s, submitted_at = CURRENT_TIMESTAMP
                WHERE id = %s
            """
            self.cursor.execute(sql, (user_answer, existing['id']))
        else:
            # 插入新答案
            sql = """
                INSERT INTO user_answers (exam_id, user_id, question_id, user_answer)
                VALUES (%s, %s, %s, %s)
            """
            self.cursor.execute(sql, (exam_id, user_id, question_id, user_answer))

    def submit_exam(self, exam_id: int, user_id: int, answers: List[dict]) -> dict:
        """提交试卷"""
        # 批量保存答案
        for answer in answers:
            self.save_answer(exam_id, user_id, answer['question_id'], answer['user_answer'])

        # 更新答题会话状态
        sql = """
            UPDATE exam_sessions
            SET status = 1, submitted_at = CURRENT_TIMESTAMP
            WHERE exam_id = %s AND user_id = %s AND status = 0
        """
        self.cursor.execute(sql, (exam_id, user_id))

        return {
            'success': True,
            'message': '提交成功',
            'submitted_at': datetime.now().isoformat()
        }

    def get_user_answers(self, exam_id: int, user_id: int) -> List[dict]:
        """获取用户的答题记录"""
        sql = """
            SELECT question_id, user_answer, submitted_at
            FROM user_answers
            WHERE exam_id = %s AND user_id = %s
            ORDER BY question_id
        """
        self.cursor.execute(sql, (exam_id, user_id))
        return self.cursor.fetchall()

    def get_exam_submissions(self, exam_id: int) -> List[dict]:
        """获取试卷的所有提交记录（管理端查看）"""
        sql = """
            SELECT
                es.id as session_id,
                es.user_id,
                u.username,
                es.started_at,
                es.submitted_at,
                es.status,
                COUNT(ua.id) as answer_count
            FROM exam_sessions es
            LEFT JOIN users u ON es.user_id = u.id
            LEFT JOIN user_answers ua ON es.exam_id = ua.exam_id AND es.user_id = ua.user_id
            WHERE es.exam_id = %s
            GROUP BY es.id, es.user_id, u.username, es.started_at, es.submitted_at, es.status
            ORDER BY es.submitted_at DESC
        """
        self.cursor.execute(sql, (exam_id,))
        return self.cursor.fetchall()

    def get_user_submission_detail(self, exam_id: int, user_id: int) -> dict:
        """获取用户答题详情（管理端查看）"""
        # 获取试卷信息
        from app.services.published_exam_service import PublishedExamService
        exam_service = PublishedExamService(self.cursor)
        exam = exam_service.get_exam_detail(exam_id)

        if not exam:
            return None

        # 获取用户答案
        user_answers = self.get_user_answers(exam_id, user_id)
        answer_dict = {ans['question_id']: ans['user_answer'] for ans in user_answers}

        # 将用户答案合并到题目中
        for question in exam['questions']:
            question['user_answer'] = answer_dict.get(question['id'], '')

        # 获取提交信息
        sql = """
            SELECT started_at, submitted_at, status
            FROM exam_sessions
            WHERE exam_id = %s AND user_id = %s
            ORDER BY started_at DESC LIMIT 1
        """
        self.cursor.execute(sql, (exam_id, user_id))
        session = self.cursor.fetchone()

        return {
            'exam': exam,
            'session': session,
            'user_id': user_id
        }

    def check_exam_status(self, exam_id: int, user_id: int) -> dict:
        """检查用户答题状态"""
        sql = """
            SELECT id, status, started_at, submitted_at
            FROM exam_sessions
            WHERE exam_id = %s AND user_id = %s
            ORDER BY started_at DESC LIMIT 1
        """
        self.cursor.execute(sql, (exam_id, user_id))
        session = self.cursor.fetchone()

        if not session:
            return {'has_started': False, 'has_submitted': False}

        return {
            'has_started': True,
            'has_submitted': session['status'] == 1,
            'started_at': session['started_at'],
            'submitted_at': session['submitted_at']
        }
