from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from typing import Optional
from app.utils.security import decode_access_token
from app.services.auth_service import AuthService
from app.database import get_db_cursor

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")


async def get_current_user(
    token: str = Depends(oauth2_scheme),
    cursor = Depends(get_db_cursor)
):
    """获取当前用户"""
    from datetime import datetime

    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="无法验证凭据",
        headers={"WWW-Authenticate": "Bearer"},
    )

    payload = decode_access_token(token)
    if payload is None:
        raise credentials_exception

    username: str = payload.get("sub")
    user_id: int = payload.get("user_id")

    if username is None or user_id is None:
        raise credentials_exception

    auth_service = AuthService(cursor)
    user = auth_service.get_user_by_username(username)

    if user is None:
        raise credentials_exception

    # 转换 created_at 为字符串格式
    if user.get("created_at") and isinstance(user["created_at"], datetime):
        user["created_at"] = user["created_at"].isoformat()

    return user


async def get_current_active_user(current_user: dict = Depends(get_current_user)):
    """获取当前活跃用户"""
    if not current_user.get("is_active", True):
        raise HTTPException(status_code=400, detail="用户未激活")
    return current_user


async def get_current_admin_user(current_user: dict = Depends(get_current_active_user)):
    """获取当前管理员用户"""
    if not current_user.get("is_admin", False):
        raise HTTPException(status_code=403, detail="权限不足")
    return current_user
