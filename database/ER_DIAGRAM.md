# 用工薪酬系统 ER 图设计

## 📊 实体关系图

### 核心实体关系图

```mermaid
erDiagram
    ENTERPRISES ||--o{ DEMANDS : "发布"
    ENTERPRISES ||--o{ ORDERS : "雇佣"
    ENTERPRISES ||--|| ACCOUNTS : "拥有"
    ENTERPRISES ||--o{ INVOICES : "申请"
    
    WORKERS ||--o{ RESPONSES : "响应"
    WORKERS ||--o{ ORDERS : "接单"
    WORKERS ||--|| ACCOUNTS : "拥有"
    WORKERS ||--o{ WORKER_AUTH_RECORDS : "认证"
    
    DEMANDS ||--o{ RESPONSES : "收到"
    DEMANDS }o--|| DEMAND_CATEGORIES : "属于"
    DEMANDS ||--o{ ORDERS : "产生"
    
    RESPONSES }o--|| DEMANDS : "针对"
    RESPONSES }o--|| WORKERS : "来自"
    
    ORDERS }o--|| DEMANDS : "基于"
    ORDERS }o--|| WORKERS : "分配给"
    ORDERS }o--|| ENTERPRISES : "来自"
    ORDERS ||--o{ PAYMENTS : "支付"
    ORDERS ||--o{ TAX_RECORDS : "税务"
    ORDERS ||--o{ REVIEWS : "评价"
    ORDERS ||--o{ DISPUTES : "申诉"
    
    ACCOUNTS ||--o{ ACCOUNT_FLOWS : "流水"
    ACCOUNTS ||--o{ PAYMENTS : "交易"
    
    PAYMENTS }o--|| ORDERS : "关联"
    
    INVOICES }o--|| ENTERPRISES : "属于"
    
    MESSAGES }o--|| ENTERPRISES : "接收"
    MESSAGES }o--|| WORKERS : "接收"
    MESSAGES }o--|| ADMINS : "接收"
    
    REVIEWS }o--|| ORDERS : "评价"
    
    DISPUTES }o--|| ORDERS : "申诉"

    %% 企业表
    ENTERPRISES {
        bigint id PK
        varchar tax_number UK "税号"
        varchar name "企业名称"
        varchar password "密码"
        varchar address "地址"
        varchar contact_person "联系人"
        varchar contact_phone "联系电话"
        tinyint status "状态"
        timestamp created_at
    }
    
    %% 工人表
    WORKERS {
        bigint id PK
        varchar phone UK "手机号"
        varchar name "姓名"
        varchar password "密码"
        varchar id_card_no "身份证号"
        tinyint auth_status "认证状态"
        decimal rating "评分"
        int completed_orders "完成订单数"
        tinyint status "状态"
        timestamp created_at
    }
    
    %% 管理员表
    ADMINS {
        bigint id PK
        varchar username UK "账号"
        varchar password "密码"
        varchar real_name "真实姓名"
        varchar role "角色"
        tinyint status "状态"
        timestamp created_at
    }
    
    %% 账户表
    ACCOUNTS {
        bigint id PK
        bigint user_id FK "用户ID"
        tinyint user_type "用户类型"
        decimal balance "可用余额"
        decimal frozen_balance "冻结余额"
        decimal credit_limit "授信额度"
        int version "版本号"
        timestamp created_at
    }
    
    %% 账户流水表
    ACCOUNT_FLOWS {
        bigint id PK
        bigint account_id FK "账户ID"
        varchar flow_no UK "流水号"
        tinyint flow_type "流水类型"
        decimal amount "金额"
        decimal balance_before "操作前余额"
        decimal balance_after "操作后余额"
        bigint order_id FK "订单ID"
        timestamp created_at
    }
    
    %% 需求分类表
    DEMAND_CATEGORIES {
        bigint id PK
        varchar name "分类名称"
        varchar icon "图标"
        int sort "排序"
        tinyint status "状态"
        timestamp created_at
    }
    
    %% 需求表
    DEMANDS {
        bigint id PK
        varchar demand_no UK "需求编号"
        bigint enterprise_id FK "企业ID"
        varchar title "需求标题"
        text description "需求详述"
        bigint category_id FK "分类ID"
        varchar address "工作地址"
        varchar city "城市"
        decimal lat "纬度"
        decimal lon "经度"
        int worker_count "需求人数"
        decimal budget "预算单价"
        decimal work_days "工作天数"
        datetime required_date "到位时间"
        tinyint status "状态"
        int view_count "浏览次数"
        int response_count "响应次数"
        timestamp created_at
    }
    
    %% 响应表
    RESPONSES {
        bigint id PK
        bigint demand_id FK "需求ID"
        bigint worker_id FK "工人ID"
        decimal quoted_price "报价"
        datetime estimated_completion "预计完成时间"
        varchar advantages "个人优势"
        tinyint status "状态"
        timestamp created_at
    }
    
    %% 订单表
    ORDERS {
        bigint id PK
        varchar order_no UK "订单编号"
        bigint demand_id FK "需求ID"
        bigint worker_id FK "工人ID"
        bigint enterprise_id FK "企业ID"
        decimal order_amount "订单金额"
        decimal service_fee "服务费"
        decimal total_amount "总金额"
        tinyint status "状态"
        datetime work_start_time "开始时间"
        datetime work_end_time "结束时间"
        text completion_remark "完成说明"
        timestamp created_at
    }
    
    %% 支付记录表
    PAYMENTS {
        bigint id PK
        varchar payment_no UK "支付流水号"
        varchar third_party_no "第三方单号"
        bigint order_id FK "订单ID"
        bigint user_id FK "用户ID"
        tinyint user_type "用户类型"
        tinyint flow_type "流水类型"
        decimal amount "金额"
        decimal tax "税额"
        decimal actual_amount "实际金额"
        tinyint payment_method "支付方式"
        tinyint status "状态"
        datetime paid_at "支付时间"
        timestamp created_at
    }
    
    %% 税务记录表
    TAX_RECORDS {
        bigint id PK
        bigint order_id FK "订单ID"
        bigint worker_id FK "工人ID"
        decimal income "应发收入"
        decimal tax_amount "应纳税额"
        decimal actual_income "实发收入"
        int year "年份"
        tinyint month "月份"
        tinyint status "状态"
        timestamp created_at
    }
    
    %% 发票表
    INVOICES {
        bigint id PK
        varchar invoice_no UK "发票号码"
        bigint enterprise_id FK "企业ID"
        decimal amount "发票金额"
        decimal tax_amount "税额"
        decimal total_amount "价税合计"
        tinyint type "发票类型"
        tinyint status "状态"
        datetime issued_at "开票时间"
        timestamp created_at
    }
    
    %% 评价表
    REVIEWS {
        bigint id PK
        bigint order_id FK "订单ID"
        bigint reviewer_id FK "评价人ID"
        tinyint reviewer_type "评价人类型"
        bigint reviewee_id FK "被评价人ID"
        tinyint reviewee_type "被评价人类型"
        tinyint rating "评分"
        varchar content "评价内容"
        tinyint status "状态"
        timestamp created_at
    }
    
    %% 申诉表
    DISPUTES {
        bigint id PK
        varchar dispute_no UK "申诉编号"
        bigint order_id FK "订单ID"
        bigint applicant_id FK "申请人ID"
        tinyint applicant_type "申请人类型"
        tinyint type "申诉类型"
        varchar reason "申诉理由"
        tinyint status "状态"
        tinyint result "处理结果"
        timestamp created_at
    }
    
    %% 消息表
    MESSAGES {
        bigint id PK
        bigint user_id FK "用户ID"
        tinyint user_type "用户类型"
        tinyint type "消息类型"
        varchar title "标题"
        text content "内容"
        tinyint is_read "是否已读"
        timestamp created_at
    }
    
    %% 工人认证记录表
    WORKER_AUTH_RECORDS {
        bigint id PK
        bigint worker_id FK "工人ID"
        varchar name "姓名"
        varchar id_card_no "身份证号"
        varchar id_card_front "身份证正面"
        varchar id_card_back "身份证反面"
        tinyint status "状态"
        timestamp created_at
    }
```

## 📌 关系说明

### 一对一关系
- **企业 ↔ 账户**: 一个企业对应一个资金账户
- **工人 ↔ 账户**: 一个工人对应一个资金账户

### 一对多关系
- **企业 → 需求**: 一个企业可以发布多个需求
- **企业 → 订单**: 一个企业可以有多个订单
- **企业 → 发票**: 一个企业可以申请多张发票
- **工人 → 响应**: 一个工人可以响应多个需求
- **工人 → 订单**: 一个工人可以接多个订单
- **工人 → 认证记录**: 一个工人可以有多次认证记录
- **需求 → 响应**: 一个需求可以有多个工人响应
- **需求 → 订单**: 一个需求可以产生多个订单（多人需求）
- **订单 → 支付**: 一个订单可以有多次支付记录
- **订单 → 税务记录**: 一个订单对应一条税务记录
- **订单 → 评价**: 一个订单可以有双向评价（企业评价工人、工人评价企业）
- **订单 → 申诉**: 一个订单可以有多次申诉
- **账户 → 流水**: 一个账户有多条流水记录

### 多对一关系
- **需求 ← 分类**: 多个需求属于一个分类
- **响应 ← 需求**: 多个响应针对一个需求
- **响应 ← 工人**: 多个响应来自一个工人
- **订单 ← 需求**: 多个订单基于一个需求
- **订单 ← 工人**: 多个订单分配给一个工人
- **订单 ← 企业**: 多个订单来自一个企业

## 🔑 关键字段约束

### 主键（Primary Key）
所有表都使用 `id BIGINT AUTO_INCREMENT` 作为主键

### 唯一键（Unique Key）
- `enterprises.tax_number` - 企业税号唯一
- `workers.phone` - 工人手机号唯一
- `admins.username` - 管理员账号唯一
- `accounts.(user_id, user_type)` - 用户账户唯一
- `demands.demand_no` - 需求编号唯一
- `responses.(demand_id, worker_id)` - 工人对同一需求只能响应一次
- `orders.order_no` - 订单编号唯一
- `payments.payment_no` - 支付流水号唯一
- `account_flows.flow_no` - 账户流水号唯一
- `invoices.invoice_no` - 发票号码唯一
- `disputes.dispute_no` - 申诉编号唯一
- `reviews.(order_id, reviewer_id, reviewer_type)` - 同一订单同一评价人只能评价一次

### 外键关系（Foreign Key）
虽然在SQL中未显式声明外键约束（考虑性能），但逻辑上存在以下外键关系：

#### 企业相关
- `demands.enterprise_id` → `enterprises.id`
- `orders.enterprise_id` → `enterprises.id`
- `invoices.enterprise_id` → `enterprises.id`

#### 工人相关
- `responses.worker_id` → `workers.id`
- `orders.worker_id` → `workers.id`
- `tax_records.worker_id` → `workers.id`
- `worker_auth_records.worker_id` → `workers.id`

#### 账户相关
- `accounts.user_id` → `enterprises.id` | `workers.id` (根据user_type)
- `account_flows.account_id` → `accounts.id`

#### 需求相关
- `demands.category_id` → `demand_categories.id`
- `responses.demand_id` → `demands.id`
- `orders.demand_id` → `demands.id`

#### 订单相关
- `payments.order_id` → `orders.id`
- `tax_records.order_id` → `orders.id`
- `reviews.order_id` → `orders.id`
- `disputes.order_id` → `orders.id`
- `account_flows.order_id` → `orders.id`

## 🔄 业务流程图

### 完整业务流程

```mermaid
graph TB
    Start([开始]) --> EnterpriseReg[企业注册]
    Start --> WorkerReg[工人注册]
    
    EnterpriseReg --> EnterpriseAudit{企业审核}
    EnterpriseAudit -->|通过| CreateEnterpriseAccount[创建企业账户]
    EnterpriseAudit -->|拒绝| EnterpriseReg
    
    WorkerReg --> WorkerAuth{实名认证}
    WorkerAuth -->|通过| CreateWorkerAccount[创建工人账户]
    WorkerAuth -->|拒绝| WorkerReg
    
    CreateEnterpriseAccount --> Recharge[企业充值]
    Recharge --> PublishDemand[发布需求]
    
    CreateWorkerAccount --> SearchDemand[搜索需求]
    SearchDemand --> ViewDemand[查看需求详情]
    ViewDemand --> Response[提交响应]
    
    PublishDemand --> DemandPublished[需求已发布]
    Response --> DemandPublished
    
    DemandPublished --> EnterpriseCheck{企业查看响应}
    EnterpriseCheck -->|确认工人| ConfirmWorker[确认工人]
    EnterpriseCheck -->|拒绝| Response
    
    ConfirmWorker --> CreateOrder[创建订单]
    CreateOrder --> FreezeAmount[冻结预付款]
    FreezeAmount --> WorkStart[工人开始工作]
    
    WorkStart --> WorkComplete[工人完成工作]
    WorkComplete --> SubmitCompletion[提交完成情况]
    
    SubmitCompletion --> EnterpriseVerify{企业验收}
    EnterpriseVerify -->|通过| PayOrder[企业确认支付]
    EnterpriseVerify -->|不通过| SubmitCompletion
    
    PayOrder --> DeductAccount[扣除企业账户]
    DeductAccount --> SettlementPool[进入结算池]
    
    SettlementPool --> AdminAudit[管理员审核]
    AdminAudit --> CalculateTax[计算个税]
    CalculateTax --> PayWorker[支付工人]
    PayWorker --> UpdateWorkerAccount[更新工人账户]
    
    UpdateWorkerAccount --> SendNotification[发送通知]
    
    PayOrder --> ApplyInvoice[企业申请发票]
    ApplyInvoice --> IssueInvoice[管理员开票]
    IssueInvoice --> SendInvoice[发送发票]
    
    SendNotification --> End([结束])
    SendInvoice --> End
```

### 订单状态流转

```mermaid
stateDiagram-v2
    [*] --> 进行中: 企业确认工人
    进行中 --> 待验收: 工人提交完成
    待验收 --> 进行中: 验收不通过
    待验收 --> 已完成: 企业验收通过
    待验收 --> 已完成: 7天自动确认
    已完成 --> 已结算: 管理员结算
    进行中 --> 申诉中: 发起申诉
    待验收 --> 申诉中: 发起申诉
    申诉中 --> 进行中: 申诉处理
    申诉中 --> 已完成: 申诉完成
    进行中 --> 已取消: 取消订单
    待验收 --> 已退款: 退款
    已结算 --> [*]
    已取消 --> [*]
    已退款 --> [*]
```

### 支付状态流转

```mermaid
stateDiagram-v2
    [*] --> 处理中: 发起支付
    处理中 --> 成功: 支付成功
    处理中 --> 失败: 支付失败
    失败 --> 处理中: 重试
    成功 --> 已退款: 申请退款
    成功 --> [*]
    已退款 --> [*]
    失败 --> [*]: 超过重试次数
```

## 📊 数据量级预估

### 预估增长趋势

| 表名 | 初期(1年) | 中期(3年) | 长期(5年) | 增长特点 |
|------|----------|----------|----------|---------|
| enterprises | 1,000 | 10,000 | 50,000 | 缓慢增长 |
| workers | 10,000 | 100,000 | 500,000 | 稳定增长 |
| demands | 50,000 | 500,000 | 2,000,000 | 快速增长 |
| responses | 200,000 | 2,000,000 | 8,000,000 | 快速增长 |
| orders | 100,000 | 1,000,000 | 5,000,000 | 快速增长 |
| payments | 300,000 | 3,000,000 | 15,000,000 | 快速增长 |
| account_flows | 500,000 | 5,000,000 | 25,000,000 | 快速增长 |
| messages | 1,000,000 | 10,000,000 | 50,000,000 | 快速增长 |

### 分表建议

**需要分表的表**（数据量大）：
- `orders` - 按月分表
- `payments` - 按月分表
- `account_flows` - 按月分表
- `messages` - 按月分表
- `operation_logs` - 按月分表

**示例分表SQL**：
```sql
-- 订单表按月分表
CREATE TABLE `orders_202401` LIKE `orders`;
CREATE TABLE `orders_202402` LIKE `orders`;
-- ...

-- 使用分区表（MySQL 8.0推荐）
CREATE TABLE `orders_partitioned` (
  -- 字段定义同orders表
) PARTITION BY RANGE (YEAR(created_at) * 100 + MONTH(created_at)) (
  PARTITION p202401 VALUES LESS THAN (202402),
  PARTITION p202402 VALUES LESS THAN (202403),
  -- ...
);
```

## 🔍 索引优化建议

### 高频查询场景索引

1. **需求搜索**:
   ```sql
   INDEX idx_status_city_published (status, city, published_at)
   INDEX idx_category_status_date (category_id, status, created_at)
   ```

2. **订单查询**:
   ```sql
   INDEX idx_enterprise_status (enterprise_id, status)
   INDEX idx_worker_status (worker_id, status)
   INDEX idx_status_settled (status, settled_at)
   ```

3. **支付查询**:
   ```sql
   INDEX idx_user_flow_type (user_id, user_type, flow_type)
   INDEX idx_status_paid (status, paid_at)
   ```

4. **消息查询**:
   ```sql
   INDEX idx_user_read_created (user_id, is_read, created_at)
   ```

## 📝 注意事项

1. **并发控制**:
   - accounts表使用乐观锁（version字段）
   - 关键业务使用数据库事务
   - 分布式环境使用Redis分布式锁

2. **数据一致性**:
   - 订单金额与支付记录保持一致
   - 账户余额与流水记录保持一致
   - 定期数据校验

3. **性能优化**:
   - 使用主从分离（读写分离）
   - 热点数据使用Redis缓存
   - 大表定期归档历史数据

4. **安全性**:
   - 敏感字段加密存储
   - 关键操作记录日志
   - 定期备份数据

---

**文档版本**: v1.0  
**更新日期**: 2025年  
**维护团队**: 数据库设计组
