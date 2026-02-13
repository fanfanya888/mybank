from pydantic import BaseModel
from typing import Optional, List


class QuestionBase(BaseModel):
    """题目基础 Schema"""
    content: str
    answer: Optional[str] = None
    images: Optional[str] = None
    category_id: Optional[int] = None
    difficulty: Optional[int] = None


class QuestionCreate(QuestionBase):
    """创建题目 Schema"""
    tag_ids: Optional[List[int]] = []


class QuestionUpdate(BaseModel):
    """更新题目 Schema"""
    content: Optional[str] = None
    answer: Optional[str] = None
    images: Optional[str] = None
    category_id: Optional[int] = None
    difficulty: Optional[int] = None
    tag_ids: Optional[List[int]] = None


class QuestionResponse(QuestionBase):
    """题目响应 Schema"""
    id: int
    cat_name: Optional[str] = None
    tag_names: Optional[str] = None
    created_at: Optional[str] = None

    class Config:
        from_attributes = True


class QuestionListResponse(BaseModel):
    """题目列表响应 Schema"""
    total: int
    items: List[QuestionResponse]
