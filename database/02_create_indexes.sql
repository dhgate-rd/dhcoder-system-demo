-- ====================================================================
-- 数据库索引优化SQL
-- 基于业务场景的性能优化索引
-- ====================================================================

SET NAMES utf8mb4;

-- ====================================================================
-- 1. 复合索引优化
-- ====================================================================

-- 企业表索引优化
ALTER TABLE `enterprises` 
  ADD INDEX `idx_status_city` (`status`, `city`),
  ADD INDEX `idx_created_status` (`created_at`, `status`);

-- 工人表索引优化
ALTER TABLE `workers` 
  ADD INDEX `idx_auth_city_rating` (`auth_status`, `city`, `rating`),
  ADD INDEX `idx_status_completed` (`status`, `completed_orders`);

-- 需求表索引优化
ALTER TABLE `demands` 
  ADD INDEX `idx_status_city_published` (`status`, `city`, `published_at`),
  ADD INDEX `idx_category_status_date` (`category_id`, `status`, `created_at`),
  ADD INDEX `idx_enterprise_published` (`enterprise_id`, `published_at`);

-- 订单表索引优化
ALTER TABLE `orders` 
  ADD INDEX `idx_status_settled` (`status`, `settled_at`),
  ADD INDEX `idx_worker_created` (`worker_id`, `created_at`),
  ADD INDEX `idx_enterprise_created` (`enterprise_id`, `created_at`);

-- 支付记录表索引优化
ALTER TABLE `payments` 
  ADD INDEX `idx_user_flow_type` (`user_id`, `user_type`, `flow_type`),
  ADD INDEX `idx_status_paid` (`status`, `paid_at`);

-- 消息表索引优化
ALTER TABLE `messages` 
  ADD INDEX `idx_user_read_created` (`user_id`, `is_read`, `created_at`),
  ADD INDEX `idx_type_priority` (`type`, `priority`);

-- ====================================================================
-- 2. 全文索引 (仅MySQL 8.0+支持中文分词需配置ngram)
-- ====================================================================

-- 需求表全文索引
-- ALTER TABLE `demands` ADD FULLTEXT INDEX `ft_title_description` (`title`, `description`) WITH PARSER ngram;

-- ====================================================================
-- 3. 空间索引 (用于地理位置查询)
-- ====================================================================

-- 需求表地理位置索引
-- ALTER TABLE `demands` ADD SPATIAL INDEX `idx_location` (`location`);

-- ====================================================================
-- 4. 索引统计信息更新
-- ====================================================================

-- 分析表以更新索引统计信息
ANALYZE TABLE `enterprises`;
ANALYZE TABLE `workers`;
ANALYZE TABLE `accounts`;
ANALYZE TABLE `demands`;
ANALYZE TABLE `responses`;
ANALYZE TABLE `orders`;
ANALYZE TABLE `payments`;
ANALYZE TABLE `invoices`;
ANALYZE TABLE `reviews`;
ANALYZE TABLE `disputes`;
ANALYZE TABLE `messages`;

-- ====================================================================
-- 索引创建完成
-- ====================================================================
