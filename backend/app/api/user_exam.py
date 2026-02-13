from fastapi import APIRouter, Depends, HTTPException
from typing import List
from pydantic import BaseModel
from app.services.user_answer_service import UserAnswerService
from app.services.published_exam_service import PublishedExamService
from app.database import get_db_cursor
from app.utils.dependencies import get_current_active_user

router = APIRouter(prefix="/api/user-exam", tags=["用户答题"])


class SubmitAnswersRequest(BaseModel):
    answers: List[dict]  # [{"question_id": 1, "user_answer": "答案内容"}]


@router.post("/{exam_id}/start", summary="开始答题")
async def start_exam(
    exam_id: int,
    cursor=Depends(get_db_cursor),
    current_user=Depends(get_current_active_user)
):
    """开始答题，创建答题会话"""
    service = UserAnswerService(cursor)
    result = service.start_exam(exam_id, current_user['id'])
    return result


@router.get("/{exam_id}/status", summary="检查答题状态")
async def check_exam_status(
    exam_id: int,
    cursor=Depends(get_db_cursor),
    current_user=Depends(get_current_active_user)
):
    """检查用户是否已开始/提交该试卷"""
    service = UserAnswerService(cursor)
    status = service.check_exam_status(exam_id, current_user['id'])
    return status


@router.post("/{exam_id}/submit", summary="提交试卷")
async def submit_exam(
    exam_id: int,
    request: SubmitAnswersRequest,
    cursor=Depends(get_db_cursor),
    current_user=Depends(get_current_active_user)
):
    """提交试卷答案"""
    service = UserAnswerService(cursor)
    result = service.submit_exam(exam_id, current_user['id'], request.answers)
    return result


@router.get("/{exam_id}/my-answers", summary="获取我的答案")
async def get_my_answers(
    exam_id: int,
    cursor=Depends(get_db_cursor),
    current_user=Depends(get_current_active_user)
):
    """获取当前用户的答题记录"""
    service = UserAnswerService(cursor)
    answers = service.get_user_answers(exam_id, current_user['id'])
    return answers
