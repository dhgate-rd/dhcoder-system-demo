/**
 * 发票相关类型定义
 */

/**
 * 发票类型枚举
 */
export enum InvoiceType {
  NORMAL = 1, // 普通发票
  SPECIAL = 2, // 专用发票
}

/**
 * 发票类型文本映射
 */
export const InvoiceTypeText: Record<InvoiceType, string> = {
  [InvoiceType.NORMAL]: '增值税普通发票',
  [InvoiceType.SPECIAL]: '增值税专用发票',
};

/**
 * 发票状态枚举
 */
export enum InvoiceStatus {
  PENDING = 0, // 待审核
  APPROVED = 1, // 待开票
  ISSUED = 2, // 已开票
  VOIDED = 3, // 已作废
  REJECTED = 4, // 审核不通过
}

/**
 * 发票状态文本映射
 */
export const InvoiceStatusText: Record<InvoiceStatus, string> = {
  [InvoiceStatus.PENDING]: '待审核',
  [InvoiceStatus.APPROVED]: '待开票',
  [InvoiceStatus.ISSUED]: '已开票',
  [InvoiceStatus.VOIDED]: '已作废',
  [InvoiceStatus.REJECTED]: '审核不通过',
};

/**
 * 发票状态颜色映射
 */
export const InvoiceStatusColor: Record<InvoiceStatus, string> = {
  [InvoiceStatus.PENDING]: 'orange',
  [InvoiceStatus.APPROVED]: 'blue',
  [InvoiceStatus.ISSUED]: 'green',
  [InvoiceStatus.VOIDED]: 'gray',
  [InvoiceStatus.REJECTED]: 'red',
};

/**
 * 发票接口
 */
export interface Invoice {
  id: number;
  enterprise_id: number;
  invoice_no?: string; // 发票号码
  amount: number; // 发票金额
  tax_rate: number; // 税率
  tax_amount: number; // 税额
  total_amount: number; // 价税合计
  type: InvoiceType;
  content: string; // 发票内容
  status: InvoiceStatus;
  created_at: string;
  issued_at?: string;
  
  // 关联信息
  enterprise?: {
    id: number;
    name: string;
    tax_number: string;
    address: string;
    contact_phone: string;
  };
  
  // 审核信息
  review_remark?: string;
  reviewer?: string;
  reviewed_at?: string;
}

/**
 * 发票查询参数
 */
export interface InvoiceQueryParams {
  page?: number;
  limit?: number;
  status?: InvoiceStatus;
  type?: InvoiceType;
  enterprise_name?: string;
  start_date?: string;
  end_date?: string;
  keyword?: string;
}

/**
 * 发票申请参数
 */
export interface InvoiceApplyParams {
  enterprise_id: number;
  amount: number;
  tax_rate: number;
  type: InvoiceType;
  content?: string;
}

/**
 * 发票审核参数
 */
export interface InvoiceReviewParams {
  invoice_id: number;
  approved: boolean;
  remark?: string;
}

/**
 * 发票开具参数
 */
export interface InvoiceIssueParams {
  invoice_id: number;
  invoice_no: string;
}

/**
 * 发票统计
 */
export interface InvoiceStatistics {
  total: number;
  pending: number;
  approved: number;
  issued: number;
  rejected: number;
  total_amount: number;
}
