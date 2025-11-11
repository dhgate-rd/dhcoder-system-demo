# MySQL 数据库连接服务 - 配置指南

本指南将帮助你配置和使用 MySQL 数据库连接服务，实现本地开发使用 Mock 数据，生产/预发布环境使用数据库的功能。

## 📋 目录

- [功能特性](#功能特性)
- [快速开始](#快速开始)
- [环境配置](#环境配置)
- [数据库初始化](#数据库初始化)
- [使用示例](#使用示例)
- [API 集成](#api-集成)
- [故障排查](#故障排查)

---

## 🎯 功能特性

✅ **自动数据源切换**
- 开发环境自动使用 Mock 数据
- 生产/预发布环境自动使用数据库
- 支持手动指定数据源类型

✅ **完整的数据访问层**
- 数据库连接池管理
- Repository 模式封装
- Service 层业务逻辑
- 统一的错误处理

✅ **高可用性**
- 自动重连机制
- 健康检查
- 数据库降级到 Mock
- 连接池状态监控

✅ **开发友好**
- TypeScript 类型支持
- 详细的日志输出
- 完善的文档
- 易于扩展

---

## 🚀 快速开始

### 1. 安装依赖

```bash
# 进入管理端项目目录
cd admin-pc

# 安装 MySQL 驱动
pnpm add mysql2

# 或使用 npm
npm install mysql2

# 或使用 yarn
yarn add mysql2
```

### 2. 配置环境变量

复制环境变量示例文件：

```bash
cp .env.example .env.local
```

编辑 `.env.local` 文件：

```bash
# 开发环境配置（使用 Mock 数据）
NODE_ENV=development
DATA_SOURCE=mock

# 如果要在本地测试数据库，修改为：
# DATA_SOURCE=database
# DB_HOST=localhost
# DB_PORT=3306
# DB_NAME=employment_system
# DB_USER=root
# DB_PASSWORD=your_password
```

### 3. 启动项目

```bash
# 开发模式（使用 Mock 数据）
pnpm dev

# 或强制使用数据库
DATA_SOURCE=database pnpm dev
```

### 4. 验证服务

访问健康检查端点：

```bash
curl http://localhost:3001/api/health
```

返回示例：

```json
{
  "code": 0,
  "message": "Health Check",
  "data": {
    "status": "ok",
    "dataSource": {
      "type": "mock",
      "status": "healthy",
      "message": "Mock 数据源正常运行"
    }
  }
}
```

---

## ⚙️ 环境配置

### 开发环境（本地）

使用 Mock 数据，无需配置数据库：

```bash
# .env.local
NODE_ENV=development
DATA_SOURCE=mock
```

### 预发布环境（Staging）

使用数据库：

```bash
# .env.staging
NODE_ENV=production
NEXT_PUBLIC_ENV=staging
DATA_SOURCE=database

# 数据库配置
DB_HOST=staging-db.example.com
DB_PORT=3306
DB_NAME=employment_system_staging
DB_USER=staging_user
DB_PASSWORD=staging_password
DB_CONNECTION_LIMIT=20
```

### 生产环境（Production）

使用数据库：

```bash
# .env.production
NODE_ENV=production
NEXT_PUBLIC_ENV=production
DATA_SOURCE=database

# 数据库配置
DB_HOST=production-db.example.com
DB_PORT=3306
DB_NAME=employment_system
DB_USER=prod_user
DB_PASSWORD=prod_password
DB_CONNECTION_LIMIT=50
```

---

## 💾 数据库初始化

### 1. 创建数据库

```bash
# 进入数据库目录
cd database

# 执行数据库脚本
mysql -u root -p < 00_create_database.sql
mysql -u root -p < 01_create_tables.sql
mysql -u root -p < 02_create_indexes.sql
mysql -u root -p < 03_init_data.sql
```

或使用提供的部署脚本：

```bash
cd database
chmod +x deploy.sh
./deploy.sh
```

### 2. 验证数据库

```bash
mysql -u root -p

USE employment_system;
SHOW TABLES;

# 应该看到 24 个表
```

### 3. 配置数据库用户权限

```sql
-- 创建应用用户
CREATE USER 'employment_user'@'%' IDENTIFIED BY 'your_secure_password';

-- 授予权限
GRANT SELECT, INSERT, UPDATE, DELETE ON employment_system.* TO 'employment_user'@'%';

-- 刷新权限
FLUSH PRIVILEGES;
```

---

## 📖 使用示例

### 示例 1: 在 Service 层使用数据源切换

```typescript
// src/lib/services/OrderService.ts
import { dataSource } from '@/lib/db/dataSource';
import { orderRepository } from '@/lib/repositories/OrderRepository';
import { mockOrders } from '@/lib/mock/orders';

class OrderService {
  async getOrderList(params) {
    return await dataSource.execute(
      // Mock 数据函数
      () => this.getMockOrders(params),
      // 数据库查询函数
      () => this.getOrdersFromDB(params)
    );
  }

  private getMockOrders(params) {
    // 返回 Mock 数据
    return mockOrders.filter(...);
  }

  private async getOrdersFromDB(params) {
    // 从数据库查询
    return await orderRepository.findOrdersByConditions(params);
  }
}
```

### 示例 2: 在 API 路由中使用

```typescript
// src/app/api/orders/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { orderService } from '@/lib/services/OrderService';

export async function GET(request: NextRequest) {
  try {
    const params = {
      page: 1,
      limit: 20,
    };

    // 自动根据环境切换数据源
    const data = await orderService.getOrderList(params);

    return NextResponse.json({
      code: 0,
      message: 'Success',
      data,
    });
  } catch (error) {
    return NextResponse.json(
      { code: 500, message: '查询失败', data: null },
      { status: 500 }
    );
  }
}
```

### 示例 3: 直接使用 Repository

```typescript
import { orderRepository } from '@/lib/repositories/OrderRepository';

// 查询订单列表
const orders = await orderRepository.findOrdersByConditions(
  { status: 1 },
  { page: 1, limit: 20 }
);

// 获取订单详情
const order = await orderRepository.findOrderDetailById(1);

// 更新订单
await orderRepository.update(1, { status: 2 });

// 获取统计
const stats = await orderRepository.getOrderStatistics();
```

### 示例 4: 事务操作

```typescript
import { dbManager } from '@/lib/db/mysql';

async function transferBalance(fromId: number, toId: number, amount: number) {
  const connection = await dbManager.beginTransaction();
  
  if (!connection) {
    throw new Error('无法开始事务');
  }

  try {
    // 扣除余额
    await connection.execute(
      'UPDATE accounts SET balance = balance - ? WHERE id = ?',
      [amount, fromId]
    );

    // 增加余额
    await connection.execute(
      'UPDATE accounts SET balance = balance + ? WHERE id = ?',
      [amount, toId]
    );

    // 提交事务
    await dbManager.commit(connection);
    return { success: true };
  } catch (error) {
    // 回滚事务
    await dbManager.rollback(connection);
    throw error;
  }
}
```

---

## 🔌 API 集成

### 更新现有 API 路由

以订单 API 为例，将原来的 Mock 数据替换为服务层调用：

**修改前**：

```typescript
// 直接使用 Mock 数据
import { mockOrders } from '@/lib/mock/orders';

export async function GET() {
  return NextResponse.json({
    code: 0,
    data: mockOrders,
  });
}
```

**修改后**：

```typescript
// 使用服务层（自动切换数据源）
import { orderService } from '@/lib/services/OrderService';

export async function GET(request: NextRequest) {
  const params = {
    page: 1,
    limit: 20,
  };

  // 自动根据环境使用 Mock 或数据库
  const data = await orderService.getOrderList(params);

  return NextResponse.json({
    code: 0,
    data,
  });
}
```

### 需要更新的 API 文件

根据项目结构，以下 API 文件需要更新：

```
admin-pc/src/app/api/
├── orders/route.ts                    ✅ 已更新
├── enterprises/route.ts               ⬜ 待更新
├── workers/route.ts                   ⬜ 待更新
├── demands/route.ts                   ⬜ 待更新
├── settlements/route.ts               ⬜ 待更新
└── invoices/route.ts                  ⬜ 待更新
```

---

## 🐛 故障排查

### 问题 1: 数据库连接失败

**症状**：
```
[Database] MySQL 连接池初始化失败: Error: connect ECONNREFUSED
```

**解决方案**：
1. 检查数据库是否启动
2. 验证数据库配置（host, port, user, password）
3. 检查防火墙设置
4. 确认数据库用户权限

```bash
# 测试数据库连接
mysql -h DB_HOST -P DB_PORT -u DB_USER -p

# 检查 MySQL 服务状态
systemctl status mysql  # Linux
brew services list      # macOS
```

### 问题 2: 数据源没有正确切换

**症状**：
期望使用数据库，但仍在使用 Mock 数据

**解决方案**：
1. 检查环境变量配置
2. 确认 DATA_SOURCE 设置
3. 查看控制台日志

```bash
# 查看当前数据源
curl http://localhost:3001/api/health

# 强制使用数据库
DATA_SOURCE=database pnpm dev
```

### 问题 3: 连接池耗尽

**症状**：
```
Error: Too many connections
```

**解决方案**：
1. 增加连接池大小
2. 检查是否有连接泄漏
3. 优化查询性能

```bash
# 增加连接池限制
DB_CONNECTION_LIMIT=50

# 检查当前连接数
SHOW PROCESSLIST;
```

### 问题 4: Mock 数据和数据库数据不一致

**建议**：
1. 保持 Mock 数据和数据库结构一致
2. 定期同步 Mock 数据
3. 使用相同的类型定义

---

## 📊 监控和日志

### 查看数据源状态

```bash
# 健康检查
curl http://localhost:3001/api/health

# 查看控制台日志
# 会输出数据源类型和连接状态
```

### 日志示例

```
[DataSource] 数据源类型: mock
[DataSource] 运行环境: development
[DataSource] 使用 Mock 数据源，无需初始化数据库

# 或

[DataSource] 数据源类型: database
[DataSource] 运行环境: production
[DataSource] 初始化数据库连接...
[Database] MySQL 连接池初始化成功
[Database] 数据库: employment_system@localhost:3306
[Database] 连接测试成功
```

---

## 🔐 安全建议

1. **不要在代码中硬编码数据库密码**
2. **使用环境变量管理敏感信息**
3. **不要将 `.env.local` 提交到 Git**
4. **生产环境使用强密码**
5. **限制数据库用户权限**
6. **启用 SSL/TLS 连接**

```bash
# .gitignore 中应包含
.env.local
.env.*.local
```

---

## 📚 相关文档

- [数据库设计文档](./database/README.md)
- [API 文档](./doc/API_MOCK_GUIDE.md)
- [项目文档](./PROJECT_SUMMARY.md)
- [开发计划](./DEVELOPMENT_PLAN.md)

---

## ✅ 检查清单

在部署前，请确认以下事项：

- [ ] 已安装 mysql2 依赖
- [ ] 已配置环境变量
- [ ] 数据库已创建并初始化
- [ ] 数据库用户权限已配置
- [ ] 健康检查接口正常
- [ ] API 路由已更新使用服务层
- [ ] 日志输出正常
- [ ] 测试环境验证通过

---

## 🆘 获取帮助

如遇到问题，请：

1. 查看控制台日志
2. 访问 `/api/health` 端点检查状态
3. 参考本文档的故障排查部分
4. 查阅相关技术文档

---

**创建时间**: 2025年  
**最后更新**: 2025年  
**版本**: v1.0.0
