-- ====================================================================
-- 用工薪酬系统数据库表结构
-- Database: employment_system
-- Version: 1.0
-- Date: 2024
-- Charset: utf8mb4
-- Engine: InnoDB
-- ====================================================================

-- 设置字符集
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ====================================================================
-- 1. 用户与账户相关表
-- ====================================================================

-- 1.1 企业信息表
DROP TABLE IF EXISTS `enterprises`;
CREATE TABLE `enterprises` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `name` VARCHAR(255) NOT NULL COMMENT '企业全称',
  `tax_number` VARCHAR(50) NOT NULL COMMENT '统一社会信用代码，作为登录账号',
  `password` VARCHAR(255) NOT NULL COMMENT 'BCrypt加密后的密码',
  `address` VARCHAR(500) DEFAULT NULL COMMENT '企业注册地址',
  `province` VARCHAR(50) DEFAULT NULL COMMENT '省份',
  `city` VARCHAR(50) DEFAULT NULL COMMENT '城市',
  `district` VARCHAR(50) DEFAULT NULL COMMENT '区县',
  `contact_person` VARCHAR(50) DEFAULT NULL COMMENT '联系人姓名',
  `contact_phone` VARCHAR(20) NOT NULL COMMENT '联系人手机号',
  `contact_email` VARCHAR(100) DEFAULT NULL COMMENT '联系邮箱',
  `business_license` VARCHAR(255) DEFAULT NULL COMMENT '营业执照照片URL',
  `industry` VARCHAR(100) DEFAULT NULL COMMENT '所属行业',
  `scale` VARCHAR(50) DEFAULT NULL COMMENT '企业规模',
  `status` TINYINT NOT NULL DEFAULT 0 COMMENT '状态: 0-待审核, 1-正常, 2-已冻结, 3-审核不通过',
  `reject_reason` VARCHAR(500) DEFAULT NULL COMMENT '审核拒绝原因',
  `verified_at` TIMESTAMP NULL DEFAULT NULL COMMENT '审核通过时间',
  `last_login_at` TIMESTAMP NULL DEFAULT NULL COMMENT '最后登录时间',
  `login_ip` VARCHAR(50) DEFAULT NULL COMMENT '最后登录IP',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted_at` TIMESTAMP NULL DEFAULT NULL COMMENT '软删除标记',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_tax_number` (`tax_number`),
  KEY `idx_contact_phone` (`contact_phone`),
  KEY `idx_status` (`status`),
  KEY `idx_city` (`city`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='企业信息表';

-- 1.2 工人信息表
DROP TABLE IF EXISTS `workers`;
CREATE TABLE `workers` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `name` VARCHAR(50) NOT NULL COMMENT '真实姓名',
  `phone` VARCHAR(20) NOT NULL COMMENT '手机号，作为登录账号',
  `password` VARCHAR(255) NOT NULL COMMENT 'BCrypt加密后的密码',
  `id_card_no` VARCHAR(255) DEFAULT NULL COMMENT 'AES加密的身份证号',
  `id_card_front` VARCHAR(255) DEFAULT NULL COMMENT '身份证正面照URL',
  `id_card_back` VARCHAR(255) DEFAULT NULL COMMENT '身份证反面照URL',
  `avatar` VARCHAR(255) DEFAULT NULL COMMENT '头像URL',
  `gender` TINYINT DEFAULT NULL COMMENT '性别: 1-男, 2-女',
  `birthday` DATE DEFAULT NULL COMMENT '出生日期',
  `province` VARCHAR(50) DEFAULT NULL COMMENT '所在省份',
  `city` VARCHAR(50) DEFAULT NULL COMMENT '所在城市',
  `district` VARCHAR(50) DEFAULT NULL COMMENT '所在区县',
  `address` VARCHAR(500) DEFAULT NULL COMMENT '详细地址',
  `bank_name` VARCHAR(100) DEFAULT NULL COMMENT '开户银行',
  `bank_account` VARCHAR(255) DEFAULT NULL COMMENT 'AES加密的银行卡号',
  `alipay_account` VARCHAR(255) DEFAULT NULL COMMENT '支付宝账号',
  `auth_status` TINYINT NOT NULL DEFAULT 0 COMMENT '实名认证状态: 0-未认证, 1-认证中, 2-已认证, 3-认证失败',
  `auth_reject_reason` VARCHAR(500) DEFAULT NULL COMMENT '认证拒绝原因',
  `rating` DECIMAL(3,2) NOT NULL DEFAULT 5.00 COMMENT '综合评分(0-5分)',
  `completed_orders` INT NOT NULL DEFAULT 0 COMMENT '累计完成订单数',
  `total_income` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT '累计收入',
  `skills` JSON DEFAULT NULL COMMENT '技能标签 ["搬运","装卸"]',
  `intro` VARCHAR(500) DEFAULT NULL COMMENT '个人简介',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '账户状态: 1-正常, 2-已冻结',
  `last_login_at` TIMESTAMP NULL DEFAULT NULL COMMENT '最后登录时间',
  `login_ip` VARCHAR(50) DEFAULT NULL COMMENT '最后登录IP',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted_at` TIMESTAMP NULL DEFAULT NULL COMMENT '软删除标记',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_phone` (`phone`),
  KEY `idx_auth_status` (`auth_status`),
  KEY `idx_status` (`status`),
  KEY `idx_city` (`city`),
  KEY `idx_rating` (`rating`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='工人信息表';

-- 1.3 管理员表
DROP TABLE IF EXISTS `admins`;
CREATE TABLE `admins` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `username` VARCHAR(50) NOT NULL COMMENT '管理员账号',
  `password` VARCHAR(255) NOT NULL COMMENT 'BCrypt加密后的密码',
  `real_name` VARCHAR(50) NOT NULL COMMENT '真实姓名',
  `phone` VARCHAR(20) DEFAULT NULL COMMENT '手机号',
  `email` VARCHAR(100) DEFAULT NULL COMMENT '邮箱',
  `avatar` VARCHAR(255) DEFAULT NULL COMMENT '头像URL',
  `role` VARCHAR(50) NOT NULL DEFAULT 'admin' COMMENT '角色: super_admin-超级管理员, admin-管理员, finance-财务, customer_service-客服',
  `permissions` JSON DEFAULT NULL COMMENT '权限列表',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态: 1-正常, 2-已冻结',
  `last_login_at` TIMESTAMP NULL DEFAULT NULL COMMENT '最后登录时间',
  `login_ip` VARCHAR(50) DEFAULT NULL COMMENT '最后登录IP',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_username` (`username`),
  KEY `idx_role` (`role`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='管理员表';

-- 1.4 资金账户表
DROP TABLE IF EXISTS `accounts`;
CREATE TABLE `accounts` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `user_id` BIGINT NOT NULL COMMENT '用户ID (关联企业ID或工人ID)',
  `user_type` TINYINT NOT NULL COMMENT '用户类型: 1-企业, 2-工人, 3-平台',
  `balance` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT '可用余额',
  `frozen_balance` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT '冻结余额',
  `total_recharge` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT '累计充值',
  `total_withdraw` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT '累计提现',
  `total_income` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT '累计收入',
  `total_expense` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT '累计支出',
  `credit_limit` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT '授信额度 (仅企业)',
  `used_credit` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT '已用授信',
  `version` INT NOT NULL DEFAULT 0 COMMENT '乐观锁版本号',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user` (`user_id`, `user_type`),
  KEY `idx_user_type` (`user_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='资金账户表';

-- 1.5 账户流水表
DROP TABLE IF EXISTS `account_flows`;
CREATE TABLE `account_flows` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `account_id` BIGINT NOT NULL COMMENT '账户ID',
  `flow_no` VARCHAR(64) NOT NULL COMMENT '流水号',
  `flow_type` TINYINT NOT NULL COMMENT '流水类型: 1-充值, 2-支付, 3-退款, 4-结算收入, 5-提现, 6-冻结, 7-解冻',
  `amount` DECIMAL(12,2) NOT NULL COMMENT '金额(正数为收入,负数为支出)',
  `balance_before` DECIMAL(12,2) NOT NULL COMMENT '操作前余额',
  `balance_after` DECIMAL(12,2) NOT NULL COMMENT '操作后余额',
  `order_id` BIGINT DEFAULT NULL COMMENT '关联订单ID',
  `payment_id` BIGINT DEFAULT NULL COMMENT '关联支付记录ID',
  `description` VARCHAR(500) DEFAULT NULL COMMENT '说明',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_flow_no` (`flow_no`),
  KEY `idx_account_id` (`account_id`),
  KEY `idx_order_id` (`order_id`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='账户流水表';

-- ====================================================================
-- 2. 业务核心表
-- ====================================================================

-- 2.1 需求分类表
DROP TABLE IF EXISTS `demand_categories`;
CREATE TABLE `demand_categories` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `name` VARCHAR(50) NOT NULL COMMENT '分类名称',
  `icon` VARCHAR(255) DEFAULT NULL COMMENT '图标URL',
  `sort` INT NOT NULL DEFAULT 0 COMMENT '排序',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态: 1-启用, 2-禁用',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_sort` (`sort`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='需求分类表';

-- 2.2 用工需求表
DROP TABLE IF EXISTS `demands`;
CREATE TABLE `demands` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `demand_no` VARCHAR(32) NOT NULL COMMENT '需求编号',
  `enterprise_id` BIGINT NOT NULL COMMENT '发布企业ID',
  `title` VARCHAR(255) NOT NULL COMMENT '需求标题',
  `description` TEXT COMMENT '需求详述(富文本)',
  `category_id` BIGINT DEFAULT NULL COMMENT '分类ID',
  `category` VARCHAR(50) DEFAULT NULL COMMENT '项目类型(冗余字段)',
  `address` VARCHAR(500) NOT NULL COMMENT '用工地址',
  `province` VARCHAR(50) DEFAULT NULL COMMENT '省份',
  `city` VARCHAR(50) DEFAULT NULL COMMENT '城市',
  `district` VARCHAR(50) DEFAULT NULL COMMENT '区县',
  `lat` DECIMAL(10,7) DEFAULT NULL COMMENT '纬度',
  `lon` DECIMAL(10,7) DEFAULT NULL COMMENT '经度',
  `worker_count` INT NOT NULL DEFAULT 1 COMMENT '需求人数',
  `confirmed_count` INT NOT NULL DEFAULT 0 COMMENT '已确认人数',
  `budget` DECIMAL(10,2) NOT NULL COMMENT '预算单价 (元/人/天)',
  `work_days` DECIMAL(5,1) NOT NULL COMMENT '预计工作天数',
  `required_date` DATETIME NOT NULL COMMENT '需求到位时间',
  `requirements` TEXT DEFAULT NULL COMMENT '工作要求',
  `benefits` VARCHAR(500) DEFAULT NULL COMMENT '福利待遇',
  `images` JSON DEFAULT NULL COMMENT '图片列表 ["url1","url2"]',
  `attachments` JSON DEFAULT NULL COMMENT '附件列表',
  `status` TINYINT NOT NULL DEFAULT 0 COMMENT '状态: 0-草稿, 1-待响应, 2-有响应, 3-已确认, 4-进行中, 5-已完成, 6-已支付, 7-已取消',
  `cancel_reason` VARCHAR(500) DEFAULT NULL COMMENT '取消原因',
  `view_count` INT NOT NULL DEFAULT 0 COMMENT '浏览次数',
  `response_count` INT NOT NULL DEFAULT 0 COMMENT '响应次数',
  `published_at` TIMESTAMP NULL DEFAULT NULL COMMENT '发布时间',
  `expired_at` TIMESTAMP NULL DEFAULT NULL COMMENT '过期时间',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted_at` TIMESTAMP NULL DEFAULT NULL COMMENT '软删除标记',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_demand_no` (`demand_no`),
  KEY `idx_enterprise_status` (`enterprise_id`, `status`),
  KEY `idx_category_date` (`category_id`, `created_at`),
  KEY `idx_city_status` (`city`, `status`),
  KEY `idx_published_at` (`published_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用工需求表';

-- 2.3 需求响应表
DROP TABLE IF EXISTS `responses`;
CREATE TABLE `responses` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `demand_id` BIGINT NOT NULL COMMENT '需求ID',
  `worker_id` BIGINT NOT NULL COMMENT '工人ID',
  `quoted_price` DECIMAL(10,2) NOT NULL COMMENT '报价 (元/人/天)',
  `estimated_completion` DATETIME NOT NULL COMMENT '预计完成时间',
  `advantages` VARCHAR(1000) DEFAULT NULL COMMENT '个人优势说明',
  `remark` VARCHAR(500) DEFAULT NULL COMMENT '备注',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态: 1-待确认, 2-已确认, 3-已拒绝, 4-已撤回',
  `reject_reason` VARCHAR(500) DEFAULT NULL COMMENT '拒绝原因',
  `confirmed_at` TIMESTAMP NULL DEFAULT NULL COMMENT '确认时间',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '响应时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_demand_worker` (`demand_id`, `worker_id`),
  KEY `idx_worker_status` (`worker_id`, `status`),
  KEY `idx_demand_status` (`demand_id`, `status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='需求响应表';

-- 2.4 用工订单表
DROP TABLE IF EXISTS `orders`;
CREATE TABLE `orders` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `order_no` VARCHAR(32) NOT NULL COMMENT '订单编号',
  `demand_id` BIGINT NOT NULL COMMENT '需求ID',
  `worker_id` BIGINT NOT NULL COMMENT '工人ID',
  `enterprise_id` BIGINT NOT NULL COMMENT '企业ID',
  `order_amount` DECIMAL(12,2) NOT NULL COMMENT '订单总金额 (工人费用)',
  `service_fee` DECIMAL(10,2) NOT NULL COMMENT '平台服务费',
  `service_fee_rate` DECIMAL(5,2) NOT NULL DEFAULT 5.00 COMMENT '服务费率(%)',
  `total_amount` DECIMAL(12,2) NOT NULL COMMENT '支付总额 (订单金额+服务费)',
  `actual_work_days` DECIMAL(5,1) DEFAULT NULL COMMENT '实际工作天数',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态: 1-进行中, 2-待验收, 3-已完成, 4-已结算, 5-申诉中, 6-已取消, 7-已退款',
  `work_start_time` DATETIME DEFAULT NULL COMMENT '实际开始工作时间',
  `work_end_time` DATETIME DEFAULT NULL COMMENT '实际完成工作时间',
  `completion_remark` TEXT DEFAULT NULL COMMENT '工作完成情况说明',
  `completion_images` JSON DEFAULT NULL COMMENT '完成情况照片 ["url1","url2"]',
  `completion_attachments` JSON DEFAULT NULL COMMENT '完成情况附件',
  `submitted_at` TIMESTAMP NULL DEFAULT NULL COMMENT '提交完成时间',
  `verified_at` TIMESTAMP NULL DEFAULT NULL COMMENT '验收时间',
  `settled_at` TIMESTAMP NULL DEFAULT NULL COMMENT '结算时间',
  `cancel_reason` VARCHAR(500) DEFAULT NULL COMMENT '取消原因',
  `remark` VARCHAR(500) DEFAULT NULL COMMENT '备注',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_order_no` (`order_no`),
  KEY `idx_enterprise_status` (`enterprise_id`, `status`),
  KEY `idx_worker_status` (`worker_id`, `status`),
  KEY `idx_demand_id` (`demand_id`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用工订单表';

-- ====================================================================
-- 3. 支付与财务表
-- ====================================================================

-- 3.1 支付记录表
DROP TABLE IF EXISTS `payments`;
CREATE TABLE `payments` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `payment_no` VARCHAR(64) NOT NULL COMMENT '支付流水号',
  `third_party_no` VARCHAR(128) DEFAULT NULL COMMENT '第三方支付单号',
  `order_id` BIGINT DEFAULT NULL COMMENT '关联订单ID',
  `user_id` BIGINT NOT NULL COMMENT '支付方/收款方ID',
  `user_type` TINYINT NOT NULL COMMENT '用户类型: 1-企业, 2-工人, 3-平台',
  `flow_type` TINYINT NOT NULL COMMENT '流水类型: 1-充值, 2-支付, 3-退款, 4-结算, 5-提现',
  `amount` DECIMAL(12,2) NOT NULL COMMENT '金额',
  `tax` DECIMAL(10,2) DEFAULT 0.00 COMMENT '代扣税额',
  `actual_amount` DECIMAL(12,2) NOT NULL COMMENT '实际到账金额',
  `payment_method` TINYINT DEFAULT NULL COMMENT '支付方式: 1-支付宝, 2-微信, 3-银行转账, 4-余额, 5-授信',
  `payment_channel` VARCHAR(50) DEFAULT NULL COMMENT '支付渠道: alipay, wechat, bank',
  `payer_account` VARCHAR(255) DEFAULT NULL COMMENT '付款账号',
  `payee_account` VARCHAR(255) DEFAULT NULL COMMENT '收款账号',
  `status` TINYINT NOT NULL DEFAULT 0 COMMENT '状态: 0-处理中, 1-成功, 2-失败, 3-已退款',
  `fail_reason` VARCHAR(500) DEFAULT NULL COMMENT '失败原因',
  `notify_status` TINYINT NOT NULL DEFAULT 0 COMMENT '通知状态: 0-未通知, 1-已通知',
  `callback_data` JSON DEFAULT NULL COMMENT '回调数据',
  `remark` VARCHAR(500) DEFAULT NULL COMMENT '备注',
  `paid_at` DATETIME DEFAULT NULL COMMENT '支付成功时间',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_payment_no` (`payment_no`),
  KEY `idx_order_id` (`order_id`),
  KEY `idx_user` (`user_id`, `user_type`),
  KEY `idx_third_party_no` (`third_party_no`),
  KEY `idx_status` (`status`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='支付记录表';

-- 3.2 税务记录表
DROP TABLE IF EXISTS `tax_records`;
CREATE TABLE `tax_records` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `order_id` BIGINT NOT NULL COMMENT '订单ID',
  `worker_id` BIGINT NOT NULL COMMENT '工人ID',
  `payment_id` BIGINT DEFAULT NULL COMMENT '支付记录ID',
  `income` DECIMAL(12,2) NOT NULL COMMENT '应发收入',
  `tax_base` DECIMAL(12,2) NOT NULL COMMENT '计税基数',
  `deduction` DECIMAL(10,2) NOT NULL DEFAULT 5000.00 COMMENT '基本减除费用',
  `special_deduction` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '专项扣除',
  `taxable_income` DECIMAL(12,2) NOT NULL COMMENT '应纳税所得额',
  `tax_rate` DECIMAL(5,2) NOT NULL COMMENT '税率(%)',
  `quick_deduction` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '速算扣除数',
  `tax_amount` DECIMAL(10,2) NOT NULL COMMENT '应纳税额',
  `actual_income` DECIMAL(12,2) NOT NULL COMMENT '实发收入',
  `year` INT NOT NULL COMMENT '年份',
  `month` TINYINT NOT NULL COMMENT '月份',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态: 1-已计算, 2-已申报, 3-已缴纳',
  `declared_at` TIMESTAMP NULL DEFAULT NULL COMMENT '申报时间',
  `paid_at` TIMESTAMP NULL DEFAULT NULL COMMENT '缴纳时间',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_order_id` (`order_id`),
  KEY `idx_worker_id` (`worker_id`),
  KEY `idx_year_month` (`year`, `month`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='税务记录表';

-- 3.3 发票信息表
DROP TABLE IF EXISTS `invoices`;
CREATE TABLE `invoices` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `invoice_no` VARCHAR(100) DEFAULT NULL COMMENT '发票号码',
  `invoice_code` VARCHAR(50) DEFAULT NULL COMMENT '发票代码',
  `enterprise_id` BIGINT NOT NULL COMMENT '申请企业ID',
  `order_ids` JSON DEFAULT NULL COMMENT '关联订单ID列表',
  `amount` DECIMAL(12,2) NOT NULL COMMENT '发票金额',
  `tax_rate` DECIMAL(5,2) NOT NULL COMMENT '税率(%)',
  `tax_amount` DECIMAL(10,2) NOT NULL COMMENT '税额',
  `total_amount` DECIMAL(12,2) NOT NULL COMMENT '价税合计',
  `type` TINYINT NOT NULL COMMENT '发票类型: 1-增值税普通发票, 2-增值税专用发票',
  `content` VARCHAR(255) DEFAULT '人力资源服务' COMMENT '发票内容',
  `invoice_title` VARCHAR(255) NOT NULL COMMENT '发票抬头',
  `tax_number` VARCHAR(50) NOT NULL COMMENT '纳税人识别号',
  `company_address` VARCHAR(500) DEFAULT NULL COMMENT '企业地址',
  `company_phone` VARCHAR(50) DEFAULT NULL COMMENT '企业电话',
  `bank_name` VARCHAR(100) DEFAULT NULL COMMENT '开户银行',
  `bank_account` VARCHAR(50) DEFAULT NULL COMMENT '银行账号',
  `receiver_name` VARCHAR(50) DEFAULT NULL COMMENT '收票人姓名',
  `receiver_phone` VARCHAR(20) DEFAULT NULL COMMENT '收票人手机',
  `receiver_email` VARCHAR(100) DEFAULT NULL COMMENT '收票人邮箱',
  `pdf_url` VARCHAR(500) DEFAULT NULL COMMENT '电子发票PDF URL',
  `status` TINYINT NOT NULL DEFAULT 0 COMMENT '状态: 0-待审核, 1-待开票, 2-已开票, 3-已作废, 4-已红冲, 5-审核不通过',
  `reject_reason` VARCHAR(500) DEFAULT NULL COMMENT '拒绝原因',
  `remark` VARCHAR(500) DEFAULT NULL COMMENT '备注',
  `applied_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '申请时间',
  `reviewed_at` TIMESTAMP NULL DEFAULT NULL COMMENT '审核时间',
  `issued_at` DATETIME DEFAULT NULL COMMENT '开票时间',
  `voided_at` TIMESTAMP NULL DEFAULT NULL COMMENT '作废时间',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_invoice_no` (`invoice_no`),
  KEY `idx_enterprise_status` (`enterprise_id`, `status`),
  KEY `idx_applied_at` (`applied_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='发票信息表';

-- ====================================================================
-- 4. 评价与申诉表
-- ====================================================================

-- 4.1 评价表
DROP TABLE IF EXISTS `reviews`;
CREATE TABLE `reviews` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `order_id` BIGINT NOT NULL COMMENT '订单ID',
  `reviewer_id` BIGINT NOT NULL COMMENT '评价人ID',
  `reviewer_type` TINYINT NOT NULL COMMENT '评价人类型: 1-企业, 2-工人',
  `reviewee_id` BIGINT NOT NULL COMMENT '被评价人ID',
  `reviewee_type` TINYINT NOT NULL COMMENT '被评价人类型: 1-企业, 2-工人',
  `rating` TINYINT NOT NULL COMMENT '评分(1-5星)',
  `tags` JSON DEFAULT NULL COMMENT '评价标签 ["专业","准时"]',
  `content` VARCHAR(1000) DEFAULT NULL COMMENT '评价内容',
  `images` JSON DEFAULT NULL COMMENT '图片列表',
  `reply` VARCHAR(500) DEFAULT NULL COMMENT '回复内容',
  `replied_at` TIMESTAMP NULL DEFAULT NULL COMMENT '回复时间',
  `is_anonymous` TINYINT NOT NULL DEFAULT 0 COMMENT '是否匿名: 0-否, 1-是',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态: 1-正常, 2-已隐藏',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_order_reviewer` (`order_id`, `reviewer_id`, `reviewer_type`),
  KEY `idx_reviewee` (`reviewee_id`, `reviewee_type`),
  KEY `idx_rating` (`rating`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='评价表';

-- 4.2 申诉表
DROP TABLE IF EXISTS `disputes`;
CREATE TABLE `disputes` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `dispute_no` VARCHAR(32) NOT NULL COMMENT '申诉编号',
  `order_id` BIGINT NOT NULL COMMENT '订单ID',
  `applicant_id` BIGINT NOT NULL COMMENT '申请人ID',
  `applicant_type` TINYINT NOT NULL COMMENT '申请人类型: 1-企业, 2-工人',
  `respondent_id` BIGINT NOT NULL COMMENT '被申诉人ID',
  `respondent_type` TINYINT NOT NULL COMMENT '被申诉人类型: 1-企业, 2-工人',
  `type` TINYINT NOT NULL COMMENT '申诉类型: 1-质量问题, 2-费用问题, 3-态度问题, 4-其他',
  `reason` VARCHAR(1000) NOT NULL COMMENT '申诉理由',
  `evidence` JSON DEFAULT NULL COMMENT '证据材料(图片/文件URL)',
  `amount` DECIMAL(10,2) DEFAULT NULL COMMENT '涉及金额',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态: 1-待处理, 2-处理中, 3-已完成, 4-已关闭',
  `result` TINYINT DEFAULT NULL COMMENT '处理结果: 1-申请人胜诉, 2-被申诉人胜诉, 3-双方协商',
  `handler_id` BIGINT DEFAULT NULL COMMENT '处理人ID',
  `handle_remark` TEXT DEFAULT NULL COMMENT '处理说明',
  `handled_at` TIMESTAMP NULL DEFAULT NULL COMMENT '处理完成时间',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_dispute_no` (`dispute_no`),
  KEY `idx_order_id` (`order_id`),
  KEY `idx_applicant` (`applicant_id`, `applicant_type`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='申诉表';

-- ====================================================================
-- 5. 消息与通知表
-- ====================================================================

-- 5.1 消息表
DROP TABLE IF EXISTS `messages`;
CREATE TABLE `messages` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `user_id` BIGINT NOT NULL COMMENT '接收用户ID',
  `user_type` TINYINT NOT NULL COMMENT '用户类型: 1-企业, 2-工人, 3-管理员',
  `type` TINYINT NOT NULL COMMENT '消息类型: 1-系统消息, 2-业务消息, 3-营销消息',
  `category` VARCHAR(50) DEFAULT NULL COMMENT '消息分类: demand, order, payment, review',
  `title` VARCHAR(255) NOT NULL COMMENT '消息标题',
  `content` TEXT NOT NULL COMMENT '消息内容',
  `link` VARCHAR(500) DEFAULT NULL COMMENT '跳转链接',
  `link_params` JSON DEFAULT NULL COMMENT '链接参数',
  `is_read` TINYINT NOT NULL DEFAULT 0 COMMENT '是否已读: 0-未读, 1-已读',
  `read_at` TIMESTAMP NULL DEFAULT NULL COMMENT '阅读时间',
  `priority` TINYINT NOT NULL DEFAULT 2 COMMENT '优先级: 0-紧急, 1-重要, 2-一般',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_user` (`user_id`, `user_type`),
  KEY `idx_is_read` (`is_read`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='消息表';

-- 5.2 短信记录表
DROP TABLE IF EXISTS `sms_logs`;
CREATE TABLE `sms_logs` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `phone` VARCHAR(20) NOT NULL COMMENT '手机号',
  `template_code` VARCHAR(50) NOT NULL COMMENT '短信模板代码',
  `template_params` JSON DEFAULT NULL COMMENT '模板参数',
  `content` VARCHAR(500) NOT NULL COMMENT '短信内容',
  `type` TINYINT NOT NULL COMMENT '类型: 1-验证码, 2-通知, 3-营销',
  `status` TINYINT NOT NULL DEFAULT 0 COMMENT '状态: 0-发送中, 1-成功, 2-失败',
  `result_code` VARCHAR(50) DEFAULT NULL COMMENT '结果代码',
  `result_message` VARCHAR(255) DEFAULT NULL COMMENT '结果信息',
  `provider` VARCHAR(50) DEFAULT 'aliyun' COMMENT '服务商',
  `cost` DECIMAL(6,4) DEFAULT 0.0000 COMMENT '费用(元)',
  `sent_at` TIMESTAMP NULL DEFAULT NULL COMMENT '发送时间',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_phone` (`phone`),
  KEY `idx_type_status` (`type`, `status`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='短信记录表';

-- ====================================================================
-- 6. 系统管理表
-- ====================================================================

-- 6.1 系统配置表
DROP TABLE IF EXISTS `system_configs`;
CREATE TABLE `system_configs` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `key` VARCHAR(100) NOT NULL COMMENT '配置键',
  `value` TEXT NOT NULL COMMENT '配置值',
  `type` VARCHAR(20) NOT NULL DEFAULT 'string' COMMENT '值类型: string, number, boolean, json',
  `category` VARCHAR(50) DEFAULT NULL COMMENT '配置分类',
  `description` VARCHAR(500) DEFAULT NULL COMMENT '配置说明',
  `is_public` TINYINT NOT NULL DEFAULT 0 COMMENT '是否公开: 0-否, 1-是',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_key` (`key`),
  KEY `idx_category` (`category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='系统配置表';

-- 6.2 操作日志表
DROP TABLE IF EXISTS `operation_logs`;
CREATE TABLE `operation_logs` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `user_id` BIGINT NOT NULL COMMENT '操作人ID',
  `user_type` TINYINT NOT NULL COMMENT '操作人类型: 1-企业, 2-工人, 3-管理员',
  `module` VARCHAR(50) NOT NULL COMMENT '操作模块',
  `action` VARCHAR(50) NOT NULL COMMENT '操作动作',
  `description` VARCHAR(500) DEFAULT NULL COMMENT '操作描述',
  `request_url` VARCHAR(500) DEFAULT NULL COMMENT '请求URL',
  `request_method` VARCHAR(10) DEFAULT NULL COMMENT '请求方法',
  `request_params` JSON DEFAULT NULL COMMENT '请求参数',
  `response_data` JSON DEFAULT NULL COMMENT '响应数据',
  `ip` VARCHAR(50) DEFAULT NULL COMMENT 'IP地址',
  `user_agent` VARCHAR(500) DEFAULT NULL COMMENT 'User Agent',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态: 1-成功, 2-失败',
  `error_message` VARCHAR(1000) DEFAULT NULL COMMENT '错误信息',
  `duration` INT DEFAULT NULL COMMENT '耗时(ms)',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_user` (`user_id`, `user_type`),
  KEY `idx_module_action` (`module`, `action`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='操作日志表';

-- 6.3 工人认证记录表
DROP TABLE IF EXISTS `worker_auth_records`;
CREATE TABLE `worker_auth_records` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `worker_id` BIGINT NOT NULL COMMENT '工人ID',
  `name` VARCHAR(50) NOT NULL COMMENT '姓名',
  `id_card_no` VARCHAR(255) NOT NULL COMMENT '加密身份证号',
  `id_card_front` VARCHAR(255) NOT NULL COMMENT '身份证正面',
  `id_card_back` VARCHAR(255) NOT NULL COMMENT '身份证反面',
  `face_image` VARCHAR(255) DEFAULT NULL COMMENT '人脸识别照片',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态: 1-审核中, 2-通过, 3-拒绝',
  `reject_reason` VARCHAR(500) DEFAULT NULL COMMENT '拒绝原因',
  `reviewer_id` BIGINT DEFAULT NULL COMMENT '审核人ID',
  `reviewed_at` TIMESTAMP NULL DEFAULT NULL COMMENT '审核时间',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_worker_id` (`worker_id`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='工人认证记录表';

-- ====================================================================
-- 7. 数据字典与附加表
-- ====================================================================

-- 7.1 数据字典表
DROP TABLE IF EXISTS `dictionaries`;
CREATE TABLE `dictionaries` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `type` VARCHAR(50) NOT NULL COMMENT '字典类型',
  `code` VARCHAR(50) NOT NULL COMMENT '字典代码',
  `value` VARCHAR(255) NOT NULL COMMENT '字典值',
  `sort` INT NOT NULL DEFAULT 0 COMMENT '排序',
  `parent_code` VARCHAR(50) DEFAULT NULL COMMENT '父级代码',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态: 1-启用, 2-禁用',
  `remark` VARCHAR(500) DEFAULT NULL COMMENT '备注',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_type_code` (`type`, `code`),
  KEY `idx_type` (`type`),
  KEY `idx_sort` (`sort`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='数据字典表';

-- 7.2 地区表
DROP TABLE IF EXISTS `regions`;
CREATE TABLE `regions` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `code` VARCHAR(20) NOT NULL COMMENT '地区代码',
  `name` VARCHAR(100) NOT NULL COMMENT '地区名称',
  `level` TINYINT NOT NULL COMMENT '级别: 1-省, 2-市, 3-区县',
  `parent_code` VARCHAR(20) DEFAULT NULL COMMENT '父级代码',
  `sort` INT NOT NULL DEFAULT 0 COMMENT '排序',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_code` (`code`),
  KEY `idx_parent_code` (`parent_code`),
  KEY `idx_level` (`level`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='地区表';

SET FOREIGN_KEY_CHECKS = 1;

-- ====================================================================
-- 表创建完成
-- Total: 24 tables
-- ====================================================================
