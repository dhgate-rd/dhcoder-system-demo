/**
 * 用户类型枚举
 */
export enum UserType {
  ENTERPRISE = 'enterprise',
  WORKER = 'worker',
  ADMIN = 'admin',
}

/**
 * 企业状态枚举
 */
export enum EnterpriseStatus {
  PENDING = 0, // 待审核
  ACTIVE = 1, // 正常
  FROZEN = 2, // 已冻结
  REJECTED = 3, // 审核不通过
}

/**
 * 工人认证状态枚举
 */
export enum WorkerAuthStatus {
  NOT_AUTH = 0, // 未认证
  AUTHING = 1, // 认证中
  AUTHED = 2, // 已认证
  AUTH_FAILED = 3, // 认证失败
}

/**
 * 企业用户信息
 */
export interface Enterprise {
  id: number;
  name: string;
  tax_number: string;
  address?: string;
  contact_person?: string;
  contact_phone: string;
  status: EnterpriseStatus;
  created_at: string;
  updated_at: string;
}

/**
 * 工人用户信息
 */
export interface Worker {
  id: number;
  name: string;
  phone: string;
  id_card_no?: string;
  auth_status: WorkerAuthStatus;
  rating: number;
  completed_orders: number;
  status: number;
  created_at: string;
  updated_at: string;
}

/**
 * 登录请求参数
 */
export interface LoginParams {
  account: string;
  password: string;
  user_type: UserType;
}

/**
 * 登录响应数据
 */
export interface LoginResponse {
  token: string;
  refresh_token: string;
  expires_in: number;
  user: Enterprise | Worker;
}

/**
 * 企业注册参数
 */
export interface EnterpriseRegisterParams {
  name: string;
  tax_number: string;
  password: string;
  contact_person: string;
  contact_phone: string;
  address?: string;
}

/**
 * 工人注册参数
 */
export interface WorkerRegisterParams {
  name: string;
  phone: string;
  password: string;
  id_card_no: string;
  sms_code: string;
}
