/**
 * 需求状态枚举
 */
export enum DemandStatus {
  DRAFT = 0, // 草稿
  PENDING = 1, // 待响应
  RESPONDED = 2, // 有响应
  CONFIRMED = 3, // 已确认
  IN_PROGRESS = 4, // 进行中
  COMPLETED = 5, // 已完成
  PAID = 6, // 已支付
  CANCELLED = 7, // 已取消
}

/**
 * 需求状态字符串类型（用于API和UI）
 */
export type DemandStatusString = 'draft' | 'published' | 'in_progress' | 'completed' | 'cancelled';

/**
 * 需求信息
 */
export interface Demand {
  id: number | string;
  enterprise_id: number;
  enterprise_name?: string;
  title: string;
  description: string;
  category: string;
  urgency?: 'low' | 'medium' | 'high';
  address?: string;
  work_address?: string;
  lat?: number;
  lon?: number;
  worker_count?: number;
  num_workers?: number;
  budget?: number;
  salary_amount?: number;
  salary_type?: 'hourly' | 'daily' | 'piece' | 'monthly';
  work_days?: number;
  required_date?: string;
  start_date?: string;
  end_date?: string;
  work_time?: string;
  requirements?: string;
  benefits?: string;
  contact_name?: string;
  contact_phone?: string;
  payment_method?: 'prepay' | 'after' | 'periodic';
  status: DemandStatus | DemandStatusString | number | string;
  response_count?: number;
  distance?: string;
  created_at: string;
  updated_at?: string;
}

/**
 * 发布需求参数
 */
export interface CreateDemandParams {
  title: string;
  description: string;
  category: string;
  address: string;
  lat?: number;
  lon?: number;
  worker_count: number;
  budget: number;
  work_days: number;
  required_date: string;
}

/**
 * 需求列表查询参数
 */
export interface DemandListParams {
  page?: number;
  limit?: number;
  category?: string;
  keyword?: string;
  min_budget?: number;
  max_budget?: number;
  status?: DemandStatus;
  lat?: number;
  lon?: number;
  distance?: number;
}

/**
 * 响应状态枚举
 */
export enum ResponseStatus {
  PENDING = 1, // 待确认
  CONFIRMED = 2, // 已确认
  REJECTED = 3, // 已拒绝
  WITHDRAWN = 4, // 已撤回
}

/**
 * 需求响应信息
 */
export interface Response {
  id: number;
  demand_id: number;
  worker_id: number;
  worker_name?: string;
  worker_phone?: string;
  worker_rating?: number;
  quoted_price: number;
  estimated_completion: string;
  advantages?: string;
  status: ResponseStatus;
  created_at: string;
  updated_at: string;
}

/**
 * 提交响应参数
 */
export interface CreateResponseParams {
  demand_id: number;
  quoted_price: number;
  estimated_completion: string;
  advantages?: string;
}
