# 题库系统后端 API

基于 FastAPI 的题库管理系统后端服务。

## 功能特性

- 用户认证（JWT）
- 分类管理（支持树形结构和递归查询）
- 标签管理（支持树形结构和递归查询）
- 题目查询（支持按分类和标签筛选）
- 随机试卷生成
- CORS 支持
- 统一的 JSON 响应格式

## 技术栈

- FastAPI 0.109.0
- PyMySQL 1.1.0
- Pydantic 2.5.3
- Python-Jose（JWT）
- Passlib（密码加密）

## 安装

1. 安装依赖：

```bash
cd backend
pip install -r requirements.txt
```

2. 配置环境变量：

复制 `.env.example` 为 `.env` 并修改配置：

```bash
cp .env.example .env
```

3. 初始化数据库：

```bash
mysql -u root -p question_bank_v3 < init_db.sql
```

## 运行

开发模式（自动重载）：

```bash
cd backend
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

或者直接运行：

```bash
cd backend
python app/main.py
```

## API 文档

启动服务后访问：

- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## 项目结构

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py              # FastAPI 应用入口
│   ├── config.py            # 配置文件
│   ├── database.py          # 数据库连接
│   ├── models/              # 数据模型
│   │   ├── __init__.py
│   │   ├── category.py
│   │   ├── tag.py
│   │   ├── question.py
│   │   └── user.py
│   ├── schemas/             # Pydantic schemas
│   │   ├── __init__.py
│   │   ├── category.py
│   │   ├── tag.py
│   │   ├── question.py
│   │   └── user.py
│   ├── api/                 # API 路由
│   │   ├── __init__.py
│   │   ├── auth.py          # 登录认证
│   │   ├── categories.py    # 分类相关
│   │   ├── tags.py          # 标签相关
│   │   ├── questions.py     # 题目相关
│   │   └── exam.py          # 试卷生成
│   ├── services/            # 业务逻辑
│   │   ├── __init__.py
│   │   ├── category_service.py
│   │   ├── tag_service.py
│   │   ├── question_service.py
│   │   ├── auth_service.py
│   │   └── exam_service.py
│   └── utils/               # 工具函数
│       ├── __init__.py
│       ├── security.py      # JWT, 密码加密
│       └── dependencies.py  # FastAPI 依赖
├── requirements.txt
├── .env                     # 环境变量（不提交到 git）
├── .env.example             # 环境变量示例
├── init_db.sql              # 数据库初始化脚本
└── README.md
```

## API 端点

### 认证

- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录（OAuth2 格式）
- `POST /api/auth/login/json` - 用户登录（JSON 格式）
- `GET /api/auth/me` - 获取当前用户信息

### 分类

- `GET /api/categories/` - 获取所有分类
- `GET /api/categories/tree` - 获取分类树
- `GET /api/categories/{id}` - 获取单个分类
- `GET /api/categories/{id}/children` - 获取子分类 ID

### 标签

- `GET /api/tags/` - 获取所有标签
- `GET /api/tags/tree` - 获取标签树
- `GET /api/tags/{id}` - 获取单个标签
- `GET /api/tags/{id}/children` - 获取子标签 ID

### 题目

- `GET /api/questions/` - 查询题目列表（支持分类和标签筛选）
- `GET /api/questions/{id}` - 获取单个题目

### 试卷

- `GET /api/exam/generate` - 生成随机试卷

## 默认账号

- 管理员：`admin` / `admin123`
- 测试用户：`test` / `test123`

## 开发说明

1. 所有 API 返回统一的 JSON 格式
2. 使用 JWT 进行身份认证
3. 支持 CORS，可配置允许的源
4. 分类和标签查询支持递归获取子项
5. 题目查询自动关联分类和标签信息
