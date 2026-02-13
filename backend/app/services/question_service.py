from typing import List, Optional, Tuple


class QuestionService:
    """题目服务"""

    def __init__(self, cursor):
        self.cursor = cursor

    def get_questions(
        self,
        category_id: Optional[int] = None,
        tag_id: Optional[int] = None,
        limit: int = 100,
        offset: int = 0
    ) -> Tuple[List[dict], int]:
        """查询题目列表"""
        from app.services.category_service import CategoryService
        from app.services.tag_service import TagService

        where_clauses = []
        params = []

        # 处理分类筛选（包含子分类）
        if category_id:
            category_service = CategoryService(self.cursor)
            child_cat_ids = category_service.get_all_child_ids(category_id)
            placeholders = ', '.join(['%s'] * len(child_cat_ids))
            where_clauses.append(f"q.category_id IN ({placeholders})")
            params.extend(child_cat_ids)

        # 处理标签筛选（包含子标签）
        if tag_id:
            tag_service = TagService(self.cursor)
            child_tag_ids = tag_service.get_all_child_ids(tag_id)
            placeholders = ', '.join(['%s'] * len(child_tag_ids))
            where_clauses.append(f"q.id IN (SELECT question_id FROM question_scenario_rel WHERE tag_id IN ({placeholders}))")
            params.extend(child_tag_ids)

        # 构建 WHERE 子句
        where_sql = ""
        if where_clauses:
            where_sql = " WHERE " + " AND ".join(where_clauses)

        # 获取总数
        count_sql = f"""
            SELECT COUNT(DISTINCT q.id) as total
            FROM new_questions q
            LEFT JOIN question_scenario_rel rel ON q.id = rel.question_id
            {where_sql}
        """
        self.cursor.execute(count_sql, tuple(params))
        result = self.cursor.fetchone()
        total = result['total'] if result else 0

        # 查询题目列表
        sql = f"""
            SELECT
                q.id, q.content, q.answer, q.images, q.category_id,
                c.name as cat_name,
                GROUP_CONCAT(DISTINCT t.name) as tag_names
            FROM new_questions q
            LEFT JOIN new_category c ON q.category_id = c.id
            LEFT JOIN question_scenario_rel rel ON q.id = rel.question_id
            LEFT JOIN scenario_tags t ON rel.tag_id = t.id
            {where_sql}
            GROUP BY q.id
            ORDER BY q.id DESC
            LIMIT %s OFFSET %s
        """
        params.extend([limit, offset])
        self.cursor.execute(sql, tuple(params))
        questions = self.cursor.fetchall()

        return questions, total

    def get_question_by_id(self, question_id: int) -> Optional[dict]:
        """根据 ID 获取题目"""
        sql = """
            SELECT
                q.id, q.content, q.answer, q.images, q.category_id,
                c.name as cat_name,
                GROUP_CONCAT(t.name) as tag_names
            FROM new_questions q
            LEFT JOIN new_category c ON q.category_id = c.id
            LEFT JOIN question_scenario_rel rel ON q.id = rel.question_id
            LEFT JOIN scenario_tags t ON rel.tag_id = t.id
            WHERE q.id = %s
            GROUP BY q.id
        """
        self.cursor.execute(sql, (question_id,))
        return self.cursor.fetchone()

    def get_random_questions(self, count: int = 10) -> List[dict]:
        """随机获取指定数量的题目"""
        sql = """
            SELECT
                q.id, q.content, q.answer, q.images, q.category_id,
                c.name as cat_name,
                GROUP_CONCAT(t.name) as tag_names
            FROM new_questions q
            LEFT JOIN new_category c ON q.category_id = c.id
            LEFT JOIN question_scenario_rel rel ON q.id = rel.question_id
            LEFT JOIN scenario_tags t ON rel.tag_id = t.id
            GROUP BY q.id
            ORDER BY RAND()
            LIMIT %s
        """
        self.cursor.execute(sql, (count,))
        return self.cursor.fetchall()
