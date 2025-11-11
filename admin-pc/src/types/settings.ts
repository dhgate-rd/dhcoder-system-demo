/**
 * 系统设置相关类型定义
 */

/**
 * 系统配置项
 */
export interface SystemConfig {
  id: number;
  key: string;
  value: string;
  description: string;
  category: ConfigCategory;
  updatedAt: string;
  updatedBy?: string;
}

/**
 * 配置分类
 */
export enum ConfigCategory {
  BASIC = 'basic', // 基础设置
  PAYMENT = 'payment', // 支付设置
  TAX = 'tax', // 税务设置
  NOTIFICATION = 'notification', // 通知设置
  SECURITY = 'security', // 安全设置
}

/**
 * 基础设置
 */
export interface BasicSettings {
  platformName: string; // 平台名称
  platformLogo: string; // 平台Logo
  contactPhone: string; // 联系电话
  contactEmail: string; // 联系邮箱
  serviceFeeRate: number; // 服务费率（百分比）
  minRechargeAmount: number; // 最低充值金额
  autoConfirmDays: number; // 自动确认天数
}

/**
 * 支付设置
 */
export interface PaymentSettings {
  alipayEnabled: boolean; // 支付宝是否启用
  alipayAppId: string; // 支付宝AppId
  wechatEnabled: boolean; // 微信支付是否启用
  wechatMchId: string; // 微信商户号
  bankTransferEnabled: boolean; // 对公转账是否启用
  settlementCycle: number; // 结算周期（天）
}

/**
 * 税务设置
 */
export interface TaxSettings {
  taxEnabled: boolean; // 是否启用自动扣税
  taxThreshold: number; // 起征点
  specialDeductions: SpecialDeduction[]; // 专项附加扣除
  taxReportingEnabled: boolean; // 是否自动申报
}

/**
 * 专项附加扣除
 */
export interface SpecialDeduction {
  type: string; // 扣除类型
  name: string; // 扣除名称
  amount: number; // 扣除金额
  enabled: boolean; // 是否启用
}

/**
 * 通知设置
 */
export interface NotificationSettings {
  smsEnabled: boolean; // 短信通知是否启用
  smsProvider: 'aliyun' | 'tencent'; // 短信服务商
  emailEnabled: boolean; // 邮件通知是否启用
  emailHost: string; // 邮件服务器
  pushEnabled: boolean; // 推送通知是否启用
  notificationRules: NotificationRule[]; // 通知规则
}

/**
 * 通知规则
 */
export interface NotificationRule {
  event: string; // 事件类型
  name: string; // 规则名称
  channels: ('sms' | 'email' | 'push' | 'site')[]; // 通知渠道
  enabled: boolean; // 是否启用
}

/**
 * 安全设置
 */
export interface SecuritySettings {
  passwordMinLength: number; // 密码最小长度
  passwordRequireSpecial: boolean; // 是否需要特殊字符
  loginMaxAttempts: number; // 最大登录尝试次数
  lockoutDuration: number; // 锁定时长（分钟）
  sessionTimeout: number; // 会话超时时间（分钟）
  twoFactorEnabled: boolean; // 是否启用双因素认证
  ipWhitelist: string[]; // IP白名单
}

/**
 * 操作日志
 */
export interface OperationLog {
  id: number;
  adminId: number;
  adminName: string;
  action: string; // 操作类型
  module: string; // 模块名称
  description: string; // 操作描述
  ip: string; // IP地址
  userAgent: string; // 用户代理
  createdAt: string;
}

/**
 * 操作日志查询参数
 */
export interface OperationLogParams {
  page: number;
  limit: number;
  adminId?: number;
  action?: string;
  module?: string;
  startDate?: string;
  endDate?: string;
}

/**
 * 角色权限
 */
export interface Role {
  id: number;
  name: string;
  code: string;
  description: string;
  permissions: Permission[];
  createdAt: string;
  updatedAt: string;
}

/**
 * 权限
 */
export interface Permission {
  id: number;
  name: string;
  code: string;
  module: string;
  description: string;
}

/**
 * 系统参数更新表单
 */
export interface UpdateSystemConfigForm {
  key: string;
  value: string;
}

/**
 * 批量更新配置表单
 */
export interface BatchUpdateConfigForm {
  category: ConfigCategory;
  configs: Record<string, any>;
}
