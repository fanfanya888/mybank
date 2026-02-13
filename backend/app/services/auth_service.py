from typing import Optional
from app.utils.security import verify_password, get_password_hash


class AuthService:
    """认证服务"""

    def __init__(self, cursor):
        self.cursor = cursor

    def get_user_by_username(self, username: str) -> Optional[dict]:
        """根据用户名获取用户"""
        self.cursor.execute(
            "SELECT * FROM users WHERE username = %s",
            (username,)
        )
        return self.cursor.fetchone()

    def get_user_by_id(self, user_id: int) -> Optional[dict]:
        """根据 ID 获取用户"""
        self.cursor.execute(
            "SELECT * FROM users WHERE id = %s",
            (user_id,)
        )
        return self.cursor.fetchone()

    def authenticate_user(self, username: str, password: str) -> Optional[dict]:
        """验证用户"""
        user = self.get_user_by_username(username)
        if not user:
            return None
        if not verify_password(password, user['hashed_password']):
            return None
        return user

    def create_user(self, username: str, password: str, email: Optional[str] = None) -> dict:
        """创建用户"""
        hashed_password = get_password_hash(password)
        self.cursor.execute(
            """
            INSERT INTO users (username, email, hashed_password, is_active, is_admin)
            VALUES (%s, %s, %s, %s, %s)
            """,
            (username, email, hashed_password, True, False)
        )
        user_id = self.cursor.lastrowid
        return self.get_user_by_id(user_id)
