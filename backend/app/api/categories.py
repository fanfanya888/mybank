from fastapi import APIRouter, Depends, HTTPException
from typing import List
from app.schemas.category import CategoryResponse, CategoryTreeResponse
from app.services.category_service import CategoryService
from app.database import get_db_cursor

router = APIRouter(prefix="/api/categories", tags=["分类"])


@router.get("/", response_model=List[CategoryResponse], summary="获取所有分类")
async def get_categories(cursor=Depends(get_db_cursor)):
    """获取所有分类列表"""
    category_service = CategoryService(cursor)
    categories = category_service.get_all_categories()
    return categories


@router.get("/tree", response_model=List[CategoryTreeResponse], summary="获取分类树")
async def get_category_tree(cursor=Depends(get_db_cursor)):
    """获取分类树形结构"""
    category_service = CategoryService(cursor)
    tree = category_service.get_category_tree()
    return tree


@router.get("/{category_id}", response_model=CategoryResponse, summary="获取单个分类")
async def get_category(category_id: int, cursor=Depends(get_db_cursor)):
    """根据 ID 获取分类详情"""
    category_service = CategoryService(cursor)
    category = category_service.get_category_by_id(category_id)

    if not category:
        raise HTTPException(status_code=404, detail="分类不存在")

    return category


@router.get("/{category_id}/children", response_model=List[int], summary="获取子分类ID")
async def get_category_children(category_id: int, cursor=Depends(get_db_cursor)):
    """获取某个分类的所有子分类 ID（递归）"""
    category_service = CategoryService(cursor)
    child_ids = category_service.get_all_child_ids(category_id)
    return child_ids
