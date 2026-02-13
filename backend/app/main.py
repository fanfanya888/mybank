from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from pathlib import Path
from app.config import settings
from app.api import auth, categories, tags, questions, exam, published_exam, user_exam

# 创建 FastAPI 应用
app = FastAPI(
    title=settings.APP_TITLE,
    version=settings.APP_VERSION,
    description="题库管理系统后端 API",
    debug=settings.DEBUG
)

# 配置 CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 挂载静态文件目录（用于图片等资源）
static_path = Path(__file__).parent.parent.parent / "static"
if static_path.exists():
    app.mount("/static", StaticFiles(directory=str(static_path)), name="static")

# 注册路由
app.include_router(auth.router)
app.include_router(categories.router)
app.include_router(tags.router)
app.include_router(questions.router)
app.include_router(exam.router)
app.include_router(published_exam.router)
app.include_router(user_exam.router)


@app.get("/", summary="根路径")
async def root():
    """API 根路径"""
    return {
        "message": "题库系统 API",
        "version": settings.APP_VERSION,
        "docs": "/docs",
        "redoc": "/redoc"
    }


@app.get("/health", summary="健康检查")
async def health_check():
    """健康检查接口"""
    return {"status": "ok"}


# 全局异常处理
@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    """全局异常处理器"""
    return JSONResponse(
        status_code=500,
        content={
            "status": "error",
            "message": str(exc) if settings.DEBUG else "服务器内部错误"
        }
    )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=settings.DEBUG
    )
