# 🚀 Client-H5 快速启动指南

## 📋 前置要求

- Node.js >= 18.0.0
- pnpm >= 8.0.0（推荐）或 npm >= 9.0.0

## 🛠️ 快速启动

### 1. 安装依赖

```bash
cd client-h5
pnpm install
```

如果使用npm：
```bash
npm install
```

### 2. 配置环境变量

复制环境变量模板：
```bash
cp .env.example .env.local
```

编辑 `.env.local` 文件：
```env
# API地址（后端接口地址）
NEXT_PUBLIC_API_URL=http://localhost:3000/api

# 高德地图API Key（可选，暂时不影响使用）
NEXT_PUBLIC_AMAP_KEY=your_amap_key

# Sentry DSN（可选，用于错误监控）
NEXT_PUBLIC_SENTRY_DSN=your_sentry_dsn
```

### 3. 启动开发服务器

```bash
pnpm dev
```

或：
```bash
npm run dev
```

服务器将在 http://localhost:3000 启动

## 📱 访问页面

### 首页
- 地址: http://localhost:3000
- 说明: 选择进入企业端或工人端

### 企业端页面

#### 用户认证
- 登录: http://localhost:3000/enterprise/login
- 注册: http://localhost:3000/enterprise/register

#### 需求管理
- 需求列表: http://localhost:3000/enterprise/demands
- 发布需求: http://localhost:3000/enterprise/demands/create
- 需求详情: http://localhost:3000/enterprise/demands/[id]
- 响应列表: http://localhost:3000/enterprise/demands/[id]/responses

#### 订单管理
- 订单列表: http://localhost:3000/enterprise/orders
- 订单详情: http://localhost:3000/enterprise/orders/[id]

#### 账户管理
- 账户首页: http://localhost:3000/enterprise/account

### 工人端页面

#### 用户认证
- 登录: http://localhost:3000/worker/login
- 注册: http://localhost:3000/worker/register
- 实名认证: http://localhost:3000/worker/auth

#### 需求搜索
- 需求列表: http://localhost:3000/worker/demands
- 需求详情: http://localhost:3000/worker/demands/[id]
- 响应需求: http://localhost:3000/worker/demands/[id]/response

#### 订单管理
- 订单列表: http://localhost:3000/worker/orders
- 订单详情: http://localhost:3000/worker/orders/[id]
- 提交完成: http://localhost:3000/worker/orders/[id]/submit

#### 收入管理
- 收入查询: http://localhost:3000/worker/income

## 🧪 测试数据

由于目前后端API未完全对接，建议使用以下方式测试：

### 1. Mock数据模式
在API调用中添加延时和模拟数据：

```typescript
// src/lib/api.ts 中临时添加
const mockDelay = () => new Promise(resolve => setTimeout(resolve, 1000));

// 在API调用时
export const get = async <T = any>(url: string, config?: AxiosRequestConfig) => {
  await mockDelay();
  // 返回模拟数据
  return { code: 200, message: 'success', data: mockData };
};
```

### 2. 示例测试流程

#### 企业端测试流程
1. 访问注册页面填写表单
2. 提交后跳转到登录页（目前会直接跳转，无需真实验证）
3. 登录后进入需求列表页
4. 点击"发布需求"填写需求信息
5. 查看需求详情
6. 查看订单列表

#### 工人端测试流程
1. 访问注册页面填写表单
2. 登录后先完成实名认证
3. 进入需求搜索页浏览需求
4. 点击需求查看详情
5. 响应需求
6. 查看订单列表
7. 查看收入明细

## 🔍 开发调试

### 查看控制台日志
所有API调用都会在浏览器控制台输出，方便调试：
```javascript
console.log('企业登录:', values);
```

### 检查状态管理
在浏览器控制台查看Zustand状态：
```javascript
// 查看localStorage
localStorage.getItem('user-storage')
```

### 检查路由
```javascript
// 当前路由
console.log(window.location.pathname)
```

## 📦 构建生产版本

```bash
# 构建
pnpm build

# 启动生产服务器
pnpm start
```

生产版本将在 http://localhost:3000 运行

## 🐛 常见问题

### 1. 安装依赖失败
**问题**: `pnpm install` 报错

**解决方案**:
```bash
# 清除缓存
pnpm store prune

# 删除node_modules和lock文件
rm -rf node_modules pnpm-lock.yaml

# 重新安装
pnpm install
```

### 2. 端口被占用
**问题**: `Port 3000 is already in use`

**解决方案**:
```bash
# 修改端口
pnpm dev -- -p 3001

# 或杀掉占用进程（Mac/Linux）
lsof -ti:3000 | xargs kill -9
```

### 3. TypeScript类型错误
**问题**: 类型检查报错

**解决方案**:
```bash
# 运行类型检查
pnpm type-check

# 查看具体错误并修复
```

### 4. Arco Design样式不生效
**问题**: 组件样式显示不正常

**解决方案**:
确保在 `app/layout.tsx` 中导入了Arco Design样式：
```typescript
import '@arco-design/web-react/dist/css/arco.css';
```

### 5. API请求失败
**问题**: 所有API请求都返回错误

**解决方案**:
- 检查 `.env.local` 中的 `NEXT_PUBLIC_API_URL` 配置
- 确认后端服务是否启动
- 查看浏览器控制台Network标签页的请求详情

## 📚 开发资源

### 官方文档
- [Next.js 14 文档](https://nextjs.org/docs)
- [Arco Design 文档](https://arco.design/react/docs/start)
- [Tailwind CSS 文档](https://tailwindcss.com/docs)
- [Zustand 文档](https://docs.pmnd.rs/zustand)

### 项目文档
- [README.md](./README.md) - 项目概览
- [COMPLETION_SUMMARY.md](./COMPLETION_SUMMARY.md) - 完成工作总结
- [DEVELOPMENT_PLAN.md](../DEVELOPMENT_PLAN.md) - 开发计划

## 💡 开发技巧

### 1. 热重载
Next.js支持热重载，修改代码后会自动刷新页面

### 2. 快速导航
使用浏览器开发者工具的React DevTools查看组件树

### 3. 调试技巧
```typescript
// 在需要调试的地方添加
console.log('当前状态:', state);
debugger; // 会在浏览器中断点
```

### 4. 样式调试
使用Tailwind CSS IntelliSense插件获得代码提示

### 5. 路由调试
```typescript
// 查看路由参数
import { useParams, useSearchParams } from 'next/navigation';

const params = useParams();
const searchParams = useSearchParams();
```

## 🎯 下一步

1. **对接后端API**: 修改 `.env.local` 中的API地址
2. **完善Mock数据**: 在 `src/lib/api.ts` 中添加更多模拟数据
3. **测试所有页面**: 确保每个页面都能正常显示
4. **修复问题**: 根据测试结果修复bug
5. **继续开发**: 完成剩余功能（支付、评价等）

## 📞 获取帮助

- 查看项目文档
- 查看控制台错误信息
- 检查Network请求状态
- 查看官方文档

---

**祝开发顺利！🎉**
