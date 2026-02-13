from typing import List, Optional


class PublishedExamService:
    """已发布试卷服务"""

    def __init__(self, cursor):
        self.cursor = cursor

    def generate_exam_title(self, category_name: str) -> str:
        """生成试卷标题，自动递增编号"""
        if not category_name:
            category_name = "综合"

        # 查询该分类下已有的试卷数量
        sql = """
            SELECT title FROM published_exams
            WHERE category_name = %s AND title LIKE %s
            ORDER BY id DESC
        """
        self.cursor.execute(sql, (category_name, f"{category_name}%"))
        existing_exams = self.cursor.fetchall()

        if not existing_exams:
            return f"{category_name}01"

        # 找出最大的编号
        max_num = 0
        for exam in existing_exams:
            title = exam['title']
            # 提取编号部分
            num_str = title.replace(category_name, '')
            if num_str.isdigit():
                max_num = max(max_num, int(num_str))

        # 返回下一个编号
        next_num = max_num + 1
        return f"{category_name}{next_num:02d}"

    def publish_exam(self, category_id: Optional[int], category_name: str,
                     tag_id: Optional[int], question_ids: List[int],
                     created_by: int) -> dict:
        """发布试卷"""
        # 生成试卷标题
        title = self.generate_exam_title(category_name)

        # 插入试卷记录
        sql = """
            INSERT INTO published_exams
            (title, category_id, category_name, tag_id, question_count, question_ids, created_by)
            VALUES (%s, %s, %s, %s, %s, %s, %s)
        """
        question_ids_str = ','.join(map(str, question_ids))
        self.cursor.execute(sql, (
            title, category_id, category_name, tag_id,
            len(question_ids), question_ids_str, created_by
        ))

        exam_id = self.cursor.lastrowid

        return {
            'id': exam_id,
            'title': title,
            'question_count': len(question_ids)
        }

    def get_published_exams(self, status: int = 1) -> List[dict]:
        """获取已发布的试卷列表"""
        sql = """
            SELECT id, title, category_name, question_count, created_at, status
            FROM published_exams
            WHERE status = %s
            ORDER BY created_at DESC
        """
        self.cursor.execute(sql, (status,))
        return self.cursor.fetchall()

    def get_exam_detail(self, exam_id: int) -> dict:
        """获取试卷详情"""
        sql = """
            SELECT id, title, category_id, category_name, tag_id,
                   question_count, question_ids, created_at, status
            FROM published_exams
            WHERE id = %s
        """
        self.cursor.execute(sql, (exam_id,))
        exam = self.cursor.fetchone()

        if not exam:
            return None

        # 获取题目详情
        question_ids = exam['question_ids'].split(',')
        placeholders = ','.join(['%s'] * len(question_ids))

        sql = f"""
            SELECT
                q.id, q.content, q.answer, q.images, q.category_id,
                c.name as cat_name,
                GROUP_CONCAT(DISTINCT t.name) as tag_names
            FROM new_questions q
            LEFT JOIN new_category c ON q.category_id = c.id
            LEFT JOIN question_scenario_rel rel ON q.id = rel.question_id
            LEFT JOIN scenario_tags t ON rel.tag_id = t.id
            WHERE q.id IN ({placeholders})
            GROUP BY q.id
            ORDER BY FIELD(q.id, {placeholders})
        """
        self.cursor.execute(sql, tuple(question_ids) + tuple(question_ids))
        questions = self.cursor.fetchall()

        exam['questions'] = questions
        return exam

    def update_exam_status(self, exam_id: int, status: int) -> bool:
        """更新试卷状态（发布/下架）"""
        sql = "UPDATE published_exams SET status = %s WHERE id = %s"
        self.cursor.execute(sql, (status, exam_id))
        return self.cursor.rowcount > 0

    def delete_exam(self, exam_id: int) -> bool:
        """删除试卷"""
        sql = "DELETE FROM published_exams WHERE id = %s"
        self.cursor.execute(sql, (exam_id,))
        return self.cursor.rowcount > 0
