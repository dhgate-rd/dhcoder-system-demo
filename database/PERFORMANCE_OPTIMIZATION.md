# 数据库性能优化最佳实践

## 📋 目录
- [索引优化](#索引优化)
- [查询优化](#查询优化)
- [表结构优化](#表结构优化)
- [缓存策略](#缓存策略)
- [分库分表](#分库分表)
- [监控与诊断](#监控与诊断)
- [配置优化](#配置优化)

## 🔍 索引优化

### 索引使用原则

#### 1. 什么时候需要索引

✅ **应该创建索引的场景**:
- WHERE子句中频繁查询的列
- JOIN操作的关联列
- ORDER BY和GROUP BY的列
- 唯一约束的列
- 外键列

❌ **不应该创建索引的场景**:
- 表数据量很小（<1000行）
- 频繁更新的列
- 区分度很低的列（如性别、状态等值很少的列）
- TEXT、BLOB类型的列

#### 2. 索引类型选择

```sql
-- 单列索引
CREATE INDEX idx_phone ON workers(phone);

-- 复合索引（注意顺序很重要）
CREATE INDEX idx_status_city_date ON demands(status, city, created_at);

-- 唯一索引
CREATE UNIQUE INDEX uk_tax_number ON enterprises(tax_number);

-- 全文索引
CREATE FULLTEXT INDEX ft_title_content ON demands(title, description) WITH PARSER ngram;

-- 前缀索引（适用于长字符串）
CREATE INDEX idx_description ON demands(description(100));
```

#### 3. 复合索引最左前缀原则

```sql
-- 创建复合索引
CREATE INDEX idx_abc ON orders(enterprise_id, worker_id, status);

-- ✅ 可以使用索引的查询
SELECT * FROM orders WHERE enterprise_id = 1;
SELECT * FROM orders WHERE enterprise_id = 1 AND worker_id = 2;
SELECT * FROM orders WHERE enterprise_id = 1 AND worker_id = 2 AND status = 1;

-- ❌ 不能使用索引的查询
SELECT * FROM orders WHERE worker_id = 2;
SELECT * FROM orders WHERE status = 1;
SELECT * FROM orders WHERE worker_id = 2 AND status = 1;
```

#### 4. 索引覆盖

```sql
-- 创建覆盖索引，避免回表查询
CREATE INDEX idx_cover ON demands(status, city, budget, worker_count);

-- ✅ 索引覆盖查询（性能好）
SELECT budget, worker_count 
FROM demands 
WHERE status = 1 AND city = '上海市';

-- ❌ 需要回表查询（性能差）
SELECT title, description, budget, worker_count 
FROM demands 
WHERE status = 1 AND city = '上海市';
```

### 索引优化示例

#### 场景1: 需求搜索优化

```sql
-- 优化前
SELECT * FROM demands 
WHERE status IN (1, 2) 
  AND city = '上海市' 
ORDER BY created_at DESC 
LIMIT 20;

-- 创建复合索引
CREATE INDEX idx_status_city_created ON demands(status, city, created_at);

-- 优化后（使用索引）
-- 执行计划：key=idx_status_city_created, type=range
```

#### 场景2: 订单统计优化

```sql
-- 优化前
SELECT enterprise_id, COUNT(*) as order_count, SUM(total_amount) as total_amount
FROM orders
WHERE status >= 3
GROUP BY enterprise_id;

-- 创建索引
CREATE INDEX idx_status_enterprise ON orders(status, enterprise_id);

-- 优化后（使用索引）
```

## 🚀 查询优化

### 1. 避免全表扫描

```sql
-- ❌ 不推荐：使用函数导致索引失效
SELECT * FROM workers WHERE YEAR(created_at) = 2024;

-- ✅ 推荐：使用范围查询
SELECT * FROM workers 
WHERE created_at >= '2024-01-01' AND created_at < '2025-01-01';

-- ❌ 不推荐：使用LIKE前模糊查询
SELECT * FROM enterprises WHERE name LIKE '%科技%';

-- ✅ 推荐：使用全文索引
SELECT * FROM enterprises WHERE MATCH(name) AGAINST('科技' IN BOOLEAN MODE);

-- ❌ 不推荐：OR条件（可能不走索引）
SELECT * FROM demands WHERE status = 1 OR status = 2;

-- ✅ 推荐：使用IN
SELECT * FROM demands WHERE status IN (1, 2);
```

### 2. SELECT优化

```sql
-- ❌ 不推荐：SELECT *
SELECT * FROM demands WHERE id = 1;

-- ✅ 推荐：只查询需要的字段
SELECT id, title, budget, city FROM demands WHERE id = 1;

-- ❌ 不推荐：重复查询
SELECT COUNT(*) FROM orders;
SELECT SUM(total_amount) FROM orders;

-- ✅ 推荐：一次查询
SELECT COUNT(*) as order_count, SUM(total_amount) as total_amount FROM orders;
```

### 3. JOIN优化

```sql
-- ❌ 不推荐：多次子查询
SELECT 
  d.*,
  (SELECT name FROM enterprises WHERE id = d.enterprise_id) as enterprise_name,
  (SELECT COUNT(*) FROM responses WHERE demand_id = d.id) as response_count
FROM demands d
WHERE status = 1;

-- ✅ 推荐：使用LEFT JOIN
SELECT 
  d.*,
  e.name as enterprise_name,
  COUNT(r.id) as response_count
FROM demands d
LEFT JOIN enterprises e ON d.enterprise_id = e.id
LEFT JOIN responses r ON d.id = r.demand_id
WHERE d.status = 1
GROUP BY d.id;

-- 注意：确保JOIN字段有索引
CREATE INDEX idx_enterprise_id ON demands(enterprise_id);
CREATE INDEX idx_demand_id ON responses(demand_id);
```

### 4. 分页优化

```sql
-- ❌ 不推荐：深分页（性能差）
SELECT * FROM orders 
ORDER BY created_at DESC 
LIMIT 10000, 20;

-- ✅ 推荐方式1：使用ID游标
SELECT * FROM orders 
WHERE id < 9980 
ORDER BY id DESC 
LIMIT 20;

-- ✅ 推荐方式2：延迟关联
SELECT o.* FROM orders o
INNER JOIN (
  SELECT id FROM orders 
  ORDER BY created_at DESC 
  LIMIT 10000, 20
) AS t ON o.id = t.id;
```

### 5. 子查询优化

```sql
-- ❌ 不推荐：IN子查询
SELECT * FROM workers 
WHERE id IN (
  SELECT worker_id FROM orders WHERE status = 1
);

-- ✅ 推荐：EXISTS（性能更好）
SELECT * FROM workers w
WHERE EXISTS (
  SELECT 1 FROM orders o 
  WHERE o.worker_id = w.id AND o.status = 1
);

-- ✅ 更推荐：JOIN
SELECT DISTINCT w.* FROM workers w
INNER JOIN orders o ON w.id = o.worker_id
WHERE o.status = 1;
```

### 6. COUNT优化

```sql
-- ❌ 不推荐：COUNT(*) 大表
SELECT COUNT(*) FROM orders;

-- ✅ 推荐方式1：使用近似值
SHOW TABLE STATUS LIKE 'orders';  -- 查看table_rows

-- ✅ 推荐方式2：维护计数表
CREATE TABLE table_counters (
  table_name VARCHAR(50) PRIMARY KEY,
  count BIGINT NOT NULL DEFAULT 0,
  updated_at TIMESTAMP
);

-- 通过触发器或定时任务维护
INSERT INTO table_counters (table_name, count) 
VALUES ('orders', (SELECT COUNT(*) FROM orders))
ON DUPLICATE KEY UPDATE count = VALUES(count), updated_at = NOW();

-- 查询时直接读取
SELECT count FROM table_counters WHERE table_name = 'orders';
```

## 📊 表结构优化

### 1. 字段类型选择

```sql
-- ✅ 使用合适的数据类型
CREATE TABLE example (
  -- 整型：根据范围选择
  id BIGINT,                    -- -2^63 ~ 2^63-1
  age TINYINT UNSIGNED,         -- 0 ~ 255
  count INT UNSIGNED,           -- 0 ~ 4294967295
  
  -- 字符串：定长用CHAR，变长用VARCHAR
  code CHAR(6),                 -- 固定6位，如验证码
  name VARCHAR(100),            -- 变长，最大100
  
  -- 金额：使用DECIMAL
  amount DECIMAL(12,2),         -- 总共12位，小数2位
  
  -- 时间：根据需要选择
  created_at TIMESTAMP,         -- 自动更新
  birthday DATE,                -- 只需要日期
  
  -- 枚举：数量少用TINYINT，多用VARCHAR
  status TINYINT,               -- 1-10种状态
  type VARCHAR(20),             -- 10+种类型
  
  -- JSON：5.7+版本推荐JSON类型
  extra JSON                    -- 动态字段
);

-- ❌ 避免的做法
CREATE TABLE bad_example (
  id VARCHAR(50),               -- 主键应该用整型
  amount FLOAT,                 -- 金额不要用FLOAT（精度问题）
  status VARCHAR(100),          -- 状态用VARCHAR浪费空间
  created_at VARCHAR(50)        -- 时间应该用TIMESTAMP
);
```

### 2. 字段属性优化

```sql
-- ✅ 推荐
CREATE TABLE goods (
  id BIGINT NOT NULL AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL DEFAULT '',          -- 设置默认值
  price DECIMAL(10,2) NOT NULL DEFAULT 0.00,      -- 设置默认值
  status TINYINT NOT NULL DEFAULT 1,              -- 设置默认值
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ❌ 不推荐
CREATE TABLE bad_goods (
  id BIGINT,                    -- 没有NOT NULL
  name VARCHAR(100),            -- 允许NULL
  price DECIMAL(10,2),          -- 允许NULL
  status TINYINT                -- 允许NULL
) ENGINE=MyISAM;                -- 不要用MyISAM
```

### 3. 表拆分

#### 垂直拆分

```sql
-- 原表：字段太多
CREATE TABLE workers_all (
  id BIGINT PRIMARY KEY,
  name VARCHAR(50),
  phone VARCHAR(20),
  -- ... 基本信息 ...
  skills JSON,
  intro TEXT,
  experience TEXT,
  -- ... 大字段 ...
);

-- 拆分为两个表
-- 基本信息表（热数据）
CREATE TABLE workers (
  id BIGINT PRIMARY KEY,
  name VARCHAR(50),
  phone VARCHAR(20),
  -- ... 常用字段 ...
);

-- 扩展信息表（冷数据）
CREATE TABLE worker_profiles (
  worker_id BIGINT PRIMARY KEY,
  skills JSON,
  intro TEXT,
  experience TEXT,
  -- ... 不常用字段 ...
);
```

#### 水平拆分

```sql
-- 按时间分表
CREATE TABLE orders_2024_01 LIKE orders;
CREATE TABLE orders_2024_02 LIKE orders;
CREATE TABLE orders_2024_03 LIKE orders;

-- 使用分区表（推荐）
CREATE TABLE orders_partitioned (
  id BIGINT NOT NULL AUTO_INCREMENT,
  order_no VARCHAR(32) NOT NULL,
  -- ... 其他字段 ...
  created_at TIMESTAMP NOT NULL,
  PRIMARY KEY (id, created_at)
) PARTITION BY RANGE (YEAR(created_at) * 100 + MONTH(created_at)) (
  PARTITION p202401 VALUES LESS THAN (202402),
  PARTITION p202402 VALUES LESS THAN (202403),
  PARTITION p202403 VALUES LESS THAN (202404),
  -- ...
  PARTITION p999999 VALUES LESS THAN MAXVALUE
);
```

## 💾 缓存策略

### 1. 查询结果缓存（Redis）

```javascript
// 伪代码示例
async function getDemandById(id) {
  // 1. 尝试从缓存获取
  const cacheKey = `demand:${id}`;
  let demand = await redis.get(cacheKey);
  
  if (demand) {
    return JSON.parse(demand);
  }
  
  // 2. 缓存未命中，查询数据库
  demand = await db.query('SELECT * FROM demands WHERE id = ?', [id]);
  
  // 3. 写入缓存（设置过期时间）
  await redis.setex(cacheKey, 3600, JSON.stringify(demand));
  
  return demand;
}

// 更新时删除缓存
async function updateDemand(id, data) {
  await db.query('UPDATE demands SET ? WHERE id = ?', [data, id]);
  await redis.del(`demand:${id}`);
}
```

### 2. 缓存预热

```javascript
// 系统启动时预热热点数据
async function warmUpCache() {
  // 预热热门需求
  const hotDemands = await db.query(`
    SELECT * FROM demands 
    WHERE status IN (1, 2) 
    ORDER BY view_count DESC 
    LIMIT 100
  `);
  
  for (const demand of hotDemands) {
    await redis.setex(
      `demand:${demand.id}`, 
      3600, 
      JSON.stringify(demand)
    );
  }
  
  // 预热需求分类
  const categories = await db.query('SELECT * FROM demand_categories');
  await redis.setex('demand_categories', 3600, JSON.stringify(categories));
}
```

### 3. 缓存穿透防护

```javascript
// 使用布隆过滤器
const BloomFilter = require('bloomfilter').BloomFilter;
const bloom = new BloomFilter(32 * 256, 16);

// 初始化：将所有ID加入布隆过滤器
async function initBloomFilter() {
  const ids = await db.query('SELECT id FROM demands');
  ids.forEach(item => bloom.add(item.id));
}

// 查询前先检查
async function getDemandById(id) {
  // 1. 布隆过滤器检查
  if (!bloom.test(id)) {
    return null; // 一定不存在
  }
  
  // 2. 查询缓存
  let demand = await redis.get(`demand:${id}`);
  if (demand) {
    return JSON.parse(demand);
  }
  
  // 3. 查询数据库
  demand = await db.query('SELECT * FROM demands WHERE id = ?', [id]);
  
  if (demand) {
    await redis.setex(`demand:${id}`, 3600, JSON.stringify(demand));
  } else {
    // 缓存空值，防止缓存穿透
    await redis.setex(`demand:${id}`, 60, 'null');
  }
  
  return demand;
}
```

## 🗂️ 分库分表

### 分库分表策略

```javascript
// 垂直分库：按业务拆分
const databases = {
  user: 'employment_user',      // 用户相关
  order: 'employment_order',    // 订单相关
  payment: 'employment_payment', // 支付相关
};

// 水平分表：按范围拆分
function getOrderTable(orderId) {
  // 按ID取模分8张表
  const tableIndex = orderId % 8;
  return `orders_${tableIndex}`;
}

// 按时间分表
function getOrderTableByDate(date) {
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  return `orders_${year}${month}`;
}

// 查询示例
async function getOrder(orderId) {
  const tableName = getOrderTable(orderId);
  return await db.query(`SELECT * FROM ${tableName} WHERE id = ?`, [orderId]);
}

// 范围查询需要查询多张表
async function getOrdersByDateRange(startDate, endDate) {
  const tables = [];
  let current = new Date(startDate);
  
  while (current <= endDate) {
    tables.push(getOrderTableByDate(current));
    current.setMonth(current.getMonth() + 1);
  }
  
  const promises = tables.map(table => 
    db.query(`SELECT * FROM ${table} WHERE created_at BETWEEN ? AND ?`, [startDate, endDate])
  );
  
  const results = await Promise.all(promises);
  return results.flat();
}
```

## 📈 监控与诊断

### 1. 慢查询日志

```sql
-- 开启慢查询日志
SET GLOBAL slow_query_log = 'ON';
SET GLOBAL long_query_time = 1;  -- 超过1秒的查询记录

-- 查看慢查询日志
SHOW VARIABLES LIKE 'slow_query%';

-- 分析慢查询日志（命令行）
```

```bash
# 使用mysqldumpslow分析
mysqldumpslow -s t -t 10 /var/log/mysql/slow.log

# 使用pt-query-digest分析（更详细）
pt-query-digest /var/log/mysql/slow.log > slow_query_report.txt
```

### 2. EXPLAIN分析

```sql
-- 使用EXPLAIN分析查询
EXPLAIN SELECT * FROM demands WHERE status = 1 AND city = '上海市';

-- 查看执行计划
-- type: ALL(最差) > index > range > ref > eq_ref > const(最好)
-- key: 使用的索引
-- rows: 扫描的行数
-- Extra: 额外信息
```

### 3. 性能监控查询

```sql
-- 查看当前连接
SHOW PROCESSLIST;

-- 查看表状态
SHOW TABLE STATUS LIKE 'orders';

-- 查看索引使用情况
SHOW INDEX FROM demands;

-- 查看表锁情况
SHOW OPEN TABLES WHERE In_use > 0;

-- 查看InnoDB状态
SHOW ENGINE INNODB STATUS;
```

## ⚙️ 配置优化

### MySQL配置优化（my.cnf）

```ini
[mysqld]
# 基础配置
port = 3306
datadir = /var/lib/mysql
socket = /var/lib/mysql/mysql.sock

# 字符集
character-set-server = utf8mb4
collation-server = utf8mb4_unicode_ci

# 连接配置
max_connections = 500
max_connect_errors = 100

# InnoDB配置
innodb_buffer_pool_size = 8G          # 设置为服务器内存的50-80%
innodb_log_file_size = 256M
innodb_flush_log_at_trx_commit = 2    # 性能优先：2，安全优先：1
innodb_flush_method = O_DIRECT
innodb_file_per_table = 1

# 查询缓存（MySQL 8.0已移除）
# query_cache_size = 128M
# query_cache_type = 1

# 慢查询日志
slow_query_log = 1
slow_query_log_file = /var/log/mysql/slow.log
long_query_time = 1

# 二进制日志
log_bin = /var/log/mysql/mysql-bin
expire_logs_days = 7
binlog_format = ROW

# 临时表
tmp_table_size = 256M
max_heap_table_size = 256M

# 线程池
thread_cache_size = 50

# 排序和分组
sort_buffer_size = 2M
read_buffer_size = 2M
read_rnd_buffer_size = 8M
join_buffer_size = 2M
```

### 优化建议

```sql
-- 1. 定期优化表
OPTIMIZE TABLE demands;

-- 2. 分析表
ANALYZE TABLE demands;

-- 3. 定期清理binlog
PURGE BINARY LOGS BEFORE DATE_SUB(NOW(), INTERVAL 7 DAY);

-- 4. 定期备份
-- 使用mysqldump或Xtrabackup
```

## 📝 性能优化检查清单

### 日常检查
- [ ] 检查慢查询日志
- [ ] 监控数据库连接数
- [ ] 检查表碎片率
- [ ] 监控磁盘空间
- [ ] 检查备份是否正常

### 月度检查
- [ ] 分析索引使用情况
- [ ] 评估是否需要分表
- [ ] 检查配置是否需要调整
- [ ] 审查慢SQL并优化

### 季度检查
- [ ] 评估硬件资源
- [ ] 考虑是否需要读写分离
- [ ] 评估是否需要分库
- [ ] 数据归档计划

---

**文档版本**: v1.0  
**更新日期**: 2025年  
**维护**: 数据库优化团队
