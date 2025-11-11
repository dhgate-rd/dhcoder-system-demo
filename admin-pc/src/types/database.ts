/**
 * 数据库字段类型定义
 * 包含数据库表的完整字段，用于 Repository 层操作
 */

import type { Order } from './order';

/**
 * 通用数据库字段
 */
export interface DatabaseTimestamps {
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
}

/**
 * 带软删除标记的实体
 */
export interface SoftDeletable {
  deleted_at?: string | null;
}

/**
 * 数据库订单表字段（包含所有数据库字段）
 */
export interface OrderDatabaseFields extends Partial<Order> {
  order_no?: string;
  created_at?: string;
  updated_at?: string;
  deleted_at?: string | null;
}

/**
 * 数据库企业表字段
 */
export interface EnterpriseDatabaseFields {
  id?: number;
  name?: string;
  tax_number?: string;
  password?: string;
  address?: string;
  province?: string;
  city?: string;
  district?: string;
  contact_person?: string;
  contact_phone?: string;
  contact_email?: string;
  business_license?: string;
  industry?: string;
  scale?: string;
  status?: number;
  reject_reason?: string;
  verified_at?: string | null;
  last_login_at?: string | null;
  login_ip?: string;
  created_at?: string;
  updated_at?: string;
  deleted_at?: string | null;
}

/**
 * 数据库工人表字段
 */
export interface WorkerDatabaseFields {
  id?: number;
  name?: string;
  phone?: string;
  password?: string;
  id_card_no?: string;
  id_card_front?: string;
  id_card_back?: string;
  avatar?: string;
  gender?: number;
  birthday?: string;
  province?: string;
  city?: string;
  district?: string;
  address?: string;
  bank_name?: string;
  bank_account?: string;
  alipay_account?: string;
  auth_status?: number;
  auth_reject_reason?: string;
  rating?: number;
  completed_orders?: number;
  total_income?: number;
  skills?: string | null; // JSON string
  intro?: string;
  status?: number;
  last_login_at?: string | null;
  login_ip?: string;
  created_at?: string;
  updated_at?: string;
  deleted_at?: string | null;
}

/**
 * 数据库需求表字段
 */
export interface DemandDatabaseFields {
  id?: number;
  demand_no?: string;
  enterprise_id?: number;
  title?: string;
  description?: string;
  category_id?: number;
  category?: string;
  address?: string;
  province?: string;
  city?: string;
  district?: string;
  lat?: number;
  lon?: number;
  worker_count?: number;
  confirmed_count?: number;
  budget?: number;
  work_days?: number;
  required_date?: string;
  requirements?: string;
  benefits?: string;
  images?: string | null; // JSON string
  attachments?: string | null; // JSON string
  status?: number;
  cancel_reason?: string;
  view_count?: number;
  response_count?: number;
  published_at?: string | null;
  expired_at?: string | null;
  created_at?: string;
  updated_at?: string;
  deleted_at?: string | null;
}

/**
 * 数据库结算表字段
 */
export interface SettlementDatabaseFields {
  id?: number;
  settlement_no?: string;
  order_id?: number;
  worker_id?: number;
  enterprise_id?: number;
  settlement_amount?: number;
  service_fee?: number;
  tax_amount?: number;
  actual_amount?: number;
  status?: number;
  payment_method?: number;
  payment_account?: string;
  settlement_time?: string | null;
  remark?: string;
  created_at?: string;
  updated_at?: string;
  deleted_at?: string | null;
}

/**
 * 数据库发票表字段
 */
export interface InvoiceDatabaseFields {
  id?: number;
  invoice_no?: string;
  invoice_code?: string;
  enterprise_id?: number;
  order_ids?: string | null; // JSON string
  amount?: number;
  tax_rate?: number;
  tax_amount?: number;
  total_amount?: number;
  type?: number;
  content?: string;
  invoice_title?: string;
  tax_number?: string;
  company_address?: string;
  company_phone?: string;
  bank_name?: string;
  bank_account?: string;
  receiver_name?: string;
  receiver_phone?: string;
  receiver_email?: string;
  pdf_url?: string;
  status?: number;
  reject_reason?: string;
  remark?: string;
  applied_at?: string;
  reviewed_at?: string | null;
  issued_at?: string | null;
  voided_at?: string | null;
  created_at?: string;
  updated_at?: string;
}

/**
 * 数据库插入数据类型
 */
export type InsertData<T> = Partial<T> & Partial<DatabaseTimestamps>;

/**
 * 数据库更新数据类型
 */
export type UpdateData<T> = Partial<T> & { updated_at?: string };

export default {};
