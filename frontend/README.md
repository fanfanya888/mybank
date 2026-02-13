# 题库系统前端

基于 React 18 + Vite 构建的现代化题库管理系统前端。

## 功能特性

- ✅ 用户登录认证（JWT Token）
- ✅ 三栏布局：学科分类树 + 题目展示 + 多维标签
- ✅ 支持 Markdown 和 LaTeX 渲染
- ✅ 随机抽题功能（生成10道题试卷）
- ✅ 响应式设计
- ✅ 路由守卫保护

## 技术栈

- React 18
- React Router v6
- Axios
- Vite
- KaTeX（LaTeX 渲染）
- Marked（Markdown 渲染）

## 快速开始

### 安装依赖

\`\`\`bash
npm install
\`\`\`

### 配置环境变量

复制 `.env.example` 为 `.env` 并修改配置：

\`\`\`bash
cp .env.example .env
\`\`\`

### 启动开发服务器

\`\`\`bash
npm run dev
\`\`\`

访问 http://localhost:3000

### 构建生产版本

\`\`\`bash
npm run build
\`\`\`

### 预览生产版本

\`\`\`bash
npm run preview
\`\`\`

## 项目结构

\`\`\`
frontend/
├── src/
│   ├── api/                 # API 调用层
│   │   ├── axios.js         # Axios 配置
│   │   ├── auth.js          # 认证 API
│   │   ├── category.js      # 分类 API
│   │   ├── tag.js           # 标签 API
│   │   ├── question.js      # 题目 API
│   │   └── exam.js          # 试卷 API
│   ├── components/          # 组件
│   │   ├── Layout/          # 布局组件
│   │   ├── Category/        # 分类组件
│   │   ├── Tag/             # 标签组件
│   │   ├── Question/        # 题目组件
│   │   └── Auth/            # 认证组件
│   ├── pages/               # 页面
│   │   ├── Login.jsx        # 登录页
│   │   ├── Home.jsx         # 主页
│   │   └── Exam.jsx         # 试卷页
│   ├── hooks/               # 自定义 Hooks
│   │   └── useAuth.js       # 认证 Hook
│   ├── utils/               # 工具函数
│   │   ├── storage.js       # 本地存储
│   │   └── markdown.js      # Markdown/LaTeX 渲染
│   ├── styles/              # 样式文件
│   │   ├── index.css        # 全局样式
│   │   ├── login.css        # 登录页样式
│   │   └── main.css         # 主页样式
│   ├── App.jsx              # 根组件
│   └── index.jsx            # 入口文件
├── index.html               # HTML 模板
├── vite.config.js           # Vite 配置
└── package.json             # 依赖配置
\`\`\`

## API 接口说明

### 认证接口

- `POST /api/auth/login` - 用户登录
- `POST /api/auth/logout` - 用户登出
- `GET /api/auth/verify` - 验证 Token

### 数据接口

- `GET /api/categories` - 获取分类列表
- `GET /api/tags` - 获取标签列表
- `GET /api/questions` - 查询题目（支持分类和标签筛选）
- `POST /api/exam/generate` - 生成随机试卷

## 开发说明

### 后端 API 要求

后端需要提供以下 API 端点（当前前端已配置代理到 `http://localhost:8000`）：

1. 认证接口返回格式：
\`\`\`json
{
  "status": "success",
  "token": "jwt_token_here",
  "user": {
    "id": 1,
    "username": "admin",
    "name": "管理员"
  }
}
\`\`\`

2. 数据接口返回格式：
\`\`\`json
{
  "status": "success",
  "data": [...]
}
\`\`\`

### 本地存储

- Token 存储在 `localStorage` 的 `auth_token` 键
- 用户信息存储在 `localStorage` 的 `user_info` 键

## 注意事项

1. 确保后端 API 服务运行在 `http://localhost:8000`
2. 后端需要支持 CORS 跨域请求
3. 图片路径需要正确配置（默认为 `/static/images/`）
4. 需要安装 KaTeX 的 auto-render 扩展以支持自动渲染数学公式

## License

MIT
