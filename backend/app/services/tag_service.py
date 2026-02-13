from typing import List, Optional


class TagService:
    """标签服务"""

    def __init__(self, cursor):
        self.cursor = cursor

    def get_all_tags(self) -> List[dict]:
        """获取所有标签"""
        self.cursor.execute(
            "SELECT * FROM scenario_tags ORDER BY sort_order ASC, id ASC"
        )
        return self.cursor.fetchall()

    def get_tag_by_id(self, tag_id: int) -> Optional[dict]:
        """根据 ID 获取标签"""
        self.cursor.execute(
            "SELECT * FROM scenario_tags WHERE id = %s",
            (tag_id,)
        )
        return self.cursor.fetchone()

    def get_all_child_ids(self, parent_id: int) -> List[int]:
        """递归获取某个标签下所有的子标签 ID"""
        all_ids = [int(parent_id)]
        self.cursor.execute(
            "SELECT id FROM scenario_tags WHERE parent_id = %s",
            (parent_id,)
        )
        children = self.cursor.fetchall()
        for child in children:
            all_ids.extend(self.get_all_child_ids(child['id']))
        return all_ids

    def build_tag_tree(self, tags: List[dict], parent_id: int = 0) -> List[dict]:
        """构建标签树"""
        tree = []
        for tag in tags:
            if tag.get('parent_id') == parent_id:
                children = self.build_tag_tree(tags, tag['id'])
                tag_dict = dict(tag)
                if children:
                    tag_dict['children'] = children
                tree.append(tag_dict)
        return tree

    def get_tag_tree(self) -> List[dict]:
        """获取标签树"""
        tags = self.get_all_tags()
        return self.build_tag_tree(tags, 0)
