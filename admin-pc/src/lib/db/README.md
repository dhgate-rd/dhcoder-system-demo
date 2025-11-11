# 数据库连接服务

本目录包含 MySQL 数据库连接服务和数据源切换逻辑。

## 📁 文件结构

```
src/lib/db/
├── mysql.ts           # MySQL 连接池管理
├── dataSource.ts      # 数据源切换服务
└── README.md          # 本文档
```

## 🚀 快速开始

### 1. 安装依赖

```bash
pnpm add mysql2
```

### 2. 配置环境变量

复制 `.env.example` 到 `.env.local` 并配置：

```bash
# 数据源配置
# mock - 使用 Mock 数据（本地开发）
# database - 使用 MySQL 数据库（生产/预发布）
DATA_SOURCE=mock

# MySQL 数据库配置
DB_HOST=localhost
DB_PORT=3306
DB_NAME=employment_system
DB_USER=root
DB_PASSWORD=your_password
DB_CHARSET=utf8mb4
DB_CONNECTION_LIMIT=10
```

### 3. 初始化数据源

数据源会在首次使用时自动初始化，也可以手动初始化：

```typescript
import { dataSource } from '@/lib/db/dataSource';

// 初始化数据源
await dataSource.initialize();

// 检查数据源类型
console.log('数据源类型:', dataSource.getSourceType());
```

## 📖 使用指南

### 数据源切换

系统会根据环境自动切换数据源：

- **开发环境** (`NODE_ENV=development`): 默认使用 **Mock 数据**
- **生产环境** (`NODE_ENV=production`): 使用 **数据库**
- **预发布环境** (`NEXT_PUBLIC_ENV=staging`): 使用 **数据库**

你也可以通过环境变量 `DATA_SOURCE` 强制指定数据源类型：

```bash
# 强制使用 Mock 数据
DATA_SOURCE=mock pnpm dev

# 强制使用数据库
DATA_SOURCE=database pnpm dev
```

### 在服务层使用数据源切换

```typescript
import { dataSource } from '@/lib/db/dataSource';
import { mockOrders } from '@/lib/mock/orders';
import { orderRepository } from '@/lib/repositories/OrderRepository';

// 方式一：使用 execute 方法
const orders = await dataSource.execute(
  // Mock 数据函数
  () => mockOrders,
  // 数据库查询函数
  async () => {
    return await orderRepository.findAll();
  }
);

// 方式二：手动判断
if (dataSource.isMock()) {
  // 使用 Mock 数据
  const orders = mockOrders;
} else {
  // 使用数据库
  const orders = await orderRepository.findAll();
}
```

### 使用数据库管理器

```typescript
import { dbManager } from '@/lib/db/mysql';

// 执行查询
const result = await dbManager.query<Order>('SELECT * FROM orders WHERE id = ?', [1]);

if (result.success) {
  console.log('查询结果:', result.data);
}

// 执行插入
const insertResult = await dbManager.insert(
  'INSERT INTO orders (order_no, enterprise_id) VALUES (?, ?)',
  ['ORD20240101', 1]
);

if (insertResult.success) {
  console.log('插入ID:', insertResult.insertId);
}

// 执行更新
const updateResult = await dbManager.update(
  'UPDATE orders SET status = ? WHERE id = ?',
  [2, 1]
);

// 事务操作
const connection = await dbManager.beginTransaction();
if (connection) {
  try {
    await connection.execute('UPDATE accounts SET balance = balance - 100 WHERE id = 1');
    await connection.execute('UPDATE accounts SET balance = balance + 100 WHERE id = 2');
    await dbManager.commit(connection);
  } catch (error) {
    await dbManager.rollback(connection);
  }
}
```

### 使用 Repository

Repository 提供了更高级的数据访问抽象：

```typescript
import { orderRepository } from '@/lib/repositories/OrderRepository';

// 查询订单列表（带分页）
const result = await orderRepository.findOrdersByConditions(
  {
    status: 1,
    enterprise_id: 100,
  },
  {
    page: 1,
    limit: 20,
  }
);

// 获取订单详情
const order = await orderRepository.findOrderDetailById(1);

// 更新订单状态
await orderRepository.updateOrderStatus(1, 2);

// 获取订单统计
const stats = await orderRepository.getOrderStatistics({
  start_date: '2024-01-01',
  end_date: '2024-12-31',
});
```

### 使用 Service

Service 层整合了 Mock 数据和数据库数据：

```typescript
import { orderService } from '@/lib/services/OrderService';

// 获取订单列表（自动切换数据源）
const orders = await orderService.getOrderList({
  page: 1,
  limit: 20,
  status: 1,
});

// 获取订单详情
const order = await orderService.getOrderDetail(1);

// 获取订单统计
const stats = await orderService.getOrderStatistics();

// 创建订单（仅数据库模式支持）
const result = await orderService.createOrder({
  enterprise_id: 1,
  worker_id: 2,
  demand_id: 3,
  order_amount: 1000,
  service_fee: 50,
  total_amount: 1050,
  status: 1,
});
```

## 🔧 API 路由集成

在 API 路由中使用服务层：

```typescript
// src/app/api/orders/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { orderService } from '@/lib/services/OrderService';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    // 自动根据环境切换数据源
    const data = await orderService.getOrderList({ page, limit });

    return NextResponse.json({
      code: 0,
      message: 'Success',
      data,
    });
  } catch (error) {
    return NextResponse.json(
      {
        code: 500,
        message: '获取订单列表失败',
        data: null,
      },
      { status: 500 }
    );
  }
}
```

## 🔍 健康检查

```typescript
import { dataSource } from '@/lib/db/dataSource';
import { dbManager } from '@/lib/db/mysql';

// 数据源健康检查
const health = await dataSource.healthCheck();
console.log('数据源状态:', health);
// 输出: { status: 'healthy', source: 'mock', message: '...' }

// 数据库连接健康检查
const dbHealth = await dbManager.healthCheck();
console.log('数据库状态:', dbHealth);
// 输出: { isHealthy: true, message: '数据库连接正常' }

// 获取连接池状态
const poolStatus = dbManager.getPoolStatus();
console.log('连接池状态:', poolStatus);
```

## 📊 最佳实践

### 1. 分层架构

```
API Route (路由层)
    ↓
Service (服务层) - 处理业务逻辑，整合 Mock 和数据库
    ↓
Repository (数据访问层) - 封装数据库操作
    ↓
Database (数据库层) - MySQL 连接池
```

### 2. 错误处理

```typescript
try {
  const data = await orderService.getOrderList(params);
  return { success: true, data };
} catch (error) {
  console.error('获取订单失败:', error);
  // 数据源会自动尝试降级到 Mock 数据
  return { success: false, error: '获取订单失败' };
}
```

### 3. 事务处理

```typescript
const connection = await dbManager.beginTransaction();
if (!connection) {
  throw new Error('无法开始事务');
}

try {
  // 执行多个数据库操作
  await connection.execute('UPDATE ...');
  await connection.execute('INSERT ...');
  
  // 提交事务
  await dbManager.commit(connection);
} catch (error) {
  // 回滚事务
  await dbManager.rollback(connection);
  throw error;
}
```

### 4. 连接池管理

```typescript
// 应用启动时初始化
import { initDatabase } from '@/lib/db/mysql';

await initDatabase();

// 应用关闭时清理
process.on('SIGTERM', async () => {
  await dbManager.close();
  process.exit(0);
});
```

## 🧪 测试

### 切换到 Mock 模式测试

```bash
DATA_SOURCE=mock pnpm dev
```

### 切换到数据库模式测试

```bash
# 确保数据库已启动并配置正确
DATA_SOURCE=database pnpm dev
```

## 📝 注意事项

1. **开发环境**: 默认使用 Mock 数据，无需配置数据库
2. **生产环境**: 必须配置数据库连接信息
3. **数据一致性**: Mock 数据仅存在内存中，重启后重置
4. **性能考虑**: 使用连接池管理数据库连接，避免频繁创建连接
5. **错误处理**: 数据库查询失败时，系统会自动尝试降级到 Mock 数据

## 🔗 相关文档

- [MySQL 配置](../../../../../../database/README.md)
- [Repository 文档](../repositories/README.md)
- [Service 文档](../services/README.md)
- [Mock 数据文档](../mock/README.md)

## 🆘 常见问题

### Q1: 如何确认当前使用的数据源？

```typescript
import { dataSource } from '@/lib/db/dataSource';

console.log('当前数据源:', dataSource.getSourceType());
// 输出: 'mock' 或 'database'
```

### Q2: 数据库连接失败怎么办？

系统会自动降级到 Mock 数据源，查看控制台日志了解详情。

### Q3: 如何添加新的数据表 Repository？

参考 `OrderRepository.ts`，创建新的 Repository 类继承 `BaseRepository`。

### Q4: Mock 模式支持写入操作吗？

Mock 模式下的写入操作会返回失败，建议在数据库模式下测试写入功能。

---

**创建时间**: 2025年  
**最后更新**: 2025年
