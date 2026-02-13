from typing import Optional


class Question:
    """题目模型"""

    def __init__(
        self,
        id: int,
        content: str,
        answer: Optional[str] = None,
        images: Optional[str] = None,
        category_id: Optional[int] = None,
        difficulty: Optional[int] = None,
        created_at: Optional[str] = None
    ):
        self.id = id
        self.content = content
        self.answer = answer
        self.images = images
        self.category_id = category_id
        self.difficulty = difficulty
        self.created_at = created_at

    @classmethod
    def from_dict(cls, data: dict):
        """从字典创建实例"""
        return cls(
            id=data['id'],
            content=data['content'],
            answer=data.get('answer'),
            images=data.get('images'),
            category_id=data.get('category_id'),
            difficulty=data.get('difficulty'),
            created_at=data.get('created_at')
        )
