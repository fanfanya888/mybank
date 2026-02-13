from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from datetime import timedelta
from app.schemas.user import Token, UserCreate, UserResponse, UserLogin
from app.services.auth_service import AuthService
from app.utils.security import create_access_token
from app.utils.dependencies import get_current_active_user
from app.database import get_db_cursor
from app.config import settings

router = APIRouter(prefix="/api/auth", tags=["认证"])


@router.post("/register", response_model=UserResponse, summary="用户注册")
async def register(user: UserCreate, cursor=Depends(get_db_cursor)):
    """用户注册"""
    auth_service = AuthService(cursor)

    # 检查用户名是否已存在
    existing_user = auth_service.get_user_by_username(user.username)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="用户名已存在"
        )

    # 创建用户
    new_user = auth_service.create_user(
        username=user.username,
        password=user.password,
        email=user.email
    )

    return new_user


@router.post("/login", response_model=Token, summary="用户登录")
async def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    cursor=Depends(get_db_cursor)
):
    """用户登录（OAuth2 标准格式）"""
    auth_service = AuthService(cursor)

    # 验证用户
    user = auth_service.authenticate_user(form_data.username, form_data.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="用户名或密码错误",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # 创建访问令牌
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user["username"], "user_id": user["id"]},
        expires_delta=access_token_expires
    )

    return {"access_token": access_token, "token_type": "bearer"}


@router.post("/login/json", summary="用户登录（JSON格式）")
async def login_json(user_login: UserLogin, cursor=Depends(get_db_cursor)):
    """用户登录（JSON 格式，方便前端调用）"""
    auth_service = AuthService(cursor)

    # 验证用户
    user = auth_service.authenticate_user(user_login.username, user_login.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="用户名或密码错误",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # 创建访问令牌
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user["username"], "user_id": user["id"]},
        expires_delta=access_token_expires
    )

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": user["id"],
            "username": user["username"],
            "is_admin": bool(user.get("is_admin", False))
        }
    }


@router.get("/debug/{username}", summary="调试：查看用户信息")
async def debug_user(username: str, cursor=Depends(get_db_cursor)):
    """临时调试接口，查看数据库中用户的实际字段值"""
    auth_service = AuthService(cursor)
    user = auth_service.get_user_by_username(username)
    if not user:
        return {"error": "用户不存在"}
    return {
        "id": user.get("id"),
        "username": user.get("username"),
        "is_admin": user.get("is_admin"),
        "is_admin_type": str(type(user.get("is_admin"))),
        "is_active": user.get("is_active"),
        "hashed_password_prefix": str(user.get("hashed_password", ""))[:20],
    }


@router.get("/me", summary="获取当前用户信息")
async def get_current_user_info(current_user: dict = Depends(get_current_active_user)):
    """获取当前登录用户信息"""
    from datetime import datetime

    # 构建安全的响应数据（排除敏感字段）
    user_data = {
        "id": current_user.get("id"),
        "username": current_user.get("username"),
        "email": current_user.get("email"),
        "is_active": bool(current_user.get("is_active", True)),
        "is_admin": bool(current_user.get("is_admin", False)),
        "created_at": None
    }

    # 转换 created_at 为字符串格式
    created_at = current_user.get("created_at")
    if created_at:
        if isinstance(created_at, datetime):
            user_data["created_at"] = created_at.isoformat()
        else:
            user_data["created_at"] = str(created_at)

    return user_data
