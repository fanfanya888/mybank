from fastapi import APIRouter, Depends, HTTPException
from typing import List
from app.schemas.tag import TagResponse, TagTreeResponse
from app.services.tag_service import TagService
from app.database import get_db_cursor

router = APIRouter(prefix="/api/tags", tags=["标签"])


@router.get("/", response_model=List[TagResponse], summary="获取所有标签")
async def get_tags(cursor=Depends(get_db_cursor)):
    """获取所有标签列表"""
    tag_service = TagService(cursor)
    tags = tag_service.get_all_tags()
    return tags


@router.get("/tree", response_model=List[TagTreeResponse], summary="获取标签树")
async def get_tag_tree(cursor=Depends(get_db_cursor)):
    """获取标签树形结构"""
    tag_service = TagService(cursor)
    tree = tag_service.get_tag_tree()
    return tree


@router.get("/{tag_id}", response_model=TagResponse, summary="获取单个标签")
async def get_tag(tag_id: int, cursor=Depends(get_db_cursor)):
    """根据 ID 获取标签详情"""
    tag_service = TagService(cursor)
    tag = tag_service.get_tag_by_id(tag_id)

    if not tag:
        raise HTTPException(status_code=404, detail="标签不存在")

    return tag


@router.get("/{tag_id}/children", response_model=List[int], summary="获取子标签ID")
async def get_tag_children(tag_id: int, cursor=Depends(get_db_cursor)):
    """获取某个标签的所有子标签 ID（递归）"""
    tag_service = TagService(cursor)
    child_ids = tag_service.get_all_child_ids(tag_id)
    return child_ids
