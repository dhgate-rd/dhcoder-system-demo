# 用工薪酬系统数据库文档

## 📋 目录结构

```
database/
├── 01_create_tables.sql          # 创建所有数据库表
├── 02_create_indexes.sql         # 创建索引优化
├── 03_init_data.sql              # 初始化基础数据
├── 04_useful_queries.sql         # 常用查询SQL脚本
├── README.md                     # 本文档（快速开始指南）
├── ER_DIAGRAM.md                 # 数据库ER图设计
├── MIGRATION_GUIDE.md            # 数据库迁移指南
├── PERFORMANCE_OPTIMIZATION.md   # 性能优化最佳实践
└── backup/                       # 数据库备份目录（需手动创建）
```

## 📚 文档导航

| 文档 | 说明 | 适用人群 |
|------|------|----------|
| [README.md](README.md) | 快速开始指南 | 所有开发者 |
| [ER_DIAGRAM.md](ER_DIAGRAM.md) | 数据库ER图、表关系说明 | 后端开发、数据库设计人员 |
| [MIGRATION_GUIDE.md](MIGRATION_GUIDE.md) | 数据库迁移、版本管理 | DBA、后端开发 |
| [PERFORMANCE_OPTIMIZATION.md](PERFORMANCE_OPTIMIZATION.md) | 性能优化、最佳实践 | DBA、高级后端开发 |

### SQL脚本说明

| 脚本 | 说明 | 执行顺序 |
|------|------|----------|
| 01_create_tables.sql | 创建24张核心业务表 | 1 |
| 02_create_indexes.sql | 创建性能优化索引 | 2 |
| 03_init_data.sql | 初始化基础数据和测试数据 | 3 |
| 04_useful_queries.sql | 常用业务查询SQL（可选） | - |

## 🚀 快速开始

### 1. 环境要求

- MySQL 8.0+
- 字符集：utf8mb4
- 排序规则：utf8mb4_0900_ai_ci
- 存储引擎：InnoDB

### 2. 创建数据库

```bash
# 登录MySQL
mysql -u root -p

# 创建数据库
CREATE DATABASE IF NOT EXISTS employment_system 
  CHARACTER SET utf8mb4 
  COLLATE utf8mb4_0900_ai_ci;

# 使用数据库
USE employment_system;
```

### 3. 执行SQL脚本

```bash
# 方式1：命令行执行
mysql -u root -p employment_system < 01_create_tables.sql
mysql -u root -p employment_system < 02_create_indexes.sql
mysql -u root -p employment_system < 03_init_data.sql

# 方式2：MySQL内执行
mysql> SOURCE /path/to/database/01_create_tables.sql;
mysql> SOURCE /path/to/database/02_create_indexes.sql;
mysql> SOURCE /path/to/database/03_init_data.sql;
```

### 4. 验证安装

```sql
-- 查看所有表
SHOW TABLES;

-- 查看表结构（以企业表为例）
DESC enterprises;

-- 查看初始数据
SELECT * FROM admins;
SELECT * FROM demand_categories;
SELECT * FROM system_configs;
```

## 📊 数据库表说明

### 核心表分类

#### 1. 用户与账户相关表（5张）

| 表名 | 说明 | 关键字段 |
|------|------|---------|
| `enterprises` | 企业信息表 | id, tax_number, name, status |
| `workers` | 工人信息表 | id, phone, name, auth_status |
| `admins` | 管理员表 | id, username, role |
| `accounts` | 资金账户表 | id, user_id, user_type, balance |
| `account_flows` | 账户流水表 | id, account_id, flow_type, amount |

#### 2. 业务核心表（4张）

| 表名 | 说明 | 关键字段 |
|------|------|---------|
| `demand_categories` | 需求分类表 | id, name, sort |
| `demands` | 用工需求表 | id, demand_no, enterprise_id, status |
| `responses` | 需求响应表 | id, demand_id, worker_id, status |
| `orders` | 用工订单表 | id, order_no, demand_id, worker_id, status |

#### 3. 支付与财务表（3张）

| 表名 | 说明 | 关键字段 |
|------|------|---------|
| `payments` | 支付记录表 | id, payment_no, order_id, status |
| `tax_records` | 税务记录表 | id, order_id, worker_id, tax_amount |
| `invoices` | 发票信息表 | id, invoice_no, enterprise_id, status |

#### 4. 评价与申诉表（2张）

| 表名 | 说明 | 关键字段 |
|------|------|---------|
| `reviews` | 评价表 | id, order_id, reviewer_id, rating |
| `disputes` | 申诉表 | id, dispute_no, order_id, status |

#### 5. 消息与通知表（2张）

| 表名 | 说明 | 关键字段 |
|------|------|---------|
| `messages` | 消息表 | id, user_id, type, is_read |
| `sms_logs` | 短信记录表 | id, phone, template_code, status |

#### 6. 系统管理表（5张）

| 表名 | 说明 | 关键字段 |
|------|------|---------|
| `system_configs` | 系统配置表 | id, key, value, type |
| `operation_logs` | 操作日志表 | id, user_id, module, action |
| `worker_auth_records` | 工人认证记录表 | id, worker_id, status |
| `dictionaries` | 数据字典表 | id, type, code, value |
| `regions` | 地区表 | id, code, name, level |

**总计：24张表**

## 🔑 关键字段说明

### 状态字段枚举值

#### 企业/工人状态（status）
- `0` - 待审核
- `1` - 正常
- `2` - 已冻结
- `3` - 审核不通过

#### 认证状态（auth_status）
- `0` - 未认证
- `1` - 认证中
- `2` - 已认证
- `3` - 认证失败

#### 需求状态（demands.status）
- `0` - 草稿
- `1` - 待响应
- `2` - 有响应
- `3` - 已确认
- `4` - 进行中
- `5` - 已完成
- `6` - 已支付
- `7` - 已取消

#### 订单状态（orders.status）
- `1` - 进行中
- `2` - 待验收
- `3` - 已完成
- `4` - 已结算
- `5` - 申诉中
- `6` - 已取消
- `7` - 已退款

#### 支付状态（payments.status）
- `0` - 处理中
- `1` - 成功
- `2` - 失败
- `3` - 已退款

### 用户类型（user_type）
- `1` - 企业
- `2` - 工人
- `3` - 平台/管理员

### 流水类型（flow_type）
- `1` - 充值
- `2` - 支付
- `3` - 退款
- `4` - 结算收入
- `5` - 提现
- `6` - 冻结
- `7` - 解冻

## 🔐 默认账号

### 管理员账号
| 账号 | 密码 | 角色 | 说明 |
|------|------|------|------|
| admin | Admin@123456 | super_admin | 超级管理员 |
| finance | Admin@123456 | finance | 财务管理员 |
| service | Admin@123456 | customer_service | 客服人员 |

### 测试企业账号
| 税号 | 密码 | 企业名称 |
|------|------|---------|
| 91310115MA1K3B0B3G | Password@123 | 示例科技有限公司 |
| 91110108MA01234567 | Password@123 | 快乐搬家公司 |
| 91440300MA5D1234AB | Password@123 | 星辰物流有限公司 |

### 测试工人账号
| 手机号 | 密码 | 姓名 | 评分 |
|--------|------|------|------|
| 13800138100 | Password@123 | 赵六 | 4.8 |
| 13800138101 | Password@123 | 钱七 | 4.9 |
| 13800138102 | Password@123 | 孙八 | 5.0 |
| 13800138103 | Password@123 | 周九 | 4.7 |
| 13800138104 | Password@123 | 吴十 | 4.6 |

## 📈 索引说明

### 主键索引
- 所有表都有自增主键 `id`

### 唯一索引
- `enterprises.tax_number` - 企业税号唯一
- `workers.phone` - 工人手机号唯一
- `admins.username` - 管理员账号唯一
- `demands.demand_no` - 需求编号唯一
- `orders.order_no` - 订单编号唯一
- `payments.payment_no` - 支付流水号唯一
- `invoices.invoice_no` - 发票号码唯一

### 复合索引
针对高频查询场景创建了多个复合索引，详见 `02_create_indexes.sql`

## 🔄 数据流转说明

### 需求发布流程
```
企业注册 → 审核通过 → 充值 → 发布需求 → 工人响应 → 
确认工人 → 冻结资金 → 工作进行 → 提交完成 → 企业验收 → 
支付费用 → 进入结算池 → 扣税结算 → 工人到账
```

### 状态流转
- **需求状态**：草稿 → 待响应 → 有响应 → 已确认 → 进行中 → 已完成 → 已支付
- **订单状态**：进行中 → 待验收 → 已完成 → 已结算
- **支付状态**：处理中 → 成功/失败

## 🛡️ 数据安全

### 加密字段
- `enterprises.password` - BCrypt加密
- `workers.password` - BCrypt加密
- `workers.id_card_no` - AES加密
- `workers.bank_account` - AES加密
- `admins.password` - BCrypt加密

### 软删除
以下表支持软删除（`deleted_at`字段）：
- enterprises
- workers
- demands

### 乐观锁
- `accounts.version` - 账户余额更新使用乐观锁防止并发问题

## 📊 数据统计查询示例

### 1. 平台总览统计
```sql
-- 今日新增需求数
SELECT COUNT(*) as today_demands
FROM demands
WHERE DATE(created_at) = CURDATE();

-- 今日新增订单数
SELECT COUNT(*) as today_orders
FROM orders
WHERE DATE(created_at) = CURDATE();

-- 平台总交易额
SELECT SUM(total_amount) as total_amount
FROM orders
WHERE status >= 3;
```

### 2. 企业数据统计
```sql
-- 企业发布需求统计
SELECT 
  e.name,
  COUNT(d.id) as demand_count,
  COUNT(CASE WHEN d.status = 5 THEN 1 END) as completed_count,
  SUM(o.total_amount) as total_amount
FROM enterprises e
LEFT JOIN demands d ON e.id = d.enterprise_id
LEFT JOIN orders o ON d.id = o.demand_id
GROUP BY e.id;
```

### 3. 工人数据统计
```sql
-- 工人收入统计
SELECT 
  w.name,
  w.completed_orders,
  w.total_income,
  w.rating,
  COUNT(o.id) as order_count,
  SUM(o.order_amount) as current_month_income
FROM workers w
LEFT JOIN orders o ON w.id = o.worker_id 
  AND YEAR(o.created_at) = YEAR(CURDATE())
  AND MONTH(o.created_at) = MONTH(CURDATE())
GROUP BY w.id;
```

### 4. 财务统计
```sql
-- 月度收入统计
SELECT 
  DATE_FORMAT(created_at, '%Y-%m') as month,
  SUM(CASE WHEN flow_type = 1 THEN amount ELSE 0 END) as recharge,
  SUM(CASE WHEN flow_type = 2 THEN amount ELSE 0 END) as payment,
  SUM(CASE WHEN flow_type = 5 THEN amount ELSE 0 END) as withdraw
FROM payments
WHERE status = 1
GROUP BY DATE_FORMAT(created_at, '%Y-%m')
ORDER BY month DESC;
```

## 🔧 维护命令

### 备份数据库
```bash
# 完整备份
mysqldump -u root -p employment_system > backup/employment_system_$(date +%Y%m%d).sql

# 仅备份结构
mysqldump -u root -p --no-data employment_system > backup/employment_system_schema.sql

# 仅备份数据
mysqldump -u root -p --no-create-info employment_system > backup/employment_system_data.sql
```

### 恢复数据库
```bash
mysql -u root -p employment_system < backup/employment_system_20240101.sql
```

### 优化表
```sql
-- 优化所有表
OPTIMIZE TABLE enterprises, workers, demands, orders, payments;

-- 分析表
ANALYZE TABLE enterprises, workers, demands, orders, payments;

-- 检查表
CHECK TABLE enterprises, workers, demands, orders, payments;

-- 修复表
REPAIR TABLE enterprises;
```

### 查看表状态
```sql
-- 查看表大小
SELECT 
  table_name,
  ROUND(((data_length + index_length) / 1024 / 1024), 2) AS "Size (MB)",
  table_rows
FROM information_schema.TABLES
WHERE table_schema = 'employment_system'
ORDER BY (data_length + index_length) DESC;

-- 查看索引使用情况
SHOW INDEX FROM demands;
```

## 📝 数据字典导出

可以使用以下查询导出完整的数据字典：

```sql
SELECT 
  table_name AS '表名',
  column_name AS '字段名',
  column_type AS '数据类型',
  is_nullable AS '允许空',
  column_key AS '键',
  column_default AS '默认值',
  column_comment AS '备注'
FROM information_schema.columns
WHERE table_schema = 'employment_system'
ORDER BY table_name, ordinal_position;
```

## ⚠️ 注意事项

1. **生产环境部署前**：
   - 修改所有默认密码
   - 删除测试数据
   - 配置数据库用户权限
   - 启用SSL连接
   - 配置防火墙规则

2. **性能优化**：
   - 定期执行 `ANALYZE TABLE` 更新统计信息
   - 监控慢查询日志
   - 根据实际查询调整索引
   - 考虑分库分表（订单表、流水表）

3. **数据备份**：
   - 每日自动备份
   - 异地备份存储
   - 定期测试恢复流程

4. **安全建议**：
   - 使用独立数据库账号，遵循最小权限原则
   - 敏感字段加密存储
   - 启用binlog用于数据恢复
   - 配置数据库审计

## 📞 技术支持

如有问题，请联系：
- 技术支持邮箱：tech@example.com
- 文档维护：开发团队

---

**版本**: v1.0  
**更新日期**: 2025年  
**维护**: 系统开发团队
