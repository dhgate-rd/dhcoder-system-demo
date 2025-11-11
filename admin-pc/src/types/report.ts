/**
 * 报表相关类型定义
 */

/**
 * 工人薪酬报表项
 */
export interface WorkerSalaryReportItem {
  workerId: number;
  workerName: string;
  idCardNo: string; // 脱敏显示
  phone: string;
  orderCount: number; // 本月订单数
  workDays: number; // 本月工作天数
  grossSalary: number; // 应发工资
  tax: number; // 个人所得税
  netSalary: number; // 实发工资
  yearlyIncome: number; // 年度累计收入
  yearlyTax: number; // 年度累计个税
}

/**
 * 工人薪酬报表查询参数
 */
export interface WorkerSalaryReportParams {
  month: string; // 格式: YYYY-MM
  workerId?: number;
  keyword?: string; // 搜索工人姓名或手机号
}

/**
 * 财务报表统计数据
 */
export interface FinanceReportData {
  // 收入统计
  totalRevenue: number; // 总收入
  serviceRevenue: number; // 服务费收入
  // 支出统计
  totalExpense: number; // 总支出
  workerSalary: number; // 工人薪酬支出
  taxExpense: number; // 税费支出
  // 利润统计
  grossProfit: number; // 毛利润
  netProfit: number; // 净利润
  profitMargin: number; // 利润率（百分比）
  // 订单统计
  totalOrders: number; // 总订单数
  completedOrders: number; // 已完成订单数
  averageOrderAmount: number; // 平均订单金额
  // 趋势数据
  revenueTrend: TrendDataPoint[]; // 收入趋势
  orderTrend: TrendDataPoint[]; // 订单趋势
  profitTrend: TrendDataPoint[]; // 利润趋势
}

/**
 * 财务报表查询参数
 */
export interface FinanceReportParams {
  startDate: string; // 开始日期 YYYY-MM-DD
  endDate: string; // 结束日期 YYYY-MM-DD
  dimension?: 'day' | 'week' | 'month'; // 统计维度
}

/**
 * 趋势数据点
 */
export interface TrendDataPoint {
  date: string;
  value: number;
  label?: string;
}

/**
 * 报表导出格式
 */
export type ExportFormat = 'excel' | 'csv' | 'pdf';

/**
 * 报表导出参数
 */
export interface ExportReportParams {
  type: 'worker-salary' | 'finance';
  format: ExportFormat;
  params: WorkerSalaryReportParams | FinanceReportParams;
}

/**
 * 企业用工统计
 */
export interface EnterpriseUsageStats {
  enterpriseId: number;
  enterpriseName: string;
  totalDemands: number; // 总需求数
  completedDemands: number; // 完成需求数
  totalWorkers: number; // 用工总人数
  totalExpense: number; // 总支出
  averageSatisfaction: number; // 平均满意度
}

/**
 * 工人收入统计
 */
export interface WorkerIncomeStats {
  workerId: number;
  workerName: string;
  totalOrders: number; // 总订单数
  completedOrders: number; // 完成订单数
  totalIncome: number; // 总收入
  averageRating: number; // 平均评分
  repeatRate: number; // 复用率（百分比）
}

/**
 * 分类统计
 */
export interface CategoryStats {
  category: string;
  count: number;
  amount: number;
  percentage: number; // 占比（百分比）
}
