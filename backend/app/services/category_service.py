from typing import List, Optional


class CategoryService:
    """分类服务"""

    def __init__(self, cursor):
        self.cursor = cursor

    def get_all_categories(self) -> List[dict]:
        """获取所有分类"""
        self.cursor.execute(
            "SELECT * FROM new_category ORDER BY sort_order ASC, id ASC"
        )
        return self.cursor.fetchall()

    def get_category_by_id(self, category_id: int) -> Optional[dict]:
        """根据 ID 获取分类"""
        self.cursor.execute(
            "SELECT * FROM new_category WHERE id = %s",
            (category_id,)
        )
        return self.cursor.fetchone()

    def get_all_child_ids(self, parent_id: int) -> List[int]:
        """递归获取某个分类下所有的子分类 ID"""
        all_ids = [int(parent_id)]
        self.cursor.execute(
            "SELECT id FROM new_category WHERE parent_id = %s",
            (parent_id,)
        )
        children = self.cursor.fetchall()
        for child in children:
            all_ids.extend(self.get_all_child_ids(child['id']))
        return all_ids

    def build_category_tree(self, categories: List[dict], parent_id: int = 0) -> List[dict]:
        """构建分类树"""
        tree = []
        for category in categories:
            if category.get('parent_id') == parent_id:
                children = self.build_category_tree(categories, category['id'])
                category_dict = dict(category)
                if children:
                    category_dict['children'] = children
                tree.append(category_dict)
        return tree

    def get_category_tree(self) -> List[dict]:
        """获取分类树"""
        categories = self.get_all_categories()
        return self.build_category_tree(categories, 0)
