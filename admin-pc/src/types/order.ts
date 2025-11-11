/**
 * 订单相关类型定义
 */

/**
 * 订单状态枚举
 */
export enum OrderStatus {
  IN_PROGRESS = 1, // 进行中
  PENDING_REVIEW = 2, // 待验收
  COMPLETED = 3, // 已完成
  SETTLED = 4, // 已结算
  DISPUTED = 5, // 申诉中
  CANCELLED = 6, // 已取消
}

/**
 * 订单状态文本映射
 */
export const OrderStatusText: Record<OrderStatus, string> = {
  [OrderStatus.IN_PROGRESS]: '进行中',
  [OrderStatus.PENDING_REVIEW]: '待验收',
  [OrderStatus.COMPLETED]: '已完成',
  [OrderStatus.SETTLED]: '已结算',
  [OrderStatus.DISPUTED]: '申诉中',
  [OrderStatus.CANCELLED]: '已取消',
};

/**
 * 订单状态颜色映射
 */
export const OrderStatusColor: Record<OrderStatus, string> = {
  [OrderStatus.IN_PROGRESS]: 'blue',
  [OrderStatus.PENDING_REVIEW]: 'orange',
  [OrderStatus.COMPLETED]: 'green',
  [OrderStatus.SETTLED]: 'arcoblue',
  [OrderStatus.DISPUTED]: 'red',
  [OrderStatus.CANCELLED]: 'gray',
};

/**
 * 订单接口
 */
export interface Order {
  id: number;
  demand_id: number;
  worker_id: number;
  enterprise_id: number;
  order_amount: number; // 订单总金额
  service_fee: number; // 平台服务费
  total_amount: number; // 支付总额
  status: OrderStatus;
  work_start_time?: string;
  work_end_time?: string;
  completion_remark?: string;
  completion_attachments?: string[];
  created_at: string;
  updated_at: string;
  
  // 关联信息
  demand?: {
    id: number;
    title: string;
    category: string;
  };
  worker?: {
    id: number;
    name: string;
    phone: string;
  };
  enterprise?: {
    id: number;
    name: string;
    contact_phone: string;
  };
}

/**
 * 订单查询参数
 */
export interface OrderQueryParams {
  page?: number;
  limit?: number;
  status?: OrderStatus;
  enterprise_name?: string;
  worker_name?: string;
  start_date?: string;
  end_date?: string;
  keyword?: string;
}

/**
 * 订单统计信息
 */
export interface OrderStatistics {
  total: number;
  in_progress: number;
  pending_review: number;
  completed: number;
  settled: number;
  disputed: number;
  total_amount: number;
  total_service_fee: number;
}

/**
 * 订单详情
 */
export interface OrderDetail extends Order {
  timeline: OrderTimeline[];
}

/**
 * 订单时间线
 */
export interface OrderTimeline {
  id: number;
  order_id: number;
  action: string;
  description: string;
  operator: string;
  created_at: string;
}
