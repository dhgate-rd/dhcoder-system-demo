-- ====================================================================
-- 初始化数据SQL
-- 包含系统基础数据、测试数据
-- ====================================================================

SET NAMES utf8mb4;

-- ====================================================================
-- 1. 管理员初始数据
-- ====================================================================

INSERT INTO `admins` (`username`, `password`, `real_name`, `phone`, `email`, `role`, `status`) VALUES
('admin', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lbLmTa2XN3f3Kj5.y', '超级管理员', '13800138000', 'admin@example.com', 'super_admin', 1),
('finance', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lbLmTa2XN3f3Kj5.y', '财务管理员', '13800138001', 'finance@example.com', 'finance', 1),
('service', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lbLmTa2XN3f3Kj5.y', '客服人员', '13800138002', 'service@example.com', 'customer_service', 1);
-- 默认密码: Admin@123456

-- ====================================================================
-- 2. 需求分类初始数据
-- ====================================================================

INSERT INTO `demand_categories` (`name`, `icon`, `sort`, `status`) VALUES
('搬运', '/icons/category-moving.png', 1, 1),
('装卸', '/icons/category-loading.png', 2, 1),
('包装', '/icons/category-packing.png', 3, 1),
('仓储管理', '/icons/category-warehouse.png', 4, 1),
('分拣', '/icons/category-sorting.png', 5, 1),
('配送', '/icons/category-delivery.png', 6, 1),
('清洁', '/icons/category-cleaning.png', 7, 1),
('维修', '/icons/category-repair.png', 8, 1),
('安装', '/icons/category-install.png', 9, 1),
('其他', '/icons/category-other.png', 99, 1);

-- ====================================================================
-- 3. 系统配置初始数据
-- ====================================================================

INSERT INTO `system_configs` (`key`, `value`, `type`, `category`, `description`, `is_public`) VALUES
-- 平台基础配置
('platform.name', '用工薪酬系统', 'string', 'platform', '平台名称', 1),
('platform.company', 'XX科技有限公司', 'string', 'platform', '公司名称', 1),
('platform.service_phone', '400-123-4567', 'string', 'platform', '客服电话', 1),
('platform.service_email', 'service@example.com', 'string', 'platform', '客服邮箱', 1),

-- 业务规则配置
('order.auto_confirm_days', '7', 'number', 'order', '订单自动确认天数', 0),
('order.service_fee_rate', '5.00', 'number', 'order', '平台服务费率(%)', 0),
('demand.expire_days', '30', 'number', 'demand', '需求过期天数', 0),
('response.max_count', '10', 'number', 'response', '单个需求最大响应数', 0),

-- 支付配置
('payment.min_recharge', '100', 'number', 'payment', '最低充值金额(元)', 1),
('payment.max_recharge', '100000', 'number', 'payment', '最高充值金额(元)', 1),
('payment.min_withdraw', '10', 'number', 'payment', '最低提现金额(元)', 1),
('payment.withdraw_fee_rate', '0.5', 'number', 'payment', '提现手续费率(%)', 1),

-- 个税配置
('tax.threshold', '5000', 'number', 'tax', '个税起征点', 0),
('tax.rates', '[{"min":0,"max":36000,"rate":3,"deduction":0},{"min":36000,"max":144000,"rate":10,"deduction":2520},{"min":144000,"max":300000,"rate":20,"deduction":16920},{"min":300000,"max":420000,"rate":25,"deduction":31920},{"min":420000,"max":660000,"rate":30,"deduction":52920},{"min":660000,"max":960000,"rate":35,"deduction":85920},{"min":960000,"max":null,"rate":45,"deduction":181920}]', 'json', 'tax', '个税税率表', 0),

-- 短信配置
('sms.provider', 'aliyun', 'string', 'sms', '短信服务商', 0),
('sms.sign_name', '用工薪酬系统', 'string', 'sms', '短信签名', 0),
('sms.verify_code_expire', '5', 'number', 'sms', '验证码有效期(分钟)', 0),
('sms.verify_code_interval', '60', 'number', 'sms', '验证码发送间隔(秒)', 0),
('sms.daily_limit', '10', 'number', 'sms', '每日发送上限', 0),

-- 认证配置
('auth.password_min_length', '8', 'number', 'auth', '密码最小长度', 1),
('auth.password_max_length', '20', 'number', 'auth', '密码最大长度', 1),
('auth.login_fail_max_count', '5', 'number', 'auth', '登录失败最大次数', 0),
('auth.login_lock_minutes', '30', 'number', 'auth', '账户锁定时间(分钟)', 0),
('auth.jwt_expire_hours', '2', 'number', 'auth', 'JWT过期时间(小时)', 0),
('auth.refresh_token_expire_days', '7', 'number', 'auth', 'RefreshToken过期时间(天)', 0),

-- 文件上传配置
('upload.max_size', '10', 'number', 'upload', '文件最大大小(MB)', 1),
('upload.image_types', '["jpg","jpeg","png","gif","webp"]', 'json', 'upload', '允许的图片格式', 1),
('upload.file_types', '["pdf","doc","docx","xls","xlsx"]', 'json', 'upload', '允许的文件格式', 1),
('upload.max_images', '9', 'number', 'upload', '最多上传图片数', 1);

-- ====================================================================
-- 4. 数据字典初始数据
-- ====================================================================

-- 用户状态
INSERT INTO `dictionaries` (`type`, `code`, `value`, `sort`) VALUES
('user_status', '0', '待审核', 1),
('user_status', '1', '正常', 2),
('user_status', '2', '已冻结', 3),
('user_status', '3', '审核不通过', 4);

-- 认证状态
INSERT INTO `dictionaries` (`type`, `code`, `value`, `sort`) VALUES
('auth_status', '0', '未认证', 1),
('auth_status', '1', '认证中', 2),
('auth_status', '2', '已认证', 3),
('auth_status', '3', '认证失败', 4);

-- 需求状态
INSERT INTO `dictionaries` (`type`, `code`, `value`, `sort`) VALUES
('demand_status', '0', '草稿', 1),
('demand_status', '1', '待响应', 2),
('demand_status', '2', '有响应', 3),
('demand_status', '3', '已确认', 4),
('demand_status', '4', '进行中', 5),
('demand_status', '5', '已完成', 6),
('demand_status', '6', '已支付', 7),
('demand_status', '7', '已取消', 8);

-- 订单状态
INSERT INTO `dictionaries` (`type`, `code`, `value`, `sort`) VALUES
('order_status', '1', '进行中', 1),
('order_status', '2', '待验收', 2),
('order_status', '3', '已完成', 3),
('order_status', '4', '已结算', 4),
('order_status', '5', '申诉中', 5),
('order_status', '6', '已取消', 6),
('order_status', '7', '已退款', 7);

-- 支付方式
INSERT INTO `dictionaries` (`type`, `code`, `value`, `sort`) VALUES
('payment_method', '1', '支付宝', 1),
('payment_method', '2', '微信支付', 2),
('payment_method', '3', '银行转账', 3),
('payment_method', '4', '账户余额', 4),
('payment_method', '5', '授信额度', 5);

-- 流水类型
INSERT INTO `dictionaries` (`type`, `code`, `value`, `sort`) VALUES
('flow_type', '1', '充值', 1),
('flow_type', '2', '支付', 2),
('flow_type', '3', '退款', 3),
('flow_type', '4', '结算收入', 4),
('flow_type', '5', '提现', 5),
('flow_type', '6', '冻结', 6),
('flow_type', '7', '解冻', 7);

-- 发票类型
INSERT INTO `dictionaries` (`type`, `code`, `value`, `sort`) VALUES
('invoice_type', '1', '增值税普通发票', 1),
('invoice_type', '2', '增值税专用发票', 2);

-- 申诉类型
INSERT INTO `dictionaries` (`type`, `code`, `value`, `sort`) VALUES
('dispute_type', '1', '质量问题', 1),
('dispute_type', '2', '费用问题', 2),
('dispute_type', '3', '态度问题', 3),
('dispute_type', '4', '其他', 99);

-- 消息类型
INSERT INTO `dictionaries` (`type`, `code`, `value`, `sort`) VALUES
('message_type', '1', '系统消息', 1),
('message_type', '2', '业务消息', 2),
('message_type', '3', '营销消息', 3);

-- ====================================================================
-- 5. 地区数据 (示例数据，实际应导入完整地区数据)
-- ====================================================================

-- 省级
INSERT INTO `regions` (`code`, `name`, `level`, `parent_code`, `sort`) VALUES
('110000', '北京市', 1, NULL, 1),
('310000', '上海市', 1, NULL, 2),
('440000', '广东省', 1, NULL, 3),
('330000', '浙江省', 1, NULL, 4),
('320000', '江苏省', 1, NULL, 5);

-- 市级 (示例)
INSERT INTO `regions` (`code`, `name`, `level`, `parent_code`, `sort`) VALUES
('110100', '北京市', 2, '110000', 1),
('310100', '上海市', 2, '310000', 1),
('440100', '广州市', 2, '440000', 1),
('440300', '深圳市', 2, '440000', 2),
('330100', '杭州市', 2, '330000', 1),
('320100', '南京市', 2, '320000', 1);

-- 区级 (示例)
INSERT INTO `regions` (`code`, `name`, `level`, `parent_code`, `sort`) VALUES
('110101', '东城区', 3, '110100', 1),
('110102', '西城区', 3, '110100', 2),
('310101', '黄浦区', 3, '310100', 1),
('310104', '徐汇区', 3, '310100', 2),
('440103', '荔湾区', 3, '440100', 1),
('440104', '越秀区', 3, '440100', 2);

-- ====================================================================
-- 6. 测试数据 (可选)
-- ====================================================================

-- 测试企业
INSERT INTO `enterprises` (`name`, `tax_number`, `password`, `address`, `province`, `city`, `contact_person`, `contact_phone`, `status`) VALUES
('示例科技有限公司', '91310115MA1K3B0B3G', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lbLmTa2XN3f3Kj5.y', '上海市浦东新区张江高科技园区', '上海市', '上海市', '张三', '13900139001', 1),
('快乐搬家公司', '91110108MA01234567', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lbLmTa2XN3f3Kj5.y', '北京市海淀区中关村大街1号', '北京市', '北京市', '李四', '13900139002', 1),
('星辰物流有限公司', '91440300MA5D1234AB', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lbLmTa2XN3f3Kj5.y', '广东省深圳市南山区科技园', '广东省', '深圳市', '王五', '13900139003', 1);
-- 默认密码: Password@123

-- 测试工人
INSERT INTO `workers` (`name`, `phone`, `password`, `gender`, `province`, `city`, `auth_status`, `rating`, `status`) VALUES
('赵六', '13800138100', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lbLmTa2XN3f3Kj5.y', 1, '上海市', '上海市', 2, 4.8, 1),
('钱七', '13800138101', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lbLmTa2XN3f3Kj5.y', 1, '北京市', '北京市', 2, 4.9, 1),
('孙八', '13800138102', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lbLmTa2XN3f3Kj5.y', 1, '广东省', '深圳市', 2, 5.0, 1),
('周九', '13800138103', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lbLmTa2XN3f3Kj5.y', 2, '浙江省', '杭州市', 2, 4.7, 1),
('吴十', '13800138104', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lbLmTa2XN3f3Kj5.y', 1, '江苏省', '南京市', 2, 4.6, 1);
-- 默认密码: Password@123

-- 为测试用户创建账户
INSERT INTO `accounts` (`user_id`, `user_type`, `balance`, `credit_limit`) VALUES
(1, 1, 10000.00, 50000.00),  -- 企业1
(2, 1, 8000.00, 30000.00),   -- 企业2
(3, 1, 15000.00, 100000.00), -- 企业3
(1, 2, 1500.00, 0.00),       -- 工人1
(2, 2, 2000.00, 0.00),       -- 工人2
(3, 2, 3500.00, 0.00),       -- 工人3
(4, 2, 1200.00, 0.00),       -- 工人4
(5, 2, 800.00, 0.00);        -- 工人5

-- 测试需求
INSERT INTO `demands` (`demand_no`, `enterprise_id`, `title`, `description`, `category_id`, `category`, `address`, `province`, `city`, `district`, `lat`, `lon`, `worker_count`, `budget`, `work_days`, `required_date`, `status`, `published_at`) VALUES
('D202401010001', 1, '仓库急招装卸工10名', '要求：1. 身体健康，能吃苦耐劳；2. 有相关工作经验优先；3. 工作认真负责。', 2, '装卸', '上海市浦东新区张江镇XX路100号', '上海市', '上海市', '浦东新区', 31.2048, 121.5913, 10, 300.00, 5, '2024-08-01 09:00:00', 1, NOW()),
('D202401010002', 2, '周末需要搬运工5名', '搬运办公家具，需要有力气。包午餐。', 1, '搬运', '北京市海淀区中关村大街1号', '北京市', '北京市', '海淀区', 39.9805, 116.3134, 5, 350.00, 2, '2024-08-03 08:00:00', 1, NOW()),
('D202401010003', 3, '招聘仓库分拣员15名', '长期招聘，工作稳定，待遇优厚。', 5, '分拣', '广东省深圳市南山区科技园', '广东省', '深圳市', '南山区', 22.5361, 113.9367, 15, 280.00, 30, '2024-08-05 09:00:00', 1, NOW());

-- ====================================================================
-- 初始化数据完成
-- ====================================================================
