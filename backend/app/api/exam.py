from fastapi import APIRouter, Depends, Query
from typing import Optional
from app.services.exam_service import ExamService
from app.database import get_db_cursor

router = APIRouter(prefix="/api/exam", tags=["试卷"])


@router.get("/generate", summary="生成随机试卷")
async def generate_exam(
    count: int = Query(10, ge=1, le=100, description="题目数量"),
    category_id: Optional[int] = Query(None, description="分类ID（可选）"),
    tag_id: Optional[int] = Query(None, description="标签ID（可选）"),
    cursor=Depends(get_db_cursor)
):
    """
    生成随机试卷
    - 不指定分类和标签：从所有题目中随机抽取
    - 指定分类：从该分类及其子分类中随机抽取
    - 指定标签：从该标签及其子标签中随机抽取
    - 同时指定分类和标签：从满足两个条件的题目中随机抽取
    """
    exam_service = ExamService(cursor)

    # 支持同时按分类和标签筛选
    if category_id and tag_id:
        exam = exam_service.generate_exam_by_category_and_tag(category_id, tag_id, count)
    elif category_id:
        exam = exam_service.generate_exam_by_category(category_id, count)
    elif tag_id:
        exam = exam_service.generate_exam_by_tag(tag_id, count)
    else:
        exam = exam_service.generate_exam(count)

    # 直接返回数组，不包装在 data 中
    return exam
