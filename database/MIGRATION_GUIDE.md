# 数据库迁移指南

## 📚 目录
- [迁移策略](#迁移策略)
- [版本控制](#版本控制)
- [生产环境部署](#生产环境部署)
- [数据迁移工具](#数据迁移工具)
- [回滚方案](#回滚方案)
- [常见问题](#常见问题)

## 🎯 迁移策略

### 迁移原则

1. **向后兼容**: 新版本应该兼容旧版本数据
2. **最小影响**: 迁移过程对业务影响最小
3. **可回滚**: 每次迁移都应该有回滚方案
4. **分阶段**: 大的变更分阶段进行
5. **可测试**: 在测试环境充分测试后再上线

### 迁移类型

#### 1. 添加列（向后兼容）
```sql
-- ✅ 推荐：添加可为空的列
ALTER TABLE `workers` 
ADD COLUMN `emergency_contact` VARCHAR(50) NULL COMMENT '紧急联系人' AFTER `phone`;

-- ✅ 推荐：添加有默认值的列
ALTER TABLE `demands` 
ADD COLUMN `is_urgent` TINYINT NOT NULL DEFAULT 0 COMMENT '是否紧急' AFTER `status`;
```

#### 2. 修改列（需要注意）
```sql
-- ⚠️ 注意：修改列长度（只能增大，不能减小）
ALTER TABLE `enterprises` 
MODIFY COLUMN `name` VARCHAR(500) NOT NULL COMMENT '企业全称';

-- ⚠️ 注意：修改列类型可能导致数据丢失
-- 建议：先添加新列，迁移数据，再删除旧列
ALTER TABLE `demands` 
ADD COLUMN `budget_new` DECIMAL(12,2) NOT NULL DEFAULT 0.00 AFTER `budget`;

UPDATE `demands` SET `budget_new` = `budget`;

ALTER TABLE `demands` DROP COLUMN `budget`;
ALTER TABLE `demands` CHANGE COLUMN `budget_new` `budget` DECIMAL(12,2) NOT NULL;
```

#### 3. 删除列（危险操作）
```sql
-- ⚠️ 警告：删除列前确保应用层不再使用
-- 步骤1: 应用层停止使用该字段
-- 步骤2: 观察一段时间（建议1周）
-- 步骤3: 备份数据
-- 步骤4: 删除列

-- 建议：先重命名，观察后再删除
ALTER TABLE `workers` 
CHANGE COLUMN `old_field` `old_field_deprecated` VARCHAR(100) NULL;

-- 确认无误后删除
ALTER TABLE `workers` 
DROP COLUMN `old_field_deprecated`;
```

#### 4. 添加索引
```sql
-- ✅ 推荐：添加索引
ALTER TABLE `orders` 
ADD INDEX `idx_created_status` (`created_at`, `status`);

-- ⚠️ 注意：大表添加索引可能耗时很长
-- 建议：在业务低峰期执行，使用ONLINE DDL
ALTER TABLE `orders` 
ADD INDEX `idx_enterprise_worker` (`enterprise_id`, `worker_id`) ALGORITHM=INPLACE, LOCK=NONE;
```

#### 5. 删除索引
```sql
-- ✅ 相对安全的操作
ALTER TABLE `demands` 
DROP INDEX `idx_old_index`;
```

## 📋 版本控制

### 版本命名规范

使用语义化版本号：`V{YYYYMMDD}_{序号}_{描述}.sql`

示例：
```
V20240101_01_add_worker_emergency_contact.sql
V20240101_02_modify_demand_budget_precision.sql
V20240115_01_add_order_rating_index.sql
```

### 迁移文件结构

```
database/migrations/
├── V20240101_01_add_worker_emergency_contact.sql
├── V20240101_01_rollback.sql
├── V20240101_02_modify_demand_budget_precision.sql
├── V20240101_02_rollback.sql
└── README.md
```

### 迁移文件模板

```sql
-- ====================================================================
-- 迁移版本: V20240101_01
-- 描述: 添加工人紧急联系人字段
-- 作者: 开发团队
-- 日期: 2024-01-01
-- 影响: workers表
-- 预计耗时: < 1秒
-- 依赖: 无
-- ====================================================================

-- 开始迁移
START TRANSACTION;

-- 检查环境
SELECT '检查数据库版本...' as info;
SELECT VERSION() as mysql_version;

-- 执行变更
SELECT '添加emergency_contact字段...' as info;
ALTER TABLE `workers` 
ADD COLUMN `emergency_contact` VARCHAR(50) NULL COMMENT '紧急联系人' AFTER `phone`,
ADD COLUMN `emergency_phone` VARCHAR(20) NULL COMMENT '紧急联系电话' AFTER `emergency_contact`;

-- 验证变更
SELECT '验证字段是否添加成功...' as info;
SELECT 
  COLUMN_NAME, 
  COLUMN_TYPE, 
  IS_NULLABLE, 
  COLUMN_COMMENT 
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_SCHEMA = 'employment_system' 
  AND TABLE_NAME = 'workers' 
  AND COLUMN_NAME IN ('emergency_contact', 'emergency_phone');

-- 记录版本
INSERT INTO `schema_migrations` (`version`, `description`, `executed_at`)
VALUES ('V20240101_01', '添加工人紧急联系人字段', NOW());

-- 提交事务
COMMIT;

SELECT '迁移完成!' as result;
```

### 回滚文件模板

```sql
-- ====================================================================
-- 回滚版本: V20240101_01
-- 描述: 回滚工人紧急联系人字段添加
-- ====================================================================

START TRANSACTION;

-- 删除字段
ALTER TABLE `workers` 
DROP COLUMN `emergency_contact`,
DROP COLUMN `emergency_phone`;

-- 删除版本记录
DELETE FROM `schema_migrations` WHERE `version` = 'V20240101_01';

COMMIT;

SELECT '回滚完成!' as result;
```

## 🚀 生产环境部署

### 部署前检查清单

- [ ] 在开发环境测试通过
- [ ] 在测试环境测试通过
- [ ] 在预发布环境测试通过
- [ ] 评估对现有业务的影响
- [ ] 准备回滚方案
- [ ] 数据库完整备份
- [ ] 通知相关人员
- [ ] 选择合适的部署时间窗口

### 部署步骤

#### 1. 备份数据库

```bash
# 完整备份
mysqldump -u root -p \
  --single-transaction \
  --routines \
  --triggers \
  employment_system > backup_$(date +%Y%m%d_%H%M%S).sql

# 验证备份文件
ls -lh backup_*.sql
```

#### 2. 执行迁移

```bash
# 方式1: 使用命令行
mysql -u root -p employment_system < V20240101_01_add_worker_emergency_contact.sql

# 方式2: 使用MySQL客户端
mysql> SOURCE /path/to/V20240101_01_add_worker_emergency_contact.sql;
```

#### 3. 验证迁移

```sql
-- 检查表结构
DESC workers;

-- 检查数据完整性
SELECT COUNT(*) FROM workers;

-- 检查迁移记录
SELECT * FROM schema_migrations ORDER BY executed_at DESC LIMIT 5;
```

#### 4. 应用层部署

```bash
# 部署新版本应用
git pull origin main
npm install
npm run build
pm2 restart all
```

#### 5. 监控观察

```bash
# 查看应用日志
pm2 logs

# 查看数据库慢查询
mysql> SHOW FULL PROCESSLIST;

# 查看错误日志
tail -f /var/log/mysql/error.log
```

### 大表迁移最佳实践

对于千万级以上的大表，建议使用以下方法：

#### 1. 使用pt-online-schema-change

```bash
# 安装percona-toolkit
sudo apt-get install percona-toolkit

# 执行在线变更
pt-online-schema-change \
  --alter "ADD COLUMN new_field VARCHAR(100) NULL" \
  --execute \
  D=employment_system,t=orders \
  --user=root \
  --password=yourpassword \
  --no-drop-old-table \
  --progress=percentage,1
```

#### 2. 使用gh-ost

```bash
# 下载gh-ost
wget https://github.com/github/gh-ost/releases/download/v1.1.5/gh-ost-binary-linux-amd64-v1.1.5.tar.gz

# 执行在线变更
gh-ost \
  --user="root" \
  --password="yourpassword" \
  --host=localhost \
  --database="employment_system" \
  --table="orders" \
  --alter="ADD COLUMN new_field VARCHAR(100) NULL" \
  --execute
```

## 🛠️ 数据迁移工具

### 创建迁移管理表

```sql
-- 创建迁移版本管理表
CREATE TABLE IF NOT EXISTS `schema_migrations` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `version` VARCHAR(50) NOT NULL COMMENT '版本号',
  `description` VARCHAR(500) DEFAULT NULL COMMENT '描述',
  `executed_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '执行时间',
  `execution_time` INT DEFAULT NULL COMMENT '执行耗时(秒)',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态: 1-成功, 2-失败',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_version` (`version`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='数据库迁移版本表';
```

### 迁移脚本示例

```javascript
// database/migrate.js
const mysql = require('mysql2/promise');
const fs = require('fs').promises;
const path = require('path');

class MigrationTool {
  constructor(config) {
    this.config = config;
    this.pool = null;
  }

  async connect() {
    this.pool = await mysql.createPool(this.config);
  }

  async getMigratedVersions() {
    const [rows] = await this.pool.query(
      'SELECT version FROM schema_migrations WHERE status = 1 ORDER BY version'
    );
    return rows.map(row => row.version);
  }

  async migrate() {
    const migratedVersions = await this.getMigratedVersions();
    const migrationDir = path.join(__dirname, 'migrations');
    const files = await fs.readdir(migrationDir);
    
    const pendingMigrations = files
      .filter(file => file.endsWith('.sql') && !file.includes('rollback'))
      .filter(file => {
        const version = file.split('_')[0];
        return !migratedVersions.includes(version);
      })
      .sort();

    for (const file of pendingMigrations) {
      console.log(`执行迁移: ${file}`);
      const startTime = Date.now();
      
      try {
        const sql = await fs.readFile(path.join(migrationDir, file), 'utf-8');
        await this.pool.query(sql);
        
        const version = file.split('_')[0];
        const description = file.replace('.sql', '').split('_').slice(2).join('_');
        const executionTime = Math.floor((Date.now() - startTime) / 1000);
        
        await this.pool.query(
          'INSERT INTO schema_migrations (version, description, execution_time, status) VALUES (?, ?, ?, 1)',
          [version, description, executionTime]
        );
        
        console.log(`✓ 迁移成功: ${file} (耗时: ${executionTime}秒)`);
      } catch (error) {
        console.error(`✗ 迁移失败: ${file}`);
        console.error(error);
        
        const version = file.split('_')[0];
        await this.pool.query(
          'INSERT INTO schema_migrations (version, description, status) VALUES (?, ?, 2)',
          [version, file]
        );
        
        break;
      }
    }
  }

  async rollback(version) {
    const rollbackFile = `${version}_rollback.sql`;
    const filePath = path.join(__dirname, 'migrations', rollbackFile);
    
    try {
      const sql = await fs.readFile(filePath, 'utf-8');
      await this.pool.query(sql);
      
      await this.pool.query('DELETE FROM schema_migrations WHERE version = ?', [version]);
      
      console.log(`✓ 回滚成功: ${version}`);
    } catch (error) {
      console.error(`✗ 回滚失败: ${version}`);
      console.error(error);
    }
  }

  async close() {
    if (this.pool) {
      await this.pool.end();
    }
  }
}

// 使用示例
async function main() {
  const tool = new MigrationTool({
    host: 'localhost',
    user: 'root',
    password: 'password',
    database: 'employment_system',
    waitForConnections: true,
    connectionLimit: 10,
  });

  await tool.connect();
  
  const command = process.argv[2];
  
  if (command === 'migrate') {
    await tool.migrate();
  } else if (command === 'rollback') {
    const version = process.argv[3];
    await tool.rollback(version);
  } else {
    console.log('Usage: node migrate.js [migrate|rollback] [version]');
  }
  
  await tool.close();
}

main().catch(console.error);
```

### 使用方法

```bash
# 执行所有待迁移的版本
node database/migrate.js migrate

# 回滚指定版本
node database/migrate.js rollback V20240101_01
```

## 🔙 回滚方案

### 回滚原则

1. **快速回滚**: 回滚操作应该比迁移快
2. **数据安全**: 回滚不应该导致数据丢失
3. **记录日志**: 记录回滚原因和过程

### 回滚场景

#### 场景1: 迁移刚执行，发现问题

```bash
# 立即执行回滚脚本
mysql -u root -p employment_system < V20240101_01_rollback.sql
```

#### 场景2: 迁移已执行，应用已部署

```bash
# 1. 回滚应用到旧版本
pm2 stop all
git checkout old-version
npm install
npm run build
pm2 start all

# 2. 评估是否需要回滚数据库
# 如果新字段未被使用，可以不回滚
# 如果数据已经写入新字段，需要数据迁移
```

#### 场景3: 数据迁移回滚

```sql
-- 示例：回滚字段类型修改
-- 假设从VARCHAR(100)改为VARCHAR(200)，需要回滚

-- 1. 检查是否有长度超过100的数据
SELECT COUNT(*) FROM workers 
WHERE CHAR_LENGTH(name) > 100;

-- 2. 如果没有，直接修改回来
ALTER TABLE workers 
MODIFY COLUMN name VARCHAR(100) NOT NULL;

-- 3. 如果有，需要处理数据
UPDATE workers 
SET name = LEFT(name, 100) 
WHERE CHAR_LENGTH(name) > 100;

ALTER TABLE workers 
MODIFY COLUMN name VARCHAR(100) NOT NULL;
```

### 回滚决策树

```
迁移失败/发现问题
    ↓
是否在事务中? 
    ├─ 是 → ROLLBACK → 结束
    └─ 否 → ↓
         是否有数据写入?
             ├─ 否 → 执行回滚脚本 → 结束
             └─ 是 → ↓
                  数据是否可以丢弃?
                      ├─ 是 → 执行回滚脚本 → 结束
                      └─ 否 → 数据迁移 → 执行回滚脚本 → 结束
```

## ❓ 常见问题

### Q1: 如何在不停机的情况下修改大表结构?

A: 使用在线DDL工具：
- MySQL 5.6+的ALGORITHM=INPLACE
- pt-online-schema-change
- gh-ost

### Q2: 如何处理迁移失败?

A: 
1. 立即停止继续迁移
2. 分析失败原因
3. 评估影响范围
4. 决定是否回滚
5. 修复问题后重新迁移

### Q3: 如何测试迁移脚本?

A:
```bash
# 1. 在开发环境测试
mysql -u root -p dev_employment_system < migration.sql

# 2. 导出生产数据到测试环境
mysqldump -u root -p prod_db | mysql -u root -p test_db

# 3. 在测试环境执行迁移
mysql -u root -p test_db < migration.sql

# 4. 验证数据完整性
# 5. 测试应用功能
```

### Q4: 如何处理数据库字符集问题?

A:
```sql
-- 检查字符集
SHOW VARIABLES LIKE 'character_set%';

-- 转换表字符集
ALTER TABLE workers CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 转换数据库字符集
ALTER DATABASE employment_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### Q5: 如何优化大批量数据更新?

A:
```sql
-- 不推荐：一次性更新所有数据
UPDATE orders SET status = 4 WHERE status = 3;

-- 推荐：分批更新
DELIMITER $$
CREATE PROCEDURE batch_update_orders()
BEGIN
  DECLARE done INT DEFAULT FALSE;
  DECLARE batch_size INT DEFAULT 1000;
  DECLARE affected_rows INT;
  
  REPEAT
    UPDATE orders SET status = 4 WHERE status = 3 LIMIT batch_size;
    SET affected_rows = ROW_COUNT();
    SELECT CONCAT('Updated ', affected_rows, ' rows') AS info;
    
    -- 暂停一下，避免锁表太久
    DO SLEEP(0.1);
  UNTIL affected_rows < batch_size END REPEAT;
END$$
DELIMITER ;

CALL batch_update_orders();
DROP PROCEDURE batch_update_orders;
```

## 📞 支持与反馈

如遇到迁移相关问题，请联系：
- DBA团队: dba@example.com
- 开发团队: dev@example.com

---

**文档版本**: v1.0  
**更新日期**: 2025年  
**维护**: 数据库团队
