# 类型定义文档

本目录包含项目的 TypeScript 类型定义。

## 📁 文件结构

```
src/types/
├── api.ts          # API 响应类型
├── order.ts        # 订单业务类型
├── user.ts         # 用户类型
├── demand.ts       # 需求类型
├── database.ts     # 数据库字段类型（新增）
└── README.md       # 本文档
```

## 🎯 类型分类

### 1. 业务类型（Business Types）

定义业务逻辑相关的类型，如 Order、User、Demand 等。

**特点**：
- 面向业务逻辑
- 用于前端展示和 API 交互
- 可能不包含所有数据库字段

**示例**：
```typescript
// types/order.ts
export interface Order {
  id: number;
  demand_id: number;
  worker_id: number;
  enterprise_id: number;
  order_amount: number;
  status: number;
  // ... 其他业务字段
}
```

### 2. 数据库类型（Database Types）

定义数据库表的完整字段类型。

**特点**：
- 包含所有数据库字段
- 包含时间戳字段（created_at, updated_at, deleted_at）
- 包含数据库特有字段（如 order_no）
- 用于 Repository 层操作

**示例**：
```typescript
// types/database.ts
export interface OrderDatabaseFields extends Partial<Order> {
  order_no?: string;         // 数据库特有字段
  created_at?: string;       // 时间戳
  updated_at?: string;       // 时间戳
  deleted_at?: string | null; // 软删除标记
}
```

### 3. API 类型（API Types）

定义 API 请求和响应的类型。

**示例**：
```typescript
// types/api.ts
export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T | null;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}
```

## 🔧 使用场景

### 场景 1: 在 Service 层插入数据

**问题**：业务类型可能缺少数据库特有字段，导致类型错误。

**解决方案**：使用 `OrderDatabaseFields` 类型。

```typescript
// ❌ 错误示例
async createOrder(orderData: Partial<Order>) {
  const orderId = await orderRepository.insert({
    ...orderData,
    order_no: orderNo,  // ❌ 类型错误：order_no 不在 Order 类型中
  });
}

// ✅ 正确示例
import type { OrderDatabaseFields } from '@/types/database';

async createOrder(orderData: Partial<Order>) {
  const orderInsertData: OrderDatabaseFields = {
    ...orderData,
    order_no: orderNo,        // ✅ 正确
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  
  const orderId = await orderRepository.insert(orderInsertData);
}
```

### 场景 2: 在 Repository 层查询数据

Repository 返回的数据可能包含数据库字段，但业务层只需要业务字段。

```typescript
// Repository 查询
const orders = await orderRepository.findAll();
// 返回类型：Order[]（包含业务字段）

// 如果需要完整的数据库字段
const ordersWithTimestamps = await orderRepository.executeQuery<OrderDatabaseFields>(
  'SELECT * FROM orders'
);
```

### 场景 3: 在 API 路由中使用

```typescript
// API Route
export async function POST(request: NextRequest) {
  const body = await request.json();
  
  // 使用业务类型
  const orderData: Partial<Order> = {
    demand_id: body.demand_id,
    worker_id: body.worker_id,
    order_amount: body.order_amount,
    // ...
  };
  
  // Service 层会自动处理数据库字段
  const result = await orderService.createOrder(orderData);
  
  return NextResponse.json({ code: 0, data: result });
}
```

## 📝 添加新类型

### 步骤 1: 定义业务类型

```typescript
// types/settlement.ts
export interface Settlement {
  id: number;
  order_id: number;
  amount: number;
  status: number;
  // ... 业务字段
}
```

### 步骤 2: 定义数据库类型

```typescript
// types/database.ts
export interface SettlementDatabaseFields extends Partial<Settlement> {
  settlement_no?: string;
  created_at?: string;
  updated_at?: string;
  deleted_at?: string | null;
}
```

### 步骤 3: 在 Repository 中使用

```typescript
// repositories/SettlementRepository.ts
export class SettlementRepository extends BaseRepository<Settlement> {
  constructor() {
    super('settlements');
  }
}
```

### 步骤 4: 在 Service 中使用

```typescript
// services/SettlementService.ts
import type { SettlementDatabaseFields } from '@/types/database';

async createSettlement(data: Partial<Settlement>) {
  const insertData: SettlementDatabaseFields = {
    ...data,
    settlement_no: this.generateSettlementNo(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  
  return await settlementRepository.insert(insertData);
}
```

## 🎓 最佳实践

### 1. 分离业务类型和数据库类型

```typescript
// ✅ 好的做法
interface Order { /* 业务字段 */ }
interface OrderDatabaseFields extends Partial<Order> { /* 数据库字段 */ }

// ❌ 不好的做法
interface Order { /* 混合所有字段 */ }
```

### 2. 使用泛型提高复用性

```typescript
// types/database.ts
export type WithTimestamps<T> = T & DatabaseTimestamps;
export type WithSoftDelete<T> = T & SoftDeletable;

// 使用
type OrderWithTimestamps = WithTimestamps<Order>;
```

### 3. 明确可选字段

```typescript
// 插入时某些字段可选
interface OrderInsert extends Partial<Order> {
  enterprise_id: number;  // 必填
  worker_id: number;      // 必填
}

// 更新时所有字段可选
interface OrderUpdate extends Partial<Order> {}
```

### 4. 使用类型守卫

```typescript
function isOrderWithTimestamps(order: any): order is OrderDatabaseFields {
  return 'created_at' in order && 'updated_at' in order;
}
```

## 🐛 常见问题

### Q1: 为什么需要 OrderDatabaseFields？

**A**: 业务类型（Order）通常不包含数据库内部字段（如 order_no、时间戳等），而 Repository 层需要这些字段进行数据库操作。`OrderDatabaseFields` 桥接了业务层和数据层。

### Q2: 什么时候使用 Partial<Order>？

**A**: 
- 更新操作：所有字段都是可选的
- 创建操作：部分字段可选，部分必填
- 查询条件：根据需要选择字段

### Q3: 类型错误 "Property 'xxx' does not exist on type 'Order'"

**A**: 
1. 检查该字段是否属于数据库字段
2. 如果是，使用 `OrderDatabaseFields`
3. 如果是业务字段，在 Order 类型中添加该字段

### Q4: 如何处理嵌套对象？

```typescript
interface Order {
  id: number;
  enterprise?: {
    id: number;
    name: string;
  };
  worker?: {
    id: number;
    name: string;
  };
}

// Repository 返回时可能不包含嵌套对象
// Service 层需要组装完整数据
```

## 📚 参考资源

- [TypeScript 官方文档](https://www.typescriptlang.org/docs/)
- [TypeScript Deep Dive](https://basarat.gitbook.io/typescript/)
- [Effective TypeScript](https://effectivetypescript.com/)

---

**创建时间**: 2025年  
**最后更新**: 2025年
