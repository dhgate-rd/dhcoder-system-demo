# 用工薪酬系统

## 项目概述

用工薪酬系统是一个三端协同的平台，用于连接企业用工需求与工人就业机会，并提供完整的薪酬管理、税务处理和财务结算功能。

## 系统架构

本项目采用前后端分离架构，包含两个前端应用和完整的数据库设计：

```
employment-system/
├── client-h5/          # 客户端H5应用（企业端 + 工人端）
├── admin-pc/           # 管理端PC Web应用
├── database/           # 数据库脚本和文档
├── doc/                # 项目文档
├── images/             # 实现的视觉交互
├── docker-compose.yml  # Docker 编排配置
├── start.sh            # 快速启动脚本
└── setup-database.sh   # 数据库安装脚本
```

## 技术栈

### 前端技术
- **框架**: Next.js 14.2.0 (React 18.3.0)
- **UI组件**: Arco Design 2.63.0 / Arco Design Web React
- **语言**: TypeScript 5.4.0
- **样式**: Tailwind CSS 3.4.0 / CSS Modules + Less 4.2.0
- **状态管理**: Zustand 4.5.0
- **HTTP客户端**: Axios 1.6.0
- **图表**: ECharts 5.5.0 / echarts-for-react 3.0.2 (管理端)
- **数据获取**: SWR 2.2.0
- **工具库**: ahooks 3.8.0, dayjs 1.11.0, lodash 4.17.21
- **包管理器**: pnpm 8.15.0 (推荐)

### 后端技术
- **API路由**: Next.js API Routes (Node.js运行时)
- **数据库**: MySQL 8.0+
- **数据库驱动**: mysql2 3.15.3
- **认证**: JWT (jsonwebtoken 9.0.2)
- **字符集**: utf8mb4
- **存储引擎**: InnoDB

### 数据库设计
- **表数量**: 24张核心业务表
- **包含**: 用户管理、需求订单、支付财务、评价申诉、消息通知、系统管理等模块
- **特性**: 索引优化、软删除、乐观锁、加密字段
- **初始数据**: 管理员账号、测试企业、测试工人、系统配置等

## 项目模块

### 1. 客户端H5 (client-h5)

移动端应用，包含企业端和工人端两个业务模块。

**企业端功能**:
- 用户注册/登录
- 发布用工需求
- 查看工人响应
- 确认工人
- 账户充值
- 费用支付
- 统计报表

**工人端功能**:
- 用户注册/登录
- 实名认证
- 搜索查看需求
- 响应需求
- 提交工作完成情况
- 查询收入明细

**技术特点**:
- 使用SSR提升首屏加载速度
- 移动端适配（rem + viewport）
- 微信内置浏览器兼容
- 响应式设计

### 2. 管理端PC (admin-pc)

PC端后台管理系统，供平台管理员使用。

**核心功能**:
- 数据概览仪表板
- 企业管理（审核、冻结）
- 工人管理（认证审核）
- 需求管理（审核、监控）
- 订单管理（查看、处理纠纷）
- 薪酬结算（个税计算、批量支付）
- 发票管理（开具、作废）
- 统计报表（多维度数据分析）
- 系统设置（权限管理、参数配置）

**技术特点**:
- 使用CSR模式，提供流畅的SPA体验
- 丰富的数据可视化
- 表格虚拟滚动
- 支持暗黑主题

## 快速开始

### 环境要求

- Node.js >= 18.17.0
- pnpm >= 8.0.0 (推荐)
- MySQL >= 8.0 (如果使用数据库模式)

### 方式一：使用快速启动脚本（推荐）

```bash
# 赋予执行权限
chmod +x start.sh

# 运行启动脚本
./start.sh
```

脚本会自动完成：
1. 检查环境（Node.js、pnpm）
2. 安装项目依赖
3. 创建环境变量文件
4. 启动选定的服务

启动选项：
- **选项 1**: 只启动客户端H5（端口: 3000）
- **选项 2**: 只启动管理端PC（端口: 3001）
- **选项 3**: 同时启动两个服务（需要安装 concurrently）

### 方式二：手动安装

#### 1. 安装依赖

```bash
# 安装pnpm（如果还没安装）
npm install -g pnpm

# 安装客户端H5依赖
cd client-h5
pnpm install

# 安装管理端PC依赖
cd ../admin-pc
pnpm install
```

#### 2. 配置数据库（可选）

如果要使用数据库模式，需要先初始化数据库：

```bash
# 运行数据库安装脚本
chmod +x setup-database.sh
./setup-database.sh
```

或者手动执行：

```bash
# 登录MySQL
mysql -u root -p

# 创建数据库
CREATE DATABASE IF NOT EXISTS employment_system 
  CHARACTER SET utf8mb4 
  COLLATE utf8mb4_0900_ai_ci;

# 退出MySQL
exit

# 执行SQL脚本
cd database
mysql -u root -p employment_system < 00_create_database.sql
mysql -u root -p employment_system < 01_create_tables.sql
mysql -u root -p employment_system < 02_create_indexes.sql
mysql -u root -p employment_system < 03_init_data.sql
cd ..
```

#### 3. 配置环境变量

分别在 `client-h5` 和 `admin-pc` 目录下：

```bash
# 客户端H5
cd client-h5
cp .env.example .env.local
# 编辑 .env.local 文件

# 管理端PC
cd ../admin-pc
cp .env.example .env.local
# 编辑 .env.local 文件
```

**管理端PC环境变量示例**：
```env
# API配置
NEXT_PUBLIC_API_URL=http://localhost:3001/api

# 数据源模式：mock（Mock数据） 或 database（真实数据库）
DATA_SOURCE=mock

# 数据库配置（当 DATA_SOURCE=database 时需要）
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=employment_system

# JWT密钥
JWT_SECRET=your-secret-key

# 其他配置
NEXT_PUBLIC_SENTRY_DSN=your_sentry_dsn
```

**客户端H5环境变量示例**：
```env
NEXT_PUBLIC_API_URL=http://localhost:3000/api
NEXT_PUBLIC_AMAP_KEY=your_amap_key
NEXT_PUBLIC_SENTRY_DSN=your_sentry_dsn
```

#### 4. 启动开发服务器

**客户端H5**:
```bash
cd client-h5
pnpm dev
```
访问: http://localhost:3000

**管理端PC**:
```bash
cd admin-pc
pnpm dev
```
访问: http://localhost:3001

> 注意：管理端PC配置为在端口3001运行，避免与客户端H5端口冲突

### 构建生产版本

```bash
# 客户端H5
cd client-h5
pnpm build
pnpm start  # 运行在端口 3000

# 管理端PC
cd admin-pc
pnpm build
pnpm start  # 运行在端口 3001
```

### 验证服务

启动后可以访问以下地址验证服务状态：

- **客户端H5首页**: http://localhost:3000
- **管理端PC登录页**: http://localhost:3001/login
- **健康检查接口**: http://localhost:3001/api/health

## 项目目录结构

### 客户端H5 (client-h5)

```
client-h5/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (enterprise)/       # 企业端路由组
│   │   ├── (worker)/           # 工人端路由组
│   │   ├── api/                # API路由
│   │   ├── layout.tsx          # 根布局
│   │   └── page.tsx            # 首页
│   ├── components/             # 组件
│   │   ├── common/             # 公共组件
│   │   ├── enterprise/         # 企业端组件
│   │   └── worker/             # 工人端组件
│   ├── lib/                    # 工具库
│   │   └── api.ts              # API封装
│   ├── hooks/                  # 自定义Hooks
│   ├── store/                  # 状态管理
│   │   └── userStore.ts        # 用户状态
│   ├── types/                  # TypeScript类型
│   │   ├── user.ts             # 用户类型
│   │   └── demand.ts           # 需求类型
│   └── styles/                 # 样式文件
├── public/                     # 静态资源
├── next.config.js              # Next.js配置
├── tsconfig.json               # TypeScript配置
├── tailwind.config.ts          # Tailwind配置
├── package.json
└── README.md
```

### 管理端PC (admin-pc)

```
admin-pc/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (auth)/             # 认证路由组
│   │   ├── (dashboard)/        # 主体路由组
│   │   ├── api/                # API路由
│   │   ├── layout.tsx          # 根布局
│   │   └── page.tsx            # 重定向
│   ├── components/             # 组件
│   │   ├── layouts/            # 布局组件
│   │   ├── charts/             # 图表组件
│   │   ├── tables/             # 表格组件
│   │   ├── forms/              # 表单组件
│   │   └── common/             # 公共组件
│   ├── lib/                    # 工具库
│   │   └── api.ts              # API封装
│   ├── hooks/                  # 自定义Hooks
│   ├── store/                  # 状态管理
│   ├── types/                  # TypeScript类型
│   └── styles/                 # 样式文件
├── public/                     # 静态资源
├── next.config.js              # Next.js配置
├── tsconfig.json               # TypeScript配置
├── package.json
└── README.md
```

## 核心业务流程

```
企业发布需求 → 工人查看并响应 → 企业确认工人 → 工人完成工作 → 
提交完成情况 → 企业验收 → 管理端审核 → 扣税后支付 → 开具发票
```

详细流程请参考 [需求文档](./doc/用工薪酬系统需求文档.md)

## API接口规范

所有API接口遵循RESTful设计原则：

- **Base URL**: `/api`
- **认证**: JWT Token (Header: `Authorization: Bearer <token>`)
- **响应格式**: JSON
- **状态码**: 标准HTTP状态码

详细接口文档请参考需求文档中的API接口规范章节。

## 状态管理

使用Zustand进行全局状态管理：

- `useUserStore` - 用户状态（登录信息、用户类型等）
- 其他业务状态可根据需要添加

## 代码规范

### 命名规范
- **组件文件**: PascalCase (如: `UserProfile.tsx`)
- **工具文件**: camelCase (如: `formatDate.ts`)
- **样式文件**: camelCase (如: `userProfile.module.css`)

### 代码风格
- 使用TypeScript编写
- 遵循ESLint规则
- 使用Prettier格式化
- 提交前通过Husky自动检查

### Git提交规范
使用Conventional Commits规范：

```
feat: 新功能
fix: 修复bug
docs: 文档更新
style: 代码格式调整
refactor: 重构
test: 测试相关
chore: 构建/工具相关
```

## 部署方案

### Vercel部署（推荐）

```bash
npm install -g vercel
vercel --prod
```

#### Docker部署

#### 方式一：使用 docker-compose（推荐）

项目根目录提供了 `docker-compose.yml` 配置文件：

```bash
# 构建并启动所有服务
docker-compose up -d

# 查看日志
docker-compose logs -f

# 停止服务
docker-compose down
```

服务访问地址：
- 客户端H5: http://localhost:3000
- 管理端PC: http://localhost:3001
- Nginx反向代理: http://localhost:80

#### 方式二：单独部署

每个项目都包含 Dockerfile：

```bash
# 客户端H5
cd client-h5
docker build -t employment-client-h5 .
docker run -d -p 3000:3000 --name client-h5 employment-client-h5

# 管理端PC
cd admin-pc
docker build -t employment-admin-pc .
docker run -d -p 3001:3000 --name admin-pc employment-admin-pc
```

### Nginx配置

```nginx
# 客户端H5
server {
    listen 80;
    server_name h5.example.com;
    location / {
        proxy_pass http://localhost:3000;
    }
}

# 管理端PC
server {
    listen 80;
    server_name admin.example.com;
    location / {
        proxy_pass http://localhost:3000;
    }
}
```

## 浏览器支持

**客户端H5**:
- iOS Safari 12+
- Android Chrome 80+
- 微信内置浏览器 iOS 7.0+ / Android 7.0+

**管理端PC**:
- Chrome 90+
- Edge 90+
- Firefox 88+
- Safari 14+

## 测试

### API测试

项目根目录提供了API测试脚本：

```bash
# 测试所有API端点
chmod +x test-all-apis.sh
./test-all-apis.sh
```

也可以使用 `test-api.http` 文件配合 REST Client 插件进行测试。

### 单元测试（待实现）

```bash
# 运行单元测试
pnpm test

# 运行E2E测试
pnpm test:e2e

# 生成测试覆盖率报告
pnpm test:coverage
```

## 性能优化

- Next.js自动代码分割
- 图片自动优化（next/image）
- 按需加载组件
- SSR/ISR提升首屏速度
- CDN加速静态资源
- 数据缓存策略

## 安全措施

- JWT Token认证
- HTTPS加密传输
- XSS/CSRF防护
- SQL注入防护
- 敏感信息脱敏
- 操作日志记录
- 请求限流

## 监控与日志

- Sentry错误监控
- 性能监控（Web Vitals）
- 操作日志记录
- 异常告警

## 项目文档

### 根目录文档
- [项目初始化指南](./SETUP_GUIDE.md) - 详细的项目搭建和配置说明
- [需求文档](./doc/用工薪酬系统需求文档.md) - 完整的业务需求说明

### 数据库文档
- [数据库快速开始](./database/README.md) - 数据库安装和使用指南
- [数据库ER图](./database/ER_DIAGRAM.md) - 表关系和字段说明
- [迁移指南](./database/MIGRATION_GUIDE.md) - 数据库版本管理
- [性能优化](./database/PERFORMANCE_OPTIMIZATION.md) - 性能优化建议
- [索引说明](./database/INDEX.md) - 索引设计和使用

### 子项目文档
- [客户端H5文档](./client-h5/README.md)
- [管理端PC文档](./admin-pc/README.md)

## 数据库

### 数据库结构

项目使用 MySQL 8.0+，包含 24 张核心业务表：

**用户与账户**（5张）：
- enterprises - 企业信息表
- workers - 工人信息表
- admins - 管理员表
- accounts - 资金账户表
- account_flows - 账户流水表

**业务核心**（4张）：
- demand_categories - 需求分类表
- demands - 用工需求表
- responses - 需求响应表
- orders - 用工订单表

**支付与财务**（3张）：
- payments - 支付记录表
- tax_records - 税务记录表
- invoices - 发票信息表

**评价与申诉**（2张）：
- reviews - 评价表
- disputes - 申诉表

**消息与通知**（2张）：
- messages - 消息表
- sms_logs - 短信记录表

**系统管理**（5张）：
- system_configs - 系统配置表
- operation_logs - 操作日志表
- worker_auth_records - 工人认证记录表
- dictionaries - 数据字典表
- regions - 地区表

其他表（3张）：
- system_logs - 系统日志表
- file_uploads - 文件上传表
- notification_templates - 通知模板表

### 默认账号

**管理员账号**：
| 账号 | 密码 | 角色 |
|------|------|------|
| admin | Admin@123456 | 超级管理员 |
| finance | Admin@123456 | 财务管理员 |
| service | Admin@123456 | 客服人员 |

**测试企业账号**：
| 税号 | 密码 | 企业名称 |
|------|------|----------|
| 91310115MA1K3B0B3G | Password@123 | 示例科技有限公司 |
| 91110108MA01234567 | Password@123 | 快乐搬家公司 |
| 91440300MA5D1234AB | Password@123 | 星辰物流有限公司 |

**测试工人账号**：
| 手机号 | 密码 | 姓名 |
|--------|------|------|
| 13800138100 | Password@123 | 赵六 |
| 13800138101 | Password@123 | 钱七 |
| 13800138102 | Password@123 | 孙八 |

### 数据源模式

管理端支持两种数据源模式，通过环境变量 `DATA_SOURCE` 配置：

1. **Mock模式** (`DATA_SOURCE=mock`)：
   - 使用内存中的模拟数据
   - 适合前端开发和演示
   - 无需配置数据库

2. **数据库模式** (`DATA_SOURCE=database`)：
   - 连接真实MySQL数据库
   - 适合完整功能测试和生产环境
   - 需要配置数据库连接信息

## 项目脚本工具

项目根目录提供了多个便捷脚本：

| 脚本 | 说明 | 用法 |
|------|------|------|
| `start.sh` | 快速启动服务 | `./start.sh` |
| `setup-database.sh` | 数据库安装配置 | `./setup-database.sh` |
| `test-all-apis.sh` | 测试所有API | `./test-all-apis.sh` |
| `generate-services.sh` | 生成服务代码 | `./generate-services.sh` |
| `database/db_manager.sh` | 数据库管理工具 | `cd database && ./db_manager.sh` |
| `database/deploy.sh` | 数据库部署脚本 | `cd database && ./deploy.sh` |

## 可用脚本命令

### 客户端H5

```bash
cd client-h5
pnpm dev         # 启动开发服务器（端口3000）
pnpm build       # 构建生产版本
pnpm start       # 启动生产服务器
pnpm lint        # 运行ESLint检查
pnpm type-check  # TypeScript类型检查
pnpm format      # 格式化代码
```

### 管理端PC

```bash
cd admin-pc
pnpm dev         # 启动开发服务器（端口3001）
pnpm build       # 构建生产版本
pnpm start       # 启动生产服务器
pnpm lint        # 运行ESLint检查
pnpm type-check  # TypeScript类型检查
pnpm format      # 格式化代码
```

## 开发团队

- 项目经理: XXX
- 产品经理: XXX
- 前端负责人: XXX
- 后端负责人: XXX

## 版本历史

- v1.0.0 (2025-01-XX) - 初始版本发布
  - ✅ 客户端H5基础框架搭建
  - ✅ 管理端PC基础框架搭建
  - ✅ 数据库设计和初始化脚本
  - ✅ 登录页面实现
  - ✅ 基础组件开发
  - ✅ Docker部署配置
  - ✅ 快速启动脚本

## License

MIT

## 联系方式

如有问题或建议，请联系开发团队或提交Issue。

---

**祝开发愉快！** 🚀
