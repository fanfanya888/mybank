# 题库系统 v3

## 项目结构

```
question_bank_v3/
├── backend/          # FastAPI 后端
│   ├── app/
│   │   ├── api/      # API 路由
│   │   │   ├── auth.py           # 认证接口
│   │   │   ├── category.py       # 分类接口
│   │   │   ├── tag.py            # 标签接口
│   │   │   ├── question.py       # 题目接口
│   │   │   ├── exam.py           # 随机组卷接口
│   │   │   ├── published_exam.py # 试卷发布接口
│   │   │   └── user_exam.py      # 用户考试接口
│   │   ├── models/   # 数据模型
│   │   ├── schemas/  # Pydantic 验证
│   │   ├── services/ # 业务逻辑
│   │   └── utils/    # 工具函数
│   │       ├── security.py       # JWT、密码加密
│   │       └── dependencies.py   # FastAPI 依赖注入
│   └── run.py        # 启动脚本
│
└── frontend/         # React 前端
    ├── src/
    │   ├── api/      # API 调用
    │   ├── components/
    │   │   ├── Auth/         # 登录组件
    │   │   ├── Layout/       # 布局组件（Header、MainLayout）
    │   │   ├── Category/     # 分类树组件
    │   │   ├── Tag/          # 标签组件
    │   │   └── Question/     # 题目列表组件
    │   ├── pages/
    │   │   ├── Login.jsx           # 登录页
    │   │   ├── Home.jsx            # 管理端主页（题库浏览，仅管理员）
    │   │   ├── UserHome.jsx        # 用户端主页（欢迎页）
    │   │   ├── Exam.jsx            # 组卷系统页面（仅管理员）
    │   │   ├── ManageExams.jsx     # 试卷管理页面（仅管理员）
    │   │   ├── ExamSubmissions.jsx # 查看学生提交（仅管理员）
    │   │   ├── UserExamList.jsx    # 考试列表
    │   │   └── UserExam.jsx        # 答题页面
    │   ├── hooks/
    │   │   └── useAuth.js          # 认证状态管理（React Context）
    │   ├── utils/
    │   │   └── storage.js          # localStorage 封装
    │   └── styles/
    └── .env          # 环境变量
```

## 快速启动

### 1. 启动后端

```bash
cd backend
pip install -r requirements.txt
python run.py
```

- 后端地址：http://localhost:8000
- API 文档：http://localhost:8000/docs

### 2. 启动前端

```bash
cd frontend
npm install
npm run dev
```

- 前端地址：http://localhost:3000

## 登录账号

| 角色 | 用户名 | 密码 | 登录后跳转 |
|------|--------|------|-----------|
| 管理员 | `admin` | `123456` | `/` 题库管理主页 |
| 普通用户 | `user1` | `123456` | `/user-home` 用户欢迎页 |

## 功能说明

### 管理员端

管理员登录后进入题库浏览页面，Header 导航栏包含：我的考试、组卷系统、试卷管理、退出登录。

- **题库浏览**：左侧学科分类树 + 右侧标签筛选，选择后展示对应题目，支持 Markdown + LaTeX 渲染
- **组卷系统**：选择分类、标签、题目数量，随机抽题生成试卷，支持预览、发布、导出 HTML
- **试卷管理**：查看已发布试卷列表，查看学生提交记录和答案详情，删除试卷
- **我的考试**：管理员也可以作为用户参加考试

### 用户端

普通用户登录后进入用户欢迎页，无法访问管理端页面（题库浏览、组卷、试卷管理）。

- **用户首页**：欢迎页面，引导进入考试列表
- **考试列表**：查看所有已发布的可用试卷
- **在线答题**：查看题目内容、输入答案，答案实时保存
- **提交试卷**：确认提交后不可修改

### 权限隔离

- 管理员和普通用户使用完全独立的页面路由
- 普通用户访问 `/`（管理端主页）会被自动重定向到 `/user-home`
- Header 导航栏根据角色动态显示按钮，普通用户看不到管理功能入口
- 认证状态通过 React Context 全局共享，登录后所有组件同步获取用户信息

## API 接口

### 认证
| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/auth/login` | 用户登录（OAuth2 格式） |
| POST | `/api/auth/login/json` | 用户登录（JSON 格式，返回 token + 用户信息） |
| POST | `/api/auth/register` | 用户注册 |
| GET | `/api/auth/me` | 获取当前用户信息 |

### 分类 & 标签
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/categories/tree` | 获取分类树 |
| GET | `/api/tags/tree` | 获取标签树 |

### 题目
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/questions` | 查询题目（参数：category_id, tag_id, limit） |

### 组卷（管理员）
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/exam/random` | 随机生成试卷（参数：count, category_id, tag_id） |
| POST | `/api/published-exams/publish` | 发布试卷 |

### 试卷管理（管理员）
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/published-exams` | 获取已发布试卷列表 |
| GET | `/api/published-exams/{exam_id}` | 获取试卷详情 |
| GET | `/api/published-exams/{exam_id}/submissions` | 获取提交记录 |

### 用户考试
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/user-exams` | 获取可用考试列表 |
| POST | `/api/user-exams/{exam_id}/start` | 开始考试 |
| POST | `/api/user-exams/{exam_id}/answer` | 提交单题答案 |
| POST | `/api/user-exams/{exam_id}/submit` | 提交试卷 |
| GET | `/api/user-exams/{exam_id}/answers` | 获取用户答案 |

## 技术栈

### 后端
- FastAPI + Uvicorn
- PyMySQL
- python-jose（JWT）
- Pydantic v2

### 前端
- React 18 + React Router v6
- Axios
- Vite
- KaTeX（LaTeX 渲染）
- Marked（Markdown 渲染）

## 数据库

MySQL，配置在 `backend/.env` 或 `backend/app/config.py`：

```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=root
DB_NAME=question_bank_v3
```

### 表结构

| 表名 | 说明 |
|------|------|
| `users` | 用户表（含 is_admin 字段区分角色） |
| `categories` | 分类表（树形结构） |
| `tags` | 标签表（树形结构） |
| `questions` | 题目表 |
| `question_categories` | 题目-分类关联 |
| `question_tags` | 题目-标签关联 |
| `published_exams` | 已发布试卷 |
| `exam_sessions` | 考试会话 |
| `user_answers` | 用户答案 |

## 注意事项

1. 启动前确保 MySQL 已运行且数据库 `question_bank_v3` 已创建
2. 后端默认开启 `--reload` 热重载，修改代码后自动生效
3. 前端环境变量在 `frontend/.env` 中配置 `VITE_API_BASE_URL`
4. 密码使用 SHA256 加密，Token 默认 30 分钟过期（可在 config.py 调整）
5. 图片静态资源放在项目根目录 `static/images/`，通过后端 `/static/images/` 路径访问

## TODO

- [ ] 考试时间限制（倒计时、超时自动提交）
- [ ] 自动批改客观题 & 成绩统计
- [ ] 题目增删改管理
- [ ] 用户管理界面
- [ ] 导出试卷（PDF/Word）
- [ ] 批量导入题目（Excel/CSV）
- [ ] 错题本 & 题目收藏
