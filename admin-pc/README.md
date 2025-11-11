# 用工薪酬系统 - 管理端PC

## 项目简介

用工薪酬系统管理端PC Web应用，用于平台管理员进行数据统计、费用结算、税务处理、系统管理等操作。

## 技术栈

- **框架**: Next.js 14 (App Router)
- **UI组件**: Arco Design
- **语言**: TypeScript
- **样式**: CSS Modules + Less
- **图表**: ECharts
- **状态管理**: Zustand
- **HTTP客户端**: Axios
- **构建工具**: Turbopack

## 功能模块

### 核心功能
- 管理员登录（支持双因素认证）
- 数据概览仪表板
- 企业管理（审核、冻结）
- 工人管理（认证审核）
- 需求管理（审核、监控）
- 订单管理（查看、处理纠纷）
- 薪酬结算（个税计算、批量支付）
- 发票管理（开具、作废）
- 统计报表（多维度数据分析）
- 系统设置（权限管理、参数配置）

## 项目结构

```
admin-pc/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (auth)/             # 认证路由组
│   │   │   └── login/          # 登录页面
│   │   ├── (dashboard)/        # 主体路由组
│   │   │   ├── dashboard/      # 数据看板
│   │   │   ├── enterprises/    # 企业管理
│   │   │   ├── workers/        # 工人管理
│   │   │   ├── demands/        # 需求管理
│   │   │   ├── orders/         # 订单管理
│   │   │   ├── settlement/     # 结算管理
│   │   │   ├── invoices/       # 发票管理
│   │   │   ├── reports/        # 报表统计
│   │   │   └── settings/       # 系统设置
│   │   └── api/                # API路由
│   ├── components/             # 组件
│   │   ├── layouts/            # 布局组件
│   │   │   ├── Sidebar.tsx     # 侧边栏
│   │   │   ├── Header.tsx      # 顶部导航
│   │   │   └── Footer.tsx      # 底部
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
└── package.json
```

## 开始使用

### 1. 安装依赖

推荐使用pnpm：

```bash
pnpm install
```

或使用npm：

```bash
npm install
```

### 2. 配置环境变量

复制 `.env.example` 文件为 `.env.local`：

```bash
cp .env.example .env.local
```

然后编辑 `.env.local` 文件，填入实际的配置值。

### 3. 启动开发服务器

```bash
pnpm dev
```

或

```bash
npm run dev
```

打开浏览器访问 [http://localhost:3000](http://localhost:3000)

### 4. 构建生产版本

```bash
pnpm build
pnpm start
```

## 可用脚本

- `pnpm dev` - 启动开发服务器（端口3001）
- `pnpm build` - 构建生产版本
- `pnpm start` - 启动生产服务器
- `pnpm lint` - 运行ESLint检查
- `pnpm type-check` - 运行TypeScript类型检查
- `pnpm format` - 格式化代码

## 路由说明

### 认证路由
- `/login` - 管理员登录

### 主体路由（需要登录）
- `/dashboard` - 数据概览仪表板
- `/enterprises` - 企业管理
- `/workers` - 工人管理
- `/demands` - 需求管理
- `/orders` - 订单管理
- `/settlement` - 薪酬结算
- `/invoices` - 发票管理
- `/reports` - 统计报表
- `/settings` - 系统设置

## 权限管理

系统采用RBAC（基于角色的访问控制）模型：

### 角色定义
- **超级管理员**: 拥有所有权限
- **业务管理员**: 审核、查看、通知权限
- **财务管理员**: 结算、开票权限
- **客服人员**: 查看、沟通权限

### 权限控制
所有路由都需要登录验证，部分功能需要特定权限。权限在中间件中统一验证。

## 组件开发规范

1. **文件命名**: 使用PascalCase（如：`DataTable.tsx`）
2. **组件类型**: 优先使用函数组件 + Hooks
3. **类型定义**: 为props定义TypeScript接口
4. **样式方案**: 使用CSS Modules
5. **注释**: 添加必要的注释和JSDoc

## ECharts图表使用

```typescript
import ReactECharts from 'echarts-for-react';

const option = {
  title: { text: '需求趋势' },
  xAxis: { type: 'category', data: ['Mon', 'Tue', 'Wed'] },
  yAxis: { type: 'value' },
  series: [{ data: [120, 200, 150], type: 'line' }],
};

<ReactECharts option={option} />
```

## 数据表格使用

```typescript
import { Table } from '@arco-design/web-react';

const columns = [
  { title: '姓名', dataIndex: 'name' },
  { title: '年龄', dataIndex: 'age' },
];

<Table columns={columns} data={data} pagination />
```

## 部署

### Vercel部署（推荐）

```bash
npm install -g vercel
vercel --prod
```

### Docker部署

```bash
docker build -t admin-pc .
docker run -p 3001:3000 admin-pc
```

### Nginx配置

```nginx
server {
    listen 80;
    server_name admin.example.com;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## 浏览器支持

- Chrome 90+
- Edge 90+
- Firefox 88+
- Safari 14+

建议使用最新版本的现代浏览器以获得最佳体验。

## 性能优化

- 使用Next.js CSR模式，提供流畅的SPA体验
- 表格使用虚拟滚动处理大数据
- 图表按需加载
- 代码分割和懒加载
- 资源压缩和CDN加速

## 安全措施

- JWT Token认证
- CSRF防护
- XSS防护
- 请求签名验证
- IP白名单
- 操作日志记录
- 敏感信息脱敏

## 相关文档

- [Next.js 文档](https://nextjs.org/docs)
- [Arco Design 文档](https://arco.design/)
- [ECharts 文档](https://echarts.apache.org/)
- [Zustand 文档](https://docs.pmnd.rs/zustand)

## License

MIT

## 联系方式

如有问题，请联系开发团队。
