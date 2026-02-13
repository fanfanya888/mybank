from typing import Optional


class Category:
    """分类模型"""

    def __init__(
        self,
        id: int,
        name: str,
        parent_id: Optional[int] = None,
        sort_order: int = 0,
        description: Optional[str] = None
    ):
        self.id = id
        self.name = name
        self.parent_id = parent_id
        self.sort_order = sort_order
        self.description = description

    @classmethod
    def from_dict(cls, data: dict):
        """从字典创建实例"""
        return cls(
            id=data['id'],
            name=data['name'],
            parent_id=data.get('parent_id'),
            sort_order=data.get('sort_order', 0),
            description=data.get('description')
        )
