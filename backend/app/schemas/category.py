from pydantic import BaseModel
from typing import Optional, List


class CategoryBase(BaseModel):
    """分类基础 Schema"""
    name: str
    parent_id: Optional[int] = None
    sort_order: int = 0
    description: Optional[str] = None


class CategoryCreate(CategoryBase):
    """创建分类 Schema"""
    pass


class CategoryUpdate(BaseModel):
    """更新分类 Schema"""
    name: Optional[str] = None
    parent_id: Optional[int] = None
    sort_order: Optional[int] = None
    description: Optional[str] = None


class CategoryResponse(CategoryBase):
    """分类响应 Schema"""
    id: int

    class Config:
        from_attributes = True


class CategoryTreeResponse(CategoryResponse):
    """分类树响应 Schema"""
    children: List['CategoryTreeResponse'] = []

    class Config:
        from_attributes = True
