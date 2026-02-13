from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime


class UserBase(BaseModel):
    """用户基础 Schema"""
    username: str
    email: Optional[EmailStr] = None


class UserCreate(UserBase):
    """创建用户 Schema"""
    password: str


class UserLogin(BaseModel):
    """用户登录 Schema"""
    username: str
    password: str


class UserResponse(UserBase):
    """用户响应 Schema"""
    id: int
    is_active: bool = True
    is_admin: bool = False
    created_at: Optional[str] = None

    class Config:
        from_attributes = True


class Token(BaseModel):
    """Token Schema"""
    access_token: str
    token_type: str = "bearer"


class TokenData(BaseModel):
    """Token 数据 Schema"""
    username: Optional[str] = None
    user_id: Optional[int] = None
