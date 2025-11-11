# 报表导出与系统设置模块说明

## 概述

本文档说明了用工薪酬系统管理端的报表导出和系统设置模块的功能和使用方法。

## 目录结构

```
src/
├── app/
│   └── dashboard/
│       ├── reports/
│       │   ├── worker-salary/      # 工人薪酬报表
│       │   │   ├── page.tsx
│       │   │   └── page.module.css
│       │   └── finance/            # 财务报表
│       │       ├── page.tsx
│       │       └── page.module.css
│       └── settings/               # 系统设置
│           ├── page.tsx
│           └── page.module.css
├── types/
│   ├── report.ts                   # 报表相关类型
│   └── settings.ts                 # 设置相关类型
└── lib/
    └── utils.ts                    # 工具函数库
```

## 一、工人薪酬报表

### 1.1 功能说明

工人薪酬报表模块用于统计和导出每月工人的薪酬数据。

**主要功能：**
- 按月份查询工人薪酬数据
- 显示应发工资、个人所得税、实发工资等详细信息
- 支持关键词搜索（工人姓名或手机号）
- 提供统计数据卡片展示
- 支持导出为 Excel、CSV、PDF 格式

### 1.2 页面路由

```
/dashboard/reports/worker-salary
```

### 1.3 API 接口

#### 获取工人薪酬报表

```typescript
GET /api/reports/worker-salary

// 请求参数
interface Params {
  month: string;        // 格式: YYYY-MM
  workerId?: number;    // 可选：指定工人ID
  keyword?: string;     // 可选：搜索关键词
}

// 响应数据
interface Response {
  code: 0;
  message: 'Success';
  data: {
    items: WorkerSalaryReportItem[];
  };
}
```

#### 导出工人薪酬报表

```typescript
POST /api/reports/export

// 请求体
{
  type: 'worker-salary',
  format: 'excel' | 'csv' | 'pdf',
  params: {
    month: string;
    workerId?: number;
    keyword?: string;
  }
}

// 响应：文件流（Blob）
```

### 1.4 数据结构

```typescript
interface WorkerSalaryReportItem {
  workerId: number;           // 工人ID
  workerName: string;         // 工人姓名
  idCardNo: string;           // 身份证号（脱敏）
  phone: string;              // 手机号
  orderCount: number;         // 本月订单数
  workDays: number;           // 本月工作天数
  grossSalary: number;        // 应发工资
  tax: number;                // 个人所得税
  netSalary: number;          // 实发工资
  yearlyIncome: number;       // 年度累计收入
  yearlyTax: number;          // 年度累计个税
}
```

## 二、财务报表

### 2.1 功能说明

财务报表模块用于统计和分析平台的财务数据。

**主要功能：**
- 按日期范围查询财务数据
- 支持按天/周/月维度统计
- 显示收入、支出、利润等核心指标
- 提供多种趋势图表展示（收入、订单、利润）
- 支持导出为 Excel、CSV、PDF 格式

### 2.2 页面路由

```
/dashboard/reports/finance
```

### 2.3 API 接口

#### 获取财务报表

```typescript
GET /api/reports/finance

// 请求参数
interface Params {
  startDate: string;              // 开始日期 YYYY-MM-DD
  endDate: string;                // 结束日期 YYYY-MM-DD
  dimension?: 'day' | 'week' | 'month';  // 统计维度
}

// 响应数据
interface Response {
  code: 0;
  message: 'Success';
  data: FinanceReportData;
}
```

#### 导出财务报表

```typescript
POST /api/reports/export

// 请求体
{
  type: 'finance',
  format: 'excel' | 'csv' | 'pdf',
  params: {
    startDate: string;
    endDate: string;
    dimension?: string;
  }
}

// 响应：文件流（Blob）
```

### 2.4 数据结构

```typescript
interface FinanceReportData {
  // 收入统计
  totalRevenue: number;         // 总收入
  serviceRevenue: number;       // 服务费收入
  
  // 支出统计
  totalExpense: number;         // 总支出
  workerSalary: number;         // 工人薪酬支出
  taxExpense: number;           // 税费支出
  
  // 利润统计
  grossProfit: number;          // 毛利润
  netProfit: number;            // 净利润
  profitMargin: number;         // 利润率（百分比）
  
  // 订单统计
  totalOrders: number;          // 总订单数
  completedOrders: number;      // 已完成订单数
  averageOrderAmount: number;   // 平均订单金额
  
  // 趋势数据
  revenueTrend: TrendDataPoint[];  // 收入趋势
  orderTrend: TrendDataPoint[];    // 订单趋势
  profitTrend: TrendDataPoint[];   // 利润趋势
}

interface TrendDataPoint {
  date: string;      // 日期
  value: number;     // 值
  label?: string;    // 可选标签
}
```

## 三、系统设置

### 3.1 功能说明

系统设置模块用于配置平台的各项参数。

**主要设置项：**
1. **基础设置**：平台名称、Logo、联系方式、服务费率等
2. **支付设置**：支付宝、微信支付、对公转账配置
3. **税务设置**：自动扣税、起征点、专项扣除配置
4. **通知设置**：短信、邮件、推送通知配置
5. **安全设置**：密码策略、登录限制、双因素认证等
6. **操作日志**：查看系统操作记录

### 3.2 页面路由

```
/dashboard/settings
```

### 3.3 API 接口

#### 基础设置

```typescript
// 获取基础设置
GET /api/settings/basic

// 保存基础设置
POST /api/settings/basic
{
  platformName: string;
  platformLogo: string;
  contactPhone: string;
  contactEmail: string;
  serviceFeeRate: number;
  minRechargeAmount: number;
  autoConfirmDays: number;
}
```

#### 支付设置

```typescript
// 获取支付设置
GET /api/settings/payment

// 保存支付设置
POST /api/settings/payment
{
  alipayEnabled: boolean;
  alipayAppId: string;
  wechatEnabled: boolean;
  wechatMchId: string;
  bankTransferEnabled: boolean;
  settlementCycle: number;
}
```

#### 税务设置

```typescript
// 获取税务设置
GET /api/settings/tax

// 保存税务设置
POST /api/settings/tax
{
  taxEnabled: boolean;
  taxThreshold: number;
  specialDeductions: SpecialDeduction[];
  taxReportingEnabled: boolean;
}
```

#### 通知设置

```typescript
// 获取通知设置
GET /api/settings/notification

// 保存通知设置
POST /api/settings/notification
{
  smsEnabled: boolean;
  smsProvider: 'aliyun' | 'tencent';
  emailEnabled: boolean;
  emailHost: string;
  pushEnabled: boolean;
  notificationRules: NotificationRule[];
}
```

#### 安全设置

```typescript
// 获取安全设置
GET /api/settings/security

// 保存安全设置
POST /api/settings/security
{
  passwordMinLength: number;
  passwordRequireSpecial: boolean;
  loginMaxAttempts: number;
  lockoutDuration: number;
  sessionTimeout: number;
  twoFactorEnabled: boolean;
  ipWhitelist: string[];
}
```

#### 操作日志

```typescript
// 获取操作日志
GET /api/settings/logs

// 请求参数
interface Params {
  page: number;
  limit: number;
  adminId?: number;
  action?: string;
  module?: string;
  startDate?: string;
  endDate?: string;
}

// 响应数据
interface Response {
  items: OperationLog[];
  total: number;
}
```

### 3.4 数据结构

详见 `src/types/settings.ts` 文件。

## 四、使用示例

### 4.1 查询工人薪酬报表

```typescript
import { useState, useEffect } from 'react';
import api from '@/lib/api';
import type { WorkerSalaryReportItem } from '@/types';

function WorkerSalaryReport() {
  const [data, setData] = useState<WorkerSalaryReportItem[]>([]);
  const [month, setMonth] = useState('2024-01');

  const loadData = async () => {
    const response = await api.get('/reports/worker-salary', {
      params: { month },
    });
    setData(response.data.items);
  };

  useEffect(() => {
    loadData();
  }, [month]);

  return (
    <div>
      {/* 渲染报表 */}
    </div>
  );
}
```

### 4.2 导出财务报表

```typescript
import api from '@/lib/api';
import { downloadFile } from '@/lib/utils';

async function exportFinanceReport() {
  const response = await api.post(
    '/reports/export',
    {
      type: 'finance',
      format: 'excel',
      params: {
        startDate: '2024-01-01',
        endDate: '2024-01-31',
      },
    },
    {
      responseType: 'blob',
    }
  );

  downloadFile(response.data, '财务报表_2024-01.xlsx');
}
```

### 4.3 更新系统设置

```typescript
import api from '@/lib/api';
import { Message } from '@arco-design/web-react';

async function updateBasicSettings(values: any) {
  try {
    await api.post('/settings/basic', values);
    Message.success('设置保存成功');
  } catch (error) {
    Message.error('设置保存失败');
  }
}
```

## 五、工具函数

### 5.1 格式化函数

```typescript
import { formatCurrency, formatDate, maskPhone, maskIdCard } from '@/lib/utils';

// 格式化金额
formatCurrency(12345.67);  // "¥12,345.67"

// 格式化日期
formatDate('2024-01-01T12:00:00Z');  // "2024-01-01 12:00:00"
formatDate('2024-01-01', 'YYYY年MM月DD日');  // "2025年01月01日"

// 手机号脱敏
maskPhone('13800138000');  // "138****8000"

// 身份证号脱敏
maskIdCard('110101199001011234');  // "110101********1234"
```

### 5.2 验证函数

```typescript
import { isValidPhone, isValidEmail, isValidIdCard } from '@/lib/utils';

// 验证手机号
isValidPhone('13800138000');  // true
isValidPhone('12345678901');  // false

// 验证邮箱
isValidEmail('test@example.com');  // true
isValidEmail('invalid-email');     // false

// 验证身份证号
isValidIdCard('110101199001011234');  // true
```

### 5.3 其他工具函数

```typescript
import { 
  debounce, 
  throttle, 
  copyToClipboard, 
  toPercent,
  sleep 
} from '@/lib/utils';

// 防抖
const debouncedSearch = debounce((keyword: string) => {
  console.log('搜索:', keyword);
}, 300);

// 节流
const throttledScroll = throttle(() => {
  console.log('滚动事件');
}, 1000);

// 复制到剪贴板
await copyToClipboard('要复制的内容');

// 计算百分比
toPercent(25, 100);  // "25.00%"

// 延迟执行
await sleep(1000);  // 延迟1秒
```

## 六、注意事项

1. **权限控制**：所有设置页面需要超级管理员或相应权限才能访问
2. **数据校验**：前端需要对用户输入进行充分的校验
3. **错误处理**：需要妥善处理API调用失败的情况
4. **性能优化**：
   - 大数据量报表使用分页或虚拟滚动
   - 图表数据懒加载
   - 合理使用缓存
5. **安全性**：
   - 敏感配置信息加密传输
   - 操作日志记录
   - 防止XSS和CSRF攻击

## 七、后续优化

1. **报表增强**：
   - 添加更多维度的统计分析
   - 支持自定义报表模板
   - 添加数据对比功能（同比、环比）

2. **导出优化**：
   - 支持大文件异步导出
   - 添加导出进度提示
   - 支持定时导出任务

3. **设置扩展**：
   - 添加工作流配置
   - 添加模板管理
   - 添加数据字典管理

4. **用户体验**：
   - 添加操作引导
   - 优化加载状态
   - 添加快捷键支持

## 八、问题排查

### 8.1 报表数据不显示

1. 检查API接口是否正常返回
2. 检查日期参数格式是否正确
3. 查看控制台是否有错误信息

### 8.2 导出功能失败

1. 检查后端是否支持相应的导出格式
2. 检查浏览器是否允许下载
3. 确认数据量是否超过限制

### 8.3 设置保存失败

1. 检查表单验证是否通过
2. 确认是否有相应的权限
3. 查看网络请求状态

## 九、联系支持

如有问题，请联系：
- 技术支持：tech@example.com
- 文档反馈：docs@example.com
