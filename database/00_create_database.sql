-- ====================================================================
-- 创建数据库
-- Database: employment_system
-- Version: 1.0
-- ====================================================================

-- 删除已存在的数据库（谨慎使用）
-- DROP DATABASE IF EXISTS `employment_system`;

-- 创建数据库
CREATE DATABASE IF NOT EXISTS `employment_system` 
  DEFAULT CHARACTER SET utf8mb4 
  COLLATE utf8mb4_0900_ai_ci
  COMMENT '用工薪酬系统数据库';

-- 使用数据库
USE `employment_system`;

-- 查看数据库信息
SELECT 
  SCHEMA_NAME as '数据库名',
  DEFAULT_CHARACTER_SET_NAME as '字符集',
  DEFAULT_COLLATION_NAME as '排序规则'
FROM information_schema.SCHEMATA 
WHERE SCHEMA_NAME = 'employment_system';

-- 显示成功信息
SELECT '数据库创建成功！' as result;
SELECT '请继续执行 01_create_tables.sql 创建表结构' as next_step;
