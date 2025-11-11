/**
 * 用工薪酬系统 - 管理端类型定义
 */

// 导出所有类型模块
export * from './api';
export * from './order';
export * from './invoice';
export * from './settlement';
export * from './report';
export * from './settings';

// ============ 用户相关 ============

/**
 * 管理员信息
 */
export interface Admin {
  id: number;
  username: string;
  name: string;
  role: AdminRole;
  phone?: string;
  email?: string;
  avatar?: string;
  status: 1 | 2; // 1-正常, 2-已冻结
  createdAt: string;
  updatedAt: string;
}

/**
 * 管理员角色
 */
export enum AdminRole {
  SUPER_ADMIN = 'super_admin', // 超级管理员
  BUSINESS_ADMIN = 'business_admin', // 业务管理员
  FINANCE_ADMIN = 'finance_admin', // 财务管理员
  CUSTOMER_SERVICE = 'customer_service', // 客服人员
}

/**
 * 企业信息
 */
export interface Enterprise {
  id: number;
  name: string;
  taxNumber: string;
  address?: string;
  contactPerson?: string;
  contactPhone: string;
  status: 0 | 1 | 2 | 3; // 0-待审核, 1-正常, 2-已冻结, 3-审核不通过
  createdAt: string;
  updatedAt: string;
}

/**
 * 工人信息
 */
export interface Worker {
  id: number;
  name: string;
  phone: string;
  idCardNo?: string; // 脱敏显示
  authStatus: 0 | 1 | 2 | 3; // 0-未认证, 1-认证中, 2-已认证, 3-认证失败
  rating: number; // 综合评分
  completedOrders: number; // 累计完成订单数
  totalIncome: number; // 累计收入
  status: 1 | 2; // 1-正常, 2-已冻结
  createdAt: string;
  updatedAt: string;
}

// ============ 业务相关 ============

/**
 * 需求状态
 */
export enum DemandStatus {
  DRAFT = 0, // 草稿
  PENDING = 1, // 待响应
  HAS_RESPONSE = 2, // 有响应
  CONFIRMED = 3, // 已确认
  IN_PROGRESS = 4, // 进行中
  COMPLETED = 5, // 已完成
  PAID = 6, // 已支付
  CANCELLED = 7, // 已取消
}

/**
 * 需求信息
 */
export interface Demand {
  id: number;
  enterpriseId: number;
  enterpriseName?: string;
  title: string;
  description?: string;
  category?: string;
  address: string;
  lat?: number;
  lon?: number;
  workerCount: number;
  budget: number;
  workDays: number;
  requiredDate: string;
  status: DemandStatus;
  responseCount?: number; // 响应数量
  createdAt: string;
  updatedAt: string;
}

/**
 * 响应信息
 */
export interface Response {
  id: number;
  demandId: number;
  workerId: number;
  workerName?: string;
  quotedPrice: number;
  estimatedCompletion: string;
  advantages?: string;
  status: 1 | 2 | 3 | 4; // 1-待确认, 2-已确认, 3-已拒绝, 4-已撤回
  createdAt: string;
  updatedAt: string;
}

/**
 * 订单状态
 */
export enum OrderStatus {
  IN_PROGRESS = 1, // 进行中
  PENDING_ACCEPTANCE = 2, // 待验收
  COMPLETED = 3, // 已完成
  SETTLED = 4, // 已结算
  APPEALING = 5, // 申诉中
  CANCELLED = 6, // 已取消
}

/**
 * 订单信息
 */
export interface Order {
  id: number;
  demandId: number;
  workerId: number;
  workerName?: string;
  enterpriseId: number;
  enterpriseName?: string;
  orderAmount: number; // 订单总金额
  serviceFee: number; // 平台服务费
  totalAmount: number; // 支付总额
  status: OrderStatus;
  workStartTime?: string;
  workEndTime?: string;
  completionRemark?: string;
  completionAttachments?: string[];
  createdAt: string;
  updatedAt: string;
}

// ============ 支付与财务 ============

/**
 * 支付流水类型
 */
export enum PaymentFlowType {
  RECHARGE = 1, // 充值
  PAY = 2, // 支付
  REFUND = 3, // 退款
  SETTLE = 4, // 结算
  WITHDRAW = 5, // 提现
}

/**
 * 支付记录
 */
export interface Payment {
  id: number;
  orderId?: number;
  userId: number;
  userType: 1 | 2 | 3; // 1-企业, 2-工人, 3-平台
  paymentNo: string;
  thirdPartyNo?: string;
  flowType: PaymentFlowType;
  amount: number;
  tax?: number;
  actualAmount: number;
  paymentMethod?: 1 | 2 | 3; // 1-在线支付, 2-对公转账, 3-余额
  status: 0 | 1 | 2; // 0-处理中, 1-成功, 2-失败
  paidAt?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * 结算信息
 */
export interface Settlement {
  id: number;
  orderId: number;
  workerId: number;
  workerName: string;
  idCardNo: string; // 脱敏
  grossAmount: number; // 应发工资
  tax: number; // 个人所得税
  netAmount: number; // 实发工资
  status: 0 | 1 | 2; // 0-待结算, 1-已结算, 2-结算失败
  settledAt?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * 发票状态
 */
export enum InvoiceStatus {
  PENDING_REVIEW = 0, // 待审核
  PENDING_ISSUE = 1, // 待开票
  ISSUED = 2, // 已开票
  CANCELLED = 3, // 已作废
  REVIEW_REJECTED = 4, // 审核不通过
}

/**
 * 发票信息
 */
export interface Invoice {
  id: number;
  enterpriseId: number;
  enterpriseName?: string;
  invoiceNo?: string;
  amount: number;
  taxRate: number;
  taxAmount: number;
  totalAmount: number;
  type: 1 | 2; // 1-普票, 2-专票
  content: string;
  status: InvoiceStatus;
  issuedAt?: string;
  createdAt: string;
}

// ============ 统计报表 ============

/**
 * Dashboard统计数据
 */
export interface DashboardStats {
  todayDemands: number; // 今日新增需求
  todayOrders: number; // 今日成交订单
  todayRevenue: number; // 今日交易金额
  activeWorkers: number; // 活跃工人数
  totalEnterprises: number; // 企业总数
  totalWorkers: number; // 工人总数
  pendingSettlements: number; // 待结算订单
  pendingInvoices: number; // 待开票数量
}

/**
 * 需求统计
 */
export interface DemandStatistics {
  totalDemands: number;
  newDemands: number;
  completedDemands: number;
  cancelledDemands: number;
  avgCompletionTime: number; // 平均完成时间（小时）
  completionRate: number; // 完成率（百分比）
  hotCategories: { category: string; count: number }[];
}

/**
 * 工人薪酬统计
 */
export interface WorkerSalaryStats {
  workerId: number;
  workerName: string;
  idCardNo: string;
  phone: string;
  orderCount: number; // 订单数
  workDays: number; // 工作天数
  grossSalary: number; // 应发工资
  tax: number; // 个人所得税
  netSalary: number; // 实发工资
  yearlyIncome: number; // 年度累计收入
  yearlyTax: number; // 年度累计个税
}

/**
 * 趋势数据点
 */
export interface TrendDataPoint {
  date: string;
  value: number;
}

// ============ 表单与查询 ============

/**
 * 分页查询参数
 */
export interface PaginationParams {
  page: number;
  limit: number;
}

/**
 * 需求查询参数
 */
export interface DemandQueryParams extends PaginationParams {
  keyword?: string;
  status?: DemandStatus;
  category?: string;
  enterpriseId?: number;
  startDate?: string;
  endDate?: string;
}

/**
 * 订单查询参数
 */
export interface OrderQueryParams extends PaginationParams {
  keyword?: string;
  status?: OrderStatus;
  enterpriseId?: number;
  workerId?: number;
  startDate?: string;
  endDate?: string;
}

/**
 * 结算查询参数
 */
export interface SettlementQueryParams extends PaginationParams {
  keyword?: string;
  status?: 0 | 1 | 2;
  workerId?: number;
  startDate?: string;
  endDate?: string;
}

/**
 * 发票查询参数
 */
export interface InvoiceQueryParams extends PaginationParams {
  keyword?: string;
  status?: InvoiceStatus;
  enterpriseId?: number;
  startDate?: string;
  endDate?: string;
}

/**
 * 企业查询参数
 */
export interface EnterpriseQueryParams extends PaginationParams {
  keyword?: string;
  status?: 0 | 1 | 2 | 3; // 0-待审核, 1-正常, 2-已冻结, 3-审核不通过
  startDate?: string;
  endDate?: string;
}

/**
 * 工人查询参数
 */
export interface WorkerQueryParams extends PaginationParams {
  keyword?: string;
  authStatus?: 0 | 1 | 2 | 3;
  status?: 1 | 2;
  startDate?: string;
  endDate?: string;
}

/**
 * 工人薪酬查询参数
 */
export interface WorkerSalaryQueryParams {
  month: string; // 格式: YYYY-MM
  workerId?: number;
  keyword?: string;
}

// ============ 操作表单 ============

/**
 * 登录表单
 */
export interface LoginForm {
  username: string;
  password: string;
  remember?: boolean;
}

/**
 * 结算表单
 */
export interface SettlementForm {
  orderIds: number[];
  remark?: string;
}

/**
 * 发票审核表单
 */
export interface InvoiceReviewForm {
  id: number;
  status: InvoiceStatus;
  remark?: string;
}

// ============ API响应 ============

/**
 * API统一响应格式
 */
export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data: T;
}

/**
 * 分页响应
 */
export interface PaginationResponse<T = any> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}
