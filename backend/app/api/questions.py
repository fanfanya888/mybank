from fastapi import APIRouter, Depends, HTTPException, Query
from typing import Optional
from app.schemas.question import QuestionResponse, QuestionListResponse
from app.services.question_service import QuestionService
from app.database import get_db_cursor

router = APIRouter(prefix="/api/questions", tags=["题目"])


@router.get("/", response_model=QuestionListResponse, summary="查询题目列表")
async def get_questions(
    category_id: Optional[int] = Query(None, description="分类ID"),
    tag_id: Optional[int] = Query(None, description="标签ID"),
    limit: int = Query(100, ge=1, le=500, description="每页数量"),
    offset: int = Query(0, ge=0, description="偏移量"),
    cursor=Depends(get_db_cursor)
):
    """
    查询题目列表，支持按分类和标签筛选
    - 分类筛选会自动包含所有子分类
    - 标签筛选会自动包含所有子标签
    """
    question_service = QuestionService(cursor)
    questions, total = question_service.get_questions(
        category_id=category_id,
        tag_id=tag_id,
        limit=limit,
        offset=offset
    )

    return {
        "total": total,
        "items": questions
    }


@router.get("/{question_id}", response_model=QuestionResponse, summary="获取单个题目")
async def get_question(question_id: int, cursor=Depends(get_db_cursor)):
    """根据 ID 获取题目详情"""
    question_service = QuestionService(cursor)
    question = question_service.get_question_by_id(question_id)

    if not question:
        raise HTTPException(status_code=404, detail="题目不存在")

    return question
