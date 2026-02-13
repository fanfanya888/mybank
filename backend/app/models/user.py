from typing import Optional


class User:
    """用户模型"""

    def __init__(
        self,
        id: int,
        username: str,
        email: Optional[str] = None,
        hashed_password: Optional[str] = None,
        is_active: bool = True,
        is_admin: bool = False,
        created_at: Optional[str] = None
    ):
        self.id = id
        self.username = username
        self.email = email
        self.hashed_password = hashed_password
        self.is_active = is_active
        self.is_admin = is_admin
        self.created_at = created_at

    @classmethod
    def from_dict(cls, data: dict):
        """从字典创建实例"""
        return cls(
            id=data['id'],
            username=data['username'],
            email=data.get('email'),
            hashed_password=data.get('hashed_password'),
            is_active=data.get('is_active', True),
            is_admin=data.get('is_admin', False),
            created_at=data.get('created_at')
        )
