/**
 * 订单管理API
 */

import api from '../api';
import type {
  Order,
  OrderQueryParams,
  OrderStatistics,
  OrderDetail,
} from '@/types/order';
import type { ApiResponse, PaginatedResponse } from '@/types/api';

/**
 * 获取订单列表
 */
export const getOrders = async (
  params: OrderQueryParams
): Promise<PaginatedResponse<Order>> => {
  const response = await api.get<ApiResponse<PaginatedResponse<Order>>>(
    '/orders',
    { params }
  );
  // 响应拦截器已经返回了data，所以response就是ApiResponse
  return (response as any).data || response;
};

/**
 * 获取订单详情
 */
export const getOrderDetail = async (id: number): Promise<OrderDetail> => {
  const response = await api.get<ApiResponse<OrderDetail>>(`/orders/${id}`);
  return (response as any).data || response;
};

/**
 * 获取订单统计
 */
export const getOrderStatistics = async (): Promise<OrderStatistics> => {
  const response = await api.get<ApiResponse<OrderStatistics>>(
    '/orders/statistics'
  );
  return (response as any).data || response;
};

/**
 * 更新订单状态
 */
export const updateOrderStatus = async (
  id: number,
  status: number
): Promise<void> => {
  await api.put(`/orders/${id}/status`, { status });
};

/**
 * 人工干预订单
 */
export const interveneOrder = async (
  id: number,
  action: string,
  remark: string
): Promise<void> => {
  await api.post(`/orders/${id}/intervene`, { action, remark });
};

/**
 * 导出订单列表
 */
export const exportOrders = async (params: OrderQueryParams): Promise<Blob> => {
  const response = await api.get('/orders/export', {
    params,
    responseType: 'blob',
  });
  return response.data;
};
