# 用工薪酬系统 - 项目初始化指南

## ✅ 已完成的工作

### 1. 项目结构搭建

已成功创建两个前端项目：

#### 📱 客户端H5 (client-h5)
- ✅ Next.js 14 + TypeScript 项目初始化
- ✅ Arco Design 组件库集成
- ✅ Tailwind CSS 配置
- ✅ 企业端登录页面
- ✅ 工人端登录页面（支持密码/验证码登录）
- ✅ 首页（选择企业端或工人端）
- ✅ API封装（axios + 拦截器）
- ✅ 状态管理（Zustand）
- ✅ TypeScript类型定义（用户、需求）
- ✅ 项目配置文件（tsconfig、next.config等）
- ✅ 代码规范配置（ESLint、Prettier）

#### 💻 管理端PC (admin-pc)
- ✅ Next.js 14 + TypeScript 项目初始化
- ✅ Arco Design Pro 集成
- ✅ 管理员登录页面
- ✅ 数据概览仪表板
- ✅ API封装
- ✅ 项目配置文件
- ✅ 全局样式和布局

### 2. 配置文件

已创建的配置文件：
- ✅ package.json（两个项目）
- ✅ tsconfig.json（TypeScript配置）
- ✅ next.config.js（Next.js配置）
- ✅ tailwind.config.ts（客户端H5）
- ✅ .eslintrc.json（代码检查）
- ✅ .prettierrc（代码格式化）
- ✅ .gitignore（Git忽略文件）
- ✅ .env.example（环境变量模板）

### 3. 部署配置

- ✅ Dockerfile（两个项目）
- ✅ docker-compose.yml（一键部署）
- ✅ start.sh（快速启动脚本）

### 4. 文档

- ✅ 项目根目录 README.md
- ✅ client-h5/README.md
- ✅ admin-pc/README.md
- ✅ 需求文档（doc/用工薪酬系统需求文档.md）

---

## 🚀 快速开始

### 前置要求

1. **安装 Node.js**
   ```bash
   # 需要 Node.js >= 18.17.0
   node --version
   ```

2. **安装 pnpm**（推荐）
   ```bash
   npm install -g pnpm
   ```

### 方式一：使用快速启动脚本（推荐）

```bash
# 赋予执行权限（如果还没有）
chmod +x start.sh

# 运行启动脚本
./start.sh
```

然后按照提示选择：
- 选项 1：只启动客户端H5
- 选项 2：只启动管理端PC
- 选项 3：同时启动两个服务

### 方式二：手动启动

#### 启动客户端H5

```bash
# 进入客户端H5目录
cd client-h5

# 安装依赖
pnpm install

# 配置环境变量
cp .env.example .env.local
# 编辑 .env.local 文件，配置API地址等

# 启动开发服务器
pnpm dev
```

访问: http://localhost:3000

#### 启动管理端PC

```bash
# 进入管理端PC目录
cd admin-pc

# 安装依赖
pnpm install

# 配置环境变量
cp .env.example .env.local
# 编辑 .env.local 文件

# 启动开发服务器
pnpm dev
```

访问: http://localhost:3000

---

## 📁 项目结构说明

```
employment-system/
├── client-h5/                  # 客户端H5应用
│   ├── src/
│   │   ├── app/               # Next.js App Router
│   │   │   ├── (enterprise)/ # 企业端页面
│   │   │   ├── (worker)/     # 工人端页面
│   │   │   ├── page.tsx      # 首页
│   │   │   └── layout.tsx    # 根布局
│   │   ├── components/        # 组件
│   │   ├── lib/              # 工具库
│   │   │   └── api.ts        # API封装
│   │   ├── store/            # 状态管理
│   │   │   └── userStore.ts  # 用户状态
│   │   ├── types/            # TypeScript类型
│   │   │   ├── user.ts       # 用户类型
│   │   │   └── demand.ts     # 需求类型
│   │   └── styles/           # 样式
│   ├── package.json
│   ├── next.config.js
│   ├── tsconfig.json
│   └── tailwind.config.ts
│
├── admin-pc/                   # 管理端PC应用
│   ├── src/
│   │   ├── app/
│   │   │   ├── (auth)/       # 认证页面
│   │   │   │   └── login/   # 登录页
│   │   │   ├── (dashboard)/ # 主体页面
│   │   │   │   └── dashboard/ # 仪表板
│   │   │   └── layout.tsx
│   │   ├── components/
│   │   ├── lib/
│   │   │   └── api.ts
│   │   └── types/
│   ├── package.json
│   ├── next.config.js
│   └── tsconfig.json
│
├── doc/                        # 文档
│   └── 用工薪酬系统需求文档.md
├── docker-compose.yml          # Docker编排
├── start.sh                    # 快速启动脚本
└── README.md                   # 项目说明
```

---

## 🎯 已实现的页面

### 客户端H5

1. **首页** (`/`)
   - 选择进入企业端或工人端
   - 美观的UI设计，带渐变背景

2. **企业端登录** (`/enterprise/login`)
   - 税号 + 密码登录
   - 记住密码功能
   - 忘记密码链接

3. **工人端登录** (`/worker/login`)
   - 密码登录
   - 验证码登录（Tab切换）
   - 手机号验证

### 管理端PC

1. **登录页面** (`/login`)
   - 账号 + 密码登录
   - 精美的登录界面

2. **数据概览** (`/dashboard`)
   - 统计卡片（今日新增需求、成交订单等）
   - 图表占位区域（待集成ECharts）
   - 响应式布局

---

## 🔧 技术栈详情

### 客户端H5
- **框架**: Next.js 14 (App Router)
- **UI**: Arco Design Mobile
- **样式**: Tailwind CSS
- **状态**: Zustand
- **请求**: Axios
- **语言**: TypeScript

### 管理端PC
- **框架**: Next.js 14 (App Router)
- **UI**: Arco Design
- **样式**: CSS Modules + Less
- **图表**: ECharts (待集成)
- **状态**: Zustand
- **请求**: Axios
- **语言**: TypeScript

---

## 📝 待完成的工作

### 客户端H5

#### 企业端
- [ ] 企业注册页面
- [ ] 需求发布页面
- [ ] 需求列表页面
- [ ] 需求详情页面
- [ ] 工人响应列表
- [ ] 账户充值页面
- [ ] 支付确认页面
- [ ] 统计报表页面

#### 工人端
- [ ] 工人注册页面
- [ ] 实名认证页面
- [ ] 需求搜索页面
- [ ] 需求详情页面
- [ ] 响应需求页面
- [ ] 我的订单页面
- [ ] 提交完成页面
- [ ] 收入查询页面

### 管理端PC
- [ ] 侧边栏导航组件
- [ ] 顶部导航栏组件
- [ ] 企业管理页面
- [ ] 工人管理页面
- [ ] 需求管理页面
- [ ] 订单管理页面
- [ ] 薪酬结算页面
- [ ] 发票管理页面
- [ ] 统计报表页面
- [ ] 系统设置页面
- [ ] ECharts图表集成
- [ ] 数据表格组件

### 通用功能
- [ ] 完善API接口调用
- [ ] 添加更多自定义Hooks
- [ ] 添加单元测试
- [ ] 添加E2E测试
- [ ] 集成Sentry监控
- [ ] 性能优化
- [ ] SEO优化

---

## 🔐 环境变量配置

### 客户端H5 (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:3000/api
NEXT_PUBLIC_AMAP_KEY=your_amap_key
NEXT_PUBLIC_SENTRY_DSN=your_sentry_dsn
```

### 管理端PC (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:3000/api
NEXT_PUBLIC_SENTRY_DSN=your_sentry_dsn
```

---

## 🐳 Docker部署

### 单独部署

```bash
# 客户端H5
cd client-h5
docker build -t client-h5 .
docker run -p 3000:3000 client-h5

# 管理端PC
cd admin-pc
docker build -t admin-pc .
docker run -p 3001:3000 admin-pc
```

### 使用docker-compose一键部署

```bash
# 构建并启动所有服务
docker-compose up -d

# 查看日志
docker-compose logs -f

# 停止服务
docker-compose down
```

---

## 🛠️ 开发建议

### 1. 代码规范
- 使用 TypeScript，确保类型安全
- 遵循 ESLint 规则
- 使用 Prettier 格式化代码
- Git提交前会自动运行代码检查

### 2. 组件开发
- 优先使用函数组件
- 为组件添加 TypeScript 类型
- 组件文件使用 PascalCase 命名
- 添加必要的注释和 JSDoc

### 3. 状态管理
- 全局状态使用 Zustand
- 局部状态使用 useState
- 服务端状态考虑使用 SWR 或 React Query

### 4. API调用
- 统一使用 `src/lib/api.ts` 中的封装方法
- 错误处理在拦截器中统一处理
- 添加适当的 loading 状态

### 5. 样式开发
- 客户端H5：使用 Tailwind CSS
- 管理端PC：使用 CSS Modules
- 响应式设计，兼容不同屏幕尺寸

---

## 📚 参考文档

- [Next.js 文档](https://nextjs.org/docs)
- [Arco Design 文档](https://arco.design/)
- [Tailwind CSS 文档](https://tailwindcss.com/docs)
- [Zustand 文档](https://docs.pmnd.rs/zustand)
- [TypeScript 文档](https://www.typescriptlang.org/docs/)

---

## 🤝 贡献指南

1. 创建功能分支
   ```bash
   git checkout -b feature/your-feature
   ```

2. 提交代码
   ```bash
   git add .
   git commit -m "feat: 添加某某功能"
   ```

3. 推送分支
   ```bash
   git push origin feature/your-feature
   ```

4. 创建 Pull Request

---

## 📞 联系方式

如有问题或建议，请联系开发团队。

---

**祝开发顺利！** 🎉
