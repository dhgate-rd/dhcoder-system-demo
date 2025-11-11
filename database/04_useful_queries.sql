-- ====================================================================
-- 常用查询SQL脚本
-- 包含业务场景中常用的查询语句
-- ====================================================================

SET NAMES utf8mb4;

-- ====================================================================
-- 1. 用户相关查询
-- ====================================================================

-- 1.1 查询待审核的企业
SELECT 
  id,
  name,
  tax_number,
  contact_person,
  contact_phone,
  created_at,
  DATEDIFF(NOW(), created_at) as wait_days
FROM enterprises
WHERE status = 0
ORDER BY created_at ASC;

-- 1.2 查询待认证的工人
SELECT 
  id,
  name,
  phone,
  city,
  created_at,
  DATEDIFF(NOW(), created_at) as wait_days
FROM workers
WHERE auth_status IN (0, 1)
ORDER BY created_at ASC;

-- 1.3 查询活跃工人（近30天有订单）
SELECT 
  w.id,
  w.name,
  w.phone,
  w.rating,
  COUNT(o.id) as order_count,
  SUM(o.order_amount) as total_amount
FROM workers w
INNER JOIN orders o ON w.id = o.worker_id
WHERE o.created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
GROUP BY w.id
HAVING order_count > 0
ORDER BY order_count DESC;

-- 1.4 查询企业账户余额不足的记录
SELECT 
  e.id,
  e.name,
  e.contact_person,
  e.contact_phone,
  a.balance,
  a.frozen_balance,
  a.credit_limit
FROM enterprises e
INNER JOIN accounts a ON e.id = a.user_id AND a.user_type = 1
WHERE a.balance < 1000 AND a.credit_limit = 0
ORDER BY a.balance ASC;

-- ====================================================================
-- 2. 需求与订单查询
-- ====================================================================

-- 2.1 查询热门需求（响应数最多）
SELECT 
  d.id,
  d.demand_no,
  d.title,
  e.name as enterprise_name,
  d.city,
  d.budget,
  d.worker_count,
  d.response_count,
  d.view_count,
  d.created_at
FROM demands d
INNER JOIN enterprises e ON d.enterprise_id = e.id
WHERE d.status IN (1, 2)
ORDER BY d.response_count DESC, d.view_count DESC
LIMIT 20;

-- 2.2 查询即将到期的需求
SELECT 
  d.id,
  d.demand_no,
  d.title,
  e.name as enterprise_name,
  e.contact_phone,
  d.required_date,
  DATEDIFF(d.required_date, NOW()) as days_left
FROM demands d
INNER JOIN enterprises e ON d.enterprise_id = e.id
WHERE d.status IN (1, 2)
  AND d.required_date BETWEEN NOW() AND DATE_ADD(NOW(), INTERVAL 3 DAY)
ORDER BY d.required_date ASC;

-- 2.3 查询进行中的订单
SELECT 
  o.id,
  o.order_no,
  d.title as demand_title,
  e.name as enterprise_name,
  w.name as worker_name,
  w.phone as worker_phone,
  o.order_amount,
  o.work_start_time,
  DATEDIFF(NOW(), o.work_start_time) as work_days,
  o.status
FROM orders o
INNER JOIN demands d ON o.demand_id = d.id
INNER JOIN enterprises e ON o.enterprise_id = e.id
INNER JOIN workers w ON o.worker_id = w.id
WHERE o.status IN (1, 2)
ORDER BY o.created_at DESC;

-- 2.4 查询超时未验收的订单
SELECT 
  o.id,
  o.order_no,
  d.title,
  e.name as enterprise_name,
  w.name as worker_name,
  o.submitted_at,
  DATEDIFF(NOW(), o.submitted_at) as overdue_days
FROM orders o
INNER JOIN demands d ON o.demand_id = d.id
INNER JOIN enterprises e ON o.enterprise_id = e.id
INNER JOIN workers w ON o.worker_id = w.id
WHERE o.status = 2
  AND o.submitted_at < DATE_SUB(NOW(), INTERVAL 7 DAY)
ORDER BY o.submitted_at ASC;

-- ====================================================================
-- 3. 支付与财务查询
-- ====================================================================

-- 3.1 查询待结算的订单
SELECT 
  o.id,
  o.order_no,
  o.enterprise_id,
  e.name as enterprise_name,
  o.worker_id,
  w.name as worker_name,
  w.phone as worker_phone,
  o.order_amount,
  o.service_fee,
  o.total_amount,
  o.verified_at,
  DATEDIFF(NOW(), o.verified_at) as wait_days
FROM orders o
INNER JOIN enterprises e ON o.enterprise_id = e.id
INNER JOIN workers w ON o.worker_id = w.id
WHERE o.status = 3
ORDER BY o.verified_at ASC;

-- 3.2 查询今日充值统计
SELECT 
  COUNT(*) as recharge_count,
  SUM(amount) as total_amount,
  AVG(amount) as avg_amount,
  MAX(amount) as max_amount,
  MIN(amount) as min_amount
FROM payments
WHERE flow_type = 1
  AND status = 1
  AND DATE(created_at) = CURDATE();

-- 3.3 查询失败的支付记录
SELECT 
  p.id,
  p.payment_no,
  p.user_id,
  CASE p.user_type 
    WHEN 1 THEN e.name
    WHEN 2 THEN w.name
  END as user_name,
  p.amount,
  p.payment_method,
  p.fail_reason,
  p.created_at
FROM payments p
LEFT JOIN enterprises e ON p.user_id = e.id AND p.user_type = 1
LEFT JOIN workers w ON p.user_id = w.id AND p.user_type = 2
WHERE p.status = 2
ORDER BY p.created_at DESC
LIMIT 50;

-- 3.4 查询月度税务统计
SELECT 
  DATE_FORMAT(created_at, '%Y-%m') as month,
  COUNT(*) as record_count,
  SUM(income) as total_income,
  SUM(tax_amount) as total_tax,
  SUM(actual_income) as total_actual_income,
  AVG(tax_rate) as avg_tax_rate
FROM tax_records
WHERE status >= 2
GROUP BY DATE_FORMAT(created_at, '%Y-%m')
ORDER BY month DESC;

-- ====================================================================
-- 4. 发票与申诉查询
-- ====================================================================

-- 4.1 查询待开票申请
SELECT 
  i.id,
  i.enterprise_id,
  e.name as enterprise_name,
  e.contact_person,
  e.contact_phone,
  i.amount,
  i.total_amount,
  i.type,
  i.applied_at,
  DATEDIFF(NOW(), i.applied_at) as wait_days
FROM invoices i
INNER JOIN enterprises e ON i.enterprise_id = e.id
WHERE i.status IN (0, 1)
ORDER BY i.applied_at ASC;

-- 4.2 查询待处理的申诉
SELECT 
  d.id,
  d.dispute_no,
  d.order_id,
  o.order_no,
  CASE d.applicant_type 
    WHEN 1 THEN e.name
    WHEN 2 THEN w.name
  END as applicant_name,
  d.type,
  d.reason,
  d.amount,
  d.status,
  d.created_at,
  DATEDIFF(NOW(), d.created_at) as wait_days
FROM disputes d
INNER JOIN orders o ON d.order_id = o.id
LEFT JOIN enterprises e ON d.applicant_id = e.id AND d.applicant_type = 1
LEFT JOIN workers w ON d.applicant_id = w.id AND d.applicant_type = 2
WHERE d.status IN (1, 2)
ORDER BY d.created_at ASC;

-- ====================================================================
-- 5. 数据统计分析
-- ====================================================================

-- 5.1 平台整体数据概览
SELECT 
  (SELECT COUNT(*) FROM enterprises WHERE status = 1) as active_enterprises,
  (SELECT COUNT(*) FROM workers WHERE auth_status = 2) as active_workers,
  (SELECT COUNT(*) FROM demands WHERE status IN (1,2,3,4)) as active_demands,
  (SELECT COUNT(*) FROM orders WHERE status <= 3) as processing_orders,
  (SELECT COALESCE(SUM(balance), 0) FROM accounts WHERE user_type = 1) as enterprise_balance,
  (SELECT COALESCE(SUM(balance), 0) FROM accounts WHERE user_type = 2) as worker_balance,
  (SELECT COUNT(*) FROM messages WHERE is_read = 0) as unread_messages;

-- 5.2 今日业务数据统计
SELECT 
  DATE(NOW()) as date,
  (SELECT COUNT(*) FROM enterprises WHERE DATE(created_at) = CURDATE()) as new_enterprises,
  (SELECT COUNT(*) FROM workers WHERE DATE(created_at) = CURDATE()) as new_workers,
  (SELECT COUNT(*) FROM demands WHERE DATE(created_at) = CURDATE()) as new_demands,
  (SELECT COUNT(*) FROM responses WHERE DATE(created_at) = CURDATE()) as new_responses,
  (SELECT COUNT(*) FROM orders WHERE DATE(created_at) = CURDATE()) as new_orders,
  (SELECT COALESCE(SUM(amount), 0) FROM payments 
   WHERE flow_type = 1 AND status = 1 AND DATE(created_at) = CURDATE()) as recharge_amount,
  (SELECT COALESCE(SUM(total_amount), 0) FROM orders 
   WHERE status >= 3 AND DATE(verified_at) = CURDATE()) as transaction_amount;

-- 5.3 需求分类统计
SELECT 
  dc.name as category_name,
  COUNT(d.id) as demand_count,
  COUNT(CASE WHEN d.status IN (1,2) THEN 1 END) as active_count,
  COUNT(CASE WHEN d.status = 5 THEN 1 END) as completed_count,
  AVG(d.budget) as avg_budget,
  SUM(d.view_count) as total_views,
  SUM(d.response_count) as total_responses
FROM demand_categories dc
LEFT JOIN demands d ON dc.id = d.category_id
GROUP BY dc.id
ORDER BY demand_count DESC;

-- 5.4 城市热力统计
SELECT 
  city,
  COUNT(*) as demand_count,
  SUM(worker_count) as total_worker_count,
  AVG(budget) as avg_budget,
  COUNT(CASE WHEN status >= 5 THEN 1 END) as completed_count
FROM demands
WHERE city IS NOT NULL
GROUP BY city
HAVING demand_count > 0
ORDER BY demand_count DESC
LIMIT 20;

-- 5.5 工人评分分布统计
SELECT 
  CASE 
    WHEN rating >= 4.5 THEN '优秀(4.5-5.0)'
    WHEN rating >= 4.0 THEN '良好(4.0-4.5)'
    WHEN rating >= 3.5 THEN '中等(3.5-4.0)'
    WHEN rating >= 3.0 THEN '及格(3.0-3.5)'
    ELSE '差(3.0以下)'
  END as rating_level,
  COUNT(*) as worker_count,
  CONCAT(ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM workers WHERE auth_status = 2), 2), '%') as percentage
FROM workers
WHERE auth_status = 2
GROUP BY rating_level
ORDER BY MIN(rating) DESC;

-- 5.6 月度交易趋势
SELECT 
  DATE_FORMAT(verified_at, '%Y-%m') as month,
  COUNT(*) as order_count,
  SUM(order_amount) as total_order_amount,
  SUM(service_fee) as total_service_fee,
  SUM(total_amount) as total_amount,
  AVG(order_amount) as avg_order_amount
FROM orders
WHERE status >= 3
  AND verified_at >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
GROUP BY DATE_FORMAT(verified_at, '%Y-%m')
ORDER BY month DESC;

-- ====================================================================
-- 6. 用户行为分析
-- ====================================================================

-- 6.1 企业发布需求频率分析
SELECT 
  e.id,
  e.name,
  COUNT(d.id) as total_demands,
  COUNT(CASE WHEN d.status >= 5 THEN 1 END) as completed_demands,
  ROUND(COUNT(CASE WHEN d.status >= 5 THEN 1 END) * 100.0 / COUNT(d.id), 2) as completion_rate,
  SUM(o.total_amount) as total_spent,
  AVG(d.budget) as avg_budget
FROM enterprises e
INNER JOIN demands d ON e.id = d.enterprise_id
LEFT JOIN orders o ON d.id = o.demand_id AND o.status >= 3
WHERE e.status = 1
GROUP BY e.id
HAVING total_demands >= 5
ORDER BY total_demands DESC;

-- 6.2 工人接单活跃度分析
SELECT 
  w.id,
  w.name,
  w.phone,
  w.rating,
  COUNT(r.id) as response_count,
  COUNT(o.id) as order_count,
  w.completed_orders,
  w.total_income,
  ROUND(COUNT(o.id) * 100.0 / NULLIF(COUNT(r.id), 0), 2) as success_rate
FROM workers w
INNER JOIN responses r ON w.id = r.worker_id
LEFT JOIN orders o ON w.id = o.worker_id AND o.status >= 3
WHERE w.auth_status = 2
GROUP BY w.id
HAVING response_count >= 5
ORDER BY order_count DESC;

-- 6.3 用户留存率分析（示例：月度留存）
SELECT 
  DATE_FORMAT(created_at, '%Y-%m') as cohort_month,
  COUNT(*) as new_users,
  COUNT(CASE WHEN last_login_at >= DATE_SUB(NOW(), INTERVAL 30 DAY) THEN 1 END) as retained_users,
  CONCAT(ROUND(COUNT(CASE WHEN last_login_at >= DATE_SUB(NOW(), INTERVAL 30 DAY) THEN 1 END) 
    * 100.0 / COUNT(*), 2), '%') as retention_rate
FROM workers
WHERE created_at >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
GROUP BY DATE_FORMAT(created_at, '%Y-%m')
ORDER BY cohort_month DESC;

-- ====================================================================
-- 7. 异常监控查询
-- ====================================================================

-- 7.1 查询异常高价需求
SELECT 
  d.id,
  d.demand_no,
  d.title,
  e.name as enterprise_name,
  d.budget,
  d.worker_count,
  d.work_days,
  d.budget * d.worker_count * d.work_days as total_budget,
  d.status
FROM demands d
INNER JOIN enterprises e ON d.enterprise_id = e.id
WHERE d.budget > 1000 OR (d.budget * d.worker_count * d.work_days) > 50000
ORDER BY total_budget DESC;

-- 7.2 查询异常低评分工人
SELECT 
  w.id,
  w.name,
  w.phone,
  w.rating,
  w.completed_orders,
  COUNT(r.id) as review_count,
  AVG(r.rating) as avg_review_rating
FROM workers w
LEFT JOIN reviews r ON w.id = r.reviewee_id AND r.reviewee_type = 2
WHERE w.auth_status = 2 AND (w.rating < 3.0 OR w.completed_orders > 10)
GROUP BY w.id
HAVING w.rating < 3.0
ORDER BY w.rating ASC;

-- 7.3 查询频繁申诉的用户
SELECT 
  applicant_id,
  applicant_type,
  CASE applicant_type 
    WHEN 1 THEN (SELECT name FROM enterprises WHERE id = applicant_id)
    WHEN 2 THEN (SELECT name FROM workers WHERE id = applicant_id)
  END as applicant_name,
  COUNT(*) as dispute_count,
  COUNT(CASE WHEN result = 1 THEN 1 END) as win_count,
  ROUND(COUNT(CASE WHEN result = 1 THEN 1 END) * 100.0 / COUNT(*), 2) as win_rate
FROM disputes
WHERE created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
GROUP BY applicant_id, applicant_type
HAVING dispute_count >= 3
ORDER BY dispute_count DESC;

-- 7.4 查询长时间未登录的用户
-- 企业
SELECT 
  e.id,
  e.name,
  e.contact_person,
  e.contact_phone,
  e.last_login_at,
  DATEDIFF(NOW(), e.last_login_at) as days_since_login
FROM enterprises e
WHERE e.status = 1
  AND e.last_login_at < DATE_SUB(NOW(), INTERVAL 90 DAY)
ORDER BY e.last_login_at ASC;

-- 工人
SELECT 
  w.id,
  w.name,
  w.phone,
  w.last_login_at,
  DATEDIFF(NOW(), w.last_login_at) as days_since_login
FROM workers w
WHERE w.status = 1
  AND w.auth_status = 2
  AND w.last_login_at < DATE_SUB(NOW(), INTERVAL 90 DAY)
ORDER BY w.last_login_at ASC;

-- ====================================================================
-- 8. 性能优化查询
-- ====================================================================

-- 8.1 查询慢查询（需要开启慢查询日志）
-- 查看慢查询配置
SHOW VARIABLES LIKE 'slow_query%';
SHOW VARIABLES LIKE 'long_query_time';

-- 8.2 查询未使用的索引
SELECT 
  s.table_name,
  s.index_name,
  s.cardinality
FROM information_schema.statistics s
LEFT JOIN (
  SELECT DISTINCT 
    table_name,
    index_name
  FROM information_schema.statistics
  WHERE table_schema = 'employment_system'
) AS used_indexes 
ON s.table_name = used_indexes.table_name 
AND s.index_name = used_indexes.index_name
WHERE s.table_schema = 'employment_system'
  AND s.index_name != 'PRIMARY'
  AND used_indexes.index_name IS NULL;

-- 8.3 查询表碎片率
SELECT 
  table_name,
  ROUND(data_length / 1024 / 1024, 2) as data_size_mb,
  ROUND(index_length / 1024 / 1024, 2) as index_size_mb,
  ROUND(data_free / 1024 / 1024, 2) as data_free_mb,
  ROUND(data_free / (data_length + index_length + data_free) * 100, 2) as fragment_rate
FROM information_schema.tables
WHERE table_schema = 'employment_system'
  AND data_free > 0
ORDER BY fragment_rate DESC;

-- ====================================================================
-- 查询脚本完成
-- ====================================================================
