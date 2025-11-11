/**
 * 结算相关类型定义
 */

/**
 * 结算状态枚举
 */
export enum SettlementStatus {
  PENDING = 0, // 待结算
  PROCESSING = 1, // 结算中
  SUCCESS = 2, // 结算成功
  FAILED = 3, // 结算失败
}

/**
 * 结算状态文本映射
 */
export const SettlementStatusText: Record<SettlementStatus, string> = {
  [SettlementStatus.PENDING]: '待结算',
  [SettlementStatus.PROCESSING]: '结算中',
  [SettlementStatus.SUCCESS]: '结算成功',
  [SettlementStatus.FAILED]: '结算失败',
};

/**
 * 结算状态颜色映射
 */
export const SettlementStatusColor: Record<SettlementStatus, string> = {
  [SettlementStatus.PENDING]: 'orange',
  [SettlementStatus.PROCESSING]: 'blue',
  [SettlementStatus.SUCCESS]: 'green',
  [SettlementStatus.FAILED]: 'red',
};

/**
 * 个税税率表
 */
export interface TaxBracket {
  level: number; // 级数
  min: number; // 最小累计应纳税所得额
  max: number | null; // 最大累计应纳税所得额
  rate: number; // 税率 (%)
  deduction: number; // 速算扣除数
}

/**
 * 个税税率表数据
 */
export const TAX_BRACKETS: TaxBracket[] = [
  { level: 1, min: 0, max: 36000, rate: 3, deduction: 0 },
  { level: 2, min: 36000, max: 144000, rate: 10, deduction: 2520 },
  { level: 3, min: 144000, max: 300000, rate: 20, deduction: 16920 },
  { level: 4, min: 300000, max: 420000, rate: 25, deduction: 31920 },
  { level: 5, min: 420000, max: 660000, rate: 30, deduction: 52920 },
  { level: 6, min: 660000, max: 960000, rate: 35, deduction: 85920 },
  { level: 7, min: 960000, max: null, rate: 45, deduction: 181920 },
];

/**
 * 结算记录接口
 */
export interface Settlement {
  id: number;
  order_id: number;
  worker_id: number;
  gross_amount: number; // 应发工资
  tax_amount: number; // 个人所得税
  net_amount: number; // 实发工资
  status: SettlementStatus;
  settlement_account: string; // 结算账户 (银行卡/支付宝)
  payment_no?: string; // 支付流水号
  failed_reason?: string; // 失败原因
  retry_count: number; // 重试次数
  created_at: string;
  settled_at?: string;
  
  // 关联信息
  order?: {
    id: number;
    demand_id: number;
    demand_title: string;
  };
  worker?: {
    id: number;
    name: string;
    phone: string;
    id_card_no: string;
  };
  
  // 税务信息
  cumulative_income?: number; // 累计收入
  cumulative_tax?: number; // 累计个税
}

/**
 * 结算查询参数
 */
export interface SettlementQueryParams {
  page?: number;
  limit?: number;
  status?: SettlementStatus;
  worker_name?: string;
  start_date?: string;
  end_date?: string;
  keyword?: string;
}

/**
 * 批量结算参数
 */
export interface BatchSettlementParams {
  settlement_ids: number[];
}

/**
 * 结算详情
 */
export interface SettlementDetail extends Settlement {
  tax_calculation: TaxCalculation;
}

/**
 * 个税计算详情
 */
export interface TaxCalculation {
  gross_amount: number; // 应发工资
  basic_deduction: number; // 基本减除费用 (5000/月)
  special_deduction: number; // 专项扣除 (三险一金)
  additional_deduction: number; // 专项附加扣除
  taxable_income: number; // 应纳税所得额
  applicable_rate: number; // 适用税率
  quick_deduction: number; // 速算扣除数
  tax_amount: number; // 应纳税额
  net_amount: number; // 实发工资
}

/**
 * 专项附加扣除类型
 */
export enum AdditionalDeductionType {
  CHILDREN_EDUCATION = 1, // 子女教育
  CONTINUING_EDUCATION = 2, // 继续教育
  SERIOUS_ILLNESS = 3, // 大病医疗
  HOUSING_LOAN = 4, // 住房贷款利息
  HOUSING_RENT = 5, // 住房租金
  ELDERLY_CARE = 6, // 赡养老人
}

/**
 * 专项附加扣除
 */
export interface AdditionalDeduction {
  type: AdditionalDeductionType;
  amount: number;
}

/**
 * 结算统计
 */
export interface SettlementStatistics {
  total: number;
  pending: number;
  processing: number;
  success: number;
  failed: number;
  total_gross_amount: number;
  total_tax_amount: number;
  total_net_amount: number;
}

/**
 * 月度薪酬报表
 */
export interface MonthlySalaryReport {
  worker_id: number;
  worker_name: string;
  id_card_no: string;
  phone: string;
  order_count: number; // 本月订单数
  work_days: number; // 本月工作天数
  gross_amount: number; // 应发工资
  tax_amount: number; // 个人所得税
  net_amount: number; // 实发工资
  cumulative_income: number; // 累计收入
  cumulative_tax: number; // 累计个税
}

/**
 * 月度薪酬报表查询参数
 */
export interface MonthlySalaryReportParams {
  year: number;
  month: number;
  worker_name?: string;
}
