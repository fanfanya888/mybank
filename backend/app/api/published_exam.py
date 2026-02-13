from fastapi import APIRouter, Depends, HTTPException
from typing import Optional, List
from pydantic import BaseModel
from app.services.published_exam_service import PublishedExamService
from app.services.user_answer_service import UserAnswerService
from app.database import get_db_cursor
from app.utils.dependencies import get_current_active_user

router = APIRouter(prefix="/api/published-exam", tags=["已发布试卷"])


class PublishExamRequest(BaseModel):
    category_id: Optional[int] = None
    category_name: str
    tag_id: Optional[int] = None
    question_ids: List[int]


class SubmitAnswerRequest(BaseModel):
    answers: List[dict]  # [{"question_id": 1, "user_answer": "答案内容"}]


@router.post("/publish", summary="发布试卷（管理端）")
async def publish_exam(
    request: PublishExamRequest,
    cursor=Depends(get_db_cursor),
    current_user=Depends(get_current_active_user)
):
    """
    发布试卷
    - 自动生成试卷标题（如：数学01、数学02...）
    - 保存题目ID列表
    """
    service = PublishedExamService(cursor)
    result = service.publish_exam(
        category_id=request.category_id,
        category_name=request.category_name,
        tag_id=request.tag_id,
        question_ids=request.question_ids,
        created_by=current_user['id']
    )
    return result


@router.get("/list", summary="获取已发布试卷列表")
async def get_published_exams(
    status: int = 1,
    cursor=Depends(get_db_cursor),
    current_user=Depends(get_current_active_user)
):
    """获取已发布的试卷列表"""
    service = PublishedExamService(cursor)
    exams = service.get_published_exams(status)
    return exams


@router.get("/{exam_id}", summary="获取试卷详情")
async def get_exam_detail(
    exam_id: int,
    cursor=Depends(get_db_cursor),
    current_user=Depends(get_current_active_user)
):
    """获取试卷详情（包含所有题目）"""
    service = PublishedExamService(cursor)
    exam = service.get_exam_detail(exam_id)

    if not exam:
        raise HTTPException(status_code=404, detail="试卷不存在")

    return exam


@router.put("/{exam_id}/status", summary="更新试卷状态（管理端）")
async def update_exam_status(
    exam_id: int,
    status: int,
    cursor=Depends(get_db_cursor),
    current_user=Depends(get_current_active_user)
):
    """更新试卷状态（1-已发布，0-已下架）"""
    service = PublishedExamService(cursor)
    success = service.update_exam_status(exam_id, status)

    if not success:
        raise HTTPException(status_code=404, detail="试卷不存在")

    return {"success": True, "message": "状态更新成功"}


@router.delete("/{exam_id}", summary="删除试卷（管理端）")
async def delete_exam(
    exam_id: int,
    cursor=Depends(get_db_cursor),
    current_user=Depends(get_current_active_user)
):
    """删除试卷"""
    service = PublishedExamService(cursor)
    success = service.delete_exam(exam_id)

    if not success:
        raise HTTPException(status_code=404, detail="试卷不存在")

    return {"success": True, "message": "删除成功"}


@router.get("/{exam_id}/submissions", summary="获取试卷提交记录（管理端）")
async def get_exam_submissions(
    exam_id: int,
    cursor=Depends(get_db_cursor),
    current_user=Depends(get_current_active_user)
):
    """获取试卷的所有提交记录"""
    service = UserAnswerService(cursor)
    submissions = service.get_exam_submissions(exam_id)
    return submissions


@router.get("/{exam_id}/submission/{user_id}", summary="获取用户答题详情（管理端）")
async def get_user_submission_detail(
    exam_id: int,
    user_id: int,
    cursor=Depends(get_db_cursor),
    current_user=Depends(get_current_active_user)
):
    """获取用户的答题详情"""
    service = UserAnswerService(cursor)
    detail = service.get_user_submission_detail(exam_id, user_id)

    if not detail:
        raise HTTPException(status_code=404, detail="记录不存在")

    return detail
