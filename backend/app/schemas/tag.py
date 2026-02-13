from pydantic import BaseModel
from typing import Optional, List


class TagBase(BaseModel):
    """标签基础 Schema"""
    name: str
    parent_id: Optional[int] = None
    sort_order: int = 0
    description: Optional[str] = None


class TagCreate(TagBase):
    """创建标签 Schema"""
    pass


class TagUpdate(BaseModel):
    """更新标签 Schema"""
    name: Optional[str] = None
    parent_id: Optional[int] = None
    sort_order: Optional[int] = None
    description: Optional[str] = None


class TagResponse(TagBase):
    """标签响应 Schema"""
    id: int

    class Config:
        from_attributes = True


class TagTreeResponse(TagResponse):
    """标签树响应 Schema"""
    children: List['TagTreeResponse'] = []

    class Config:
        from_attributes = True
