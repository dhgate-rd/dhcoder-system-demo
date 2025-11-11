# 快速开始 - MySQL 数据库连接服务

> 5 分钟快速配置 MySQL 数据库连接服务

## 🚀 一键安装

```bash
# 1. 运行自动安装脚本
./setup-database.sh

# 脚本会自动完成：
# ✓ 安装 mysql2 依赖
# ✓ 配置环境变量
# ✓ 初始化数据库（可选）
```

## 📝 手动安装（可选）

如果自动脚本失败，可以手动安装：

### 步骤 1: 安装依赖

```bash
cd admin-pc
pnpm add mysql2
```

### 步骤 2: 配置环境

```bash
# 复制环境变量文件
cp .env.example .env.local

# 编辑 .env.local
# 开发环境使用 Mock 数据（默认）
DATA_SOURCE=mock

# 或使用数据库
DATA_SOURCE=database
DB_HOST=localhost
DB_PORT=3306
DB_NAME=employment_system
DB_USER=root
DB_PASSWORD=your_password
```

### 步骤 3: 启动服务

```bash
pnpm dev
```

### 步骤 4: 验证

访问健康检查接口：
```bash
curl http://localhost:3001/api/health
```

## 💡 两种模式

### 模式 1: Mock 数据（推荐用于本地开发）

**优点**:
- ✅ 无需配置数据库
- ✅ 启动快速
- ✅ 数据一致性

**配置**:
```bash
DATA_SOURCE=mock
```

**启动**:
```bash
cd admin-pc
pnpm dev
```

### 模式 2: 数据库（用于生产/预发布）

**优点**:
- ✅ 数据持久化
- ✅ 支持写入操作
- ✅ 真实环境测试

**前置条件**:
1. MySQL 8.0+ 已安装并运行
2. 数据库已初始化

**配置**:
```bash
DATA_SOURCE=database
DB_HOST=localhost
DB_PORT=3306
DB_NAME=employment_system
DB_USER=root
DB_PASSWORD=your_password
```

**初始化数据库**:
```bash
cd database
./deploy.sh

# 或手动执行
mysql -u root -p < 00_create_database.sql
mysql -u root -p < 01_create_tables.sql
mysql -u root -p < 02_create_indexes.sql
mysql -u root -p < 03_init_data.sql
```

**启动**:
```bash
cd admin-pc
pnpm dev
```

## 📊 数据源切换

### 查看当前数据源

```bash
curl http://localhost:3001/api/health
```

返回示例：
```json
{
  "code": 0,
  "data": {
    "dataSource": {
      "type": "mock",  // 或 "database"
      "status": "healthy"
    }
  }
}
```

### 临时切换数据源

```bash
# 强制使用 Mock
DATA_SOURCE=mock pnpm dev

# 强制使用数据库
DATA_SOURCE=database pnpm dev
```

## 🔍 验证安装

### 1. 检查依赖

```bash
cd admin-pc
pnpm list mysql2
```

应该显示：
```
mysql2 3.x.x
```

### 2. 检查文件

确认以下文件存在：
```
✓ admin-pc/src/lib/db/mysql.ts
✓ admin-pc/src/lib/db/dataSource.ts
✓ admin-pc/src/lib/repositories/BaseRepository.ts
✓ admin-pc/src/lib/repositories/OrderRepository.ts
✓ admin-pc/src/lib/services/OrderService.ts
✓ admin-pc/src/app/api/health/route.ts
```

### 3. 测试 API

```bash
# 测试健康检查
curl http://localhost:3001/api/health

# 测试订单接口
curl http://localhost:3001/api/orders?page=1&limit=10
```

## 🐛 常见问题

### Q1: 依赖安装失败

```bash
# 清理缓存后重试
pnpm store prune
pnpm install
pnpm add mysql2
```

### Q2: 数据库连接失败

检查配置：
```bash
# 测试数据库连接
mysql -h localhost -P 3306 -u root -p

# 检查 .env.local 配置
cat admin-pc/.env.local | grep DB_
```

### Q3: Mock 数据没有生效

确认配置：
```bash
# 检查环境变量
echo $DATA_SOURCE

# 查看控制台日志
# 应该看到: [DataSource] 数据源类型: mock
```

### Q4: 数据源切换不生效

重启服务：
```bash
# Ctrl+C 停止服务
# 然后重新启动
pnpm dev
```

## 📚 下一步

1. **查看完整文档**
   - [数据库配置指南](./DATABASE_SETUP_GUIDE.md)
   - [服务实现总结](./DATABASE_SERVICE_SUMMARY.md)
   - [数据库服务文档](./admin-pc/src/lib/db/README.md)

2. **学习使用方式**
   ```typescript
   // 在 API 路由中使用
   import { orderService } from '@/lib/services/OrderService';
   
   const data = await orderService.getOrderList({ page: 1, limit: 20 });
   ```

3. **扩展其他数据表**
   - 参考 OrderRepository 创建新的 Repository
   - 参考 OrderService 创建新的 Service
   - 更新对应的 API 路由

## 🎉 完成！

现在你可以：
- ✅ 在开发环境使用 Mock 数据
- ✅ 在生产环境使用数据库
- ✅ 一键切换数据源
- ✅ 开始开发业务功能

祝开发顺利！ 🚀

---

**需要帮助？**
- 查看 [DATABASE_SETUP_GUIDE.md](./DATABASE_SETUP_GUIDE.md)
- 查看 [DATABASE_SERVICE_SUMMARY.md](./DATABASE_SERVICE_SUMMARY.md)
