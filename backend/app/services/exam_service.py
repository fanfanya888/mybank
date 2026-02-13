from typing import List
from app.services.question_service import QuestionService


class ExamService:
    """试卷服务"""

    def __init__(self, cursor):
        self.cursor = cursor
        self.question_service = QuestionService(cursor)

    def generate_exam(self, count: int = 10) -> List[dict]:
        """生成试卷（随机抽取题目）"""
        questions = self.question_service.get_random_questions(count)
        return questions

    def generate_exam_by_category(self, category_id: int, count: int = 10) -> List[dict]:
        """根据分类生成试卷"""
        from app.services.category_service import CategoryService

        category_service = CategoryService(self.cursor)
        child_cat_ids = category_service.get_all_child_ids(category_id)
        placeholders = ', '.join(['%s'] * len(child_cat_ids))

        sql = """
            SELECT
                q.id, q.content, q.answer, q.images, q.category_id,
                c.name as cat_name,
                GROUP_CONCAT(DISTINCT t.name) as tag_names
            FROM new_questions q
            LEFT JOIN new_category c ON q.category_id = c.id
            LEFT JOIN question_scenario_rel rel ON q.id = rel.question_id
            LEFT JOIN scenario_tags t ON rel.tag_id = t.id
            WHERE q.category_id IN ({})
            GROUP BY q.id
            ORDER BY RAND()
            LIMIT %s
        """.format(placeholders)

        params = child_cat_ids + [count]
        self.cursor.execute(sql, tuple(params))
        questions = self.cursor.fetchall()
        return questions

    def generate_exam_by_tag(self, tag_id: int, count: int = 10) -> List[dict]:
        """根据标签生成试卷"""
        from app.services.tag_service import TagService

        tag_service = TagService(self.cursor)
        child_tag_ids = tag_service.get_all_child_ids(tag_id)
        placeholders = ', '.join(['%s'] * len(child_tag_ids))

        sql = """
            SELECT
                q.id, q.content, q.answer, q.images, q.category_id,
                c.name as cat_name,
                GROUP_CONCAT(DISTINCT t.name) as tag_names
            FROM new_questions q
            LEFT JOIN new_category c ON q.category_id = c.id
            LEFT JOIN question_scenario_rel rel ON q.id = rel.question_id
            LEFT JOIN scenario_tags t ON rel.tag_id = t.id
            WHERE q.id IN (
                SELECT question_id FROM question_scenario_rel WHERE tag_id IN ({})
            )
            GROUP BY q.id
            ORDER BY RAND()
            LIMIT %s
        """.format(placeholders)

        params = child_tag_ids + [count]
        self.cursor.execute(sql, tuple(params))
        questions = self.cursor.fetchall()
        return questions

    def generate_exam_by_category_and_tag(self, category_id: int, tag_id: int, count: int = 10) -> List[dict]:
        """根据分类和标签同时筛选生成试卷"""
        from app.services.category_service import CategoryService
        from app.services.tag_service import TagService

        category_service = CategoryService(self.cursor)
        tag_service = TagService(self.cursor)

        child_cat_ids = category_service.get_all_child_ids(category_id)
        child_tag_ids = tag_service.get_all_child_ids(tag_id)

        cat_placeholders = ', '.join(['%s'] * len(child_cat_ids))
        tag_placeholders = ', '.join(['%s'] * len(child_tag_ids))

        sql = """
            SELECT
                q.id, q.content, q.answer, q.images, q.category_id,
                c.name as cat_name,
                GROUP_CONCAT(DISTINCT t.name) as tag_names
            FROM new_questions q
            LEFT JOIN new_category c ON q.category_id = c.id
            LEFT JOIN question_scenario_rel rel ON q.id = rel.question_id
            LEFT JOIN scenario_tags t ON rel.tag_id = t.id
            WHERE q.category_id IN ({})
            AND q.id IN (
                SELECT question_id FROM question_scenario_rel WHERE tag_id IN ({})
            )
            GROUP BY q.id
            ORDER BY RAND()
            LIMIT %s
        """.format(cat_placeholders, tag_placeholders)

        params = child_cat_ids + child_tag_ids + [count]
        self.cursor.execute(sql, tuple(params))
        questions = self.cursor.fetchall()
        return questions
