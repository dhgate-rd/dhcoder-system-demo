/**
 * 订单服务层
 * 整合 Mock 数据和数据库数据，统一对外提供接口
 */

import { dataSource } from '../db/dataSource';
import { orderRepository, OrderQueryConditions } from '../repositories/OrderRepository';
import { mockOrders, mockOrderStatistics, generateMockOrderDetail } from '../mock/orders';
import type { Order, OrderStatistics, OrderDetail } from '@/types/order';
import type { PaginatedResponse } from '@/types/api';
import type { OrderDatabaseFields } from '@/types/database';

/**
 * 订单查询参数
 */
export interface OrderListParams {
  page?: number;
  limit?: number;
  status?: number;
  enterprise_id?: number;
  worker_id?: number;
  demand_id?: number;
  enterprise_name?: string;
  worker_name?: string;
  start_date?: string;
  end_date?: string;
}

/**
 * 订单服务类
 */
class OrderService {
  /**
   * 获取订单列表
   */
  async getOrderList(params: OrderListParams): Promise<PaginatedResponse<Order>> {
    const page = params.page || 1;
    const limit = params.limit || 20;

    return await dataSource.execute(
      // Mock 数据源
      () => this.getOrderListFromMock(params),
      // 数据库数据源
      () => this.getOrderListFromDatabase(params)
    );
  }

  /**
   * 从 Mock 数据获取订单列表
   */
  private getOrderListFromMock(params: OrderListParams): PaginatedResponse<Order> {
    const {
      page = 1,
      limit = 20,
      status,
      enterprise_name,
      worker_name,
      start_date,
      end_date,
    } = params;

    // 过滤数据
    let filteredOrders = [...mockOrders];

    if (status !== undefined) {
      filteredOrders = filteredOrders.filter((order) => order.status === status);
    }

    if (enterprise_name) {
      filteredOrders = filteredOrders.filter((order) =>
        order.enterprise?.name.includes(enterprise_name)
      );
    }

    if (worker_name) {
      filteredOrders = filteredOrders.filter((order) =>
        order.worker?.name.includes(worker_name)
      );
    }

    if (start_date) {
      filteredOrders = filteredOrders.filter(
        (order) => new Date(order.created_at) >= new Date(start_date)
      );
    }

    if (end_date) {
      filteredOrders = filteredOrders.filter(
        (order) => new Date(order.created_at) <= new Date(end_date)
      );
    }

    // 分页
    const total = filteredOrders.length;
    const start = (page - 1) * limit;
    const end = start + limit;
    const items = filteredOrders.slice(start, end);

    return {
      items,
      total,
      page,
      limit,
      hasMore: end < total,
    };
  }

  /**
   * 从数据库获取订单列表
   */
  private async getOrderListFromDatabase(
    params: OrderListParams
  ): Promise<PaginatedResponse<Order>> {
    const {
      page = 1,
      limit = 20,
      status,
      enterprise_id,
      worker_id,
      demand_id,
      start_date,
      end_date,
    } = params;

    const conditions: OrderQueryConditions = {
      status,
      enterprise_id,
      worker_id,
      demand_id,
      start_date,
      end_date,
    };

    return await orderRepository.findOrdersByConditions(conditions, {
      page,
      limit,
    });
  }

  /**
   * 获取订单详情
   */
  async getOrderDetail(id: number): Promise<OrderDetail | null> {
    return await dataSource.execute(
      // Mock 数据源
      () => generateMockOrderDetail(id),
      // 数据库数据源
      async () => {
        const order = await orderRepository.findOrderDetailById(id);
        if (!order) return null;

        // 这里可以添加时间线数据的查询
        // TODO: 实现订单时间线的数据库查询
        return {
          ...order,
          timeline: [],
        } as OrderDetail;
      }
    );
  }

  /**
   * 获取订单统计
   */
  async getOrderStatistics(conditions?: {
    enterprise_id?: number;
    worker_id?: number;
    start_date?: string;
    end_date?: string;
  }): Promise<OrderStatistics> {
    return await dataSource.execute(
      // Mock 数据源
      () => mockOrderStatistics,
      // 数据库数据源
      () => orderRepository.getOrderStatistics(conditions)
    );
  }

  /**
   * 创建订单
   */
  async createOrder(orderData: Partial<Order>): Promise<{
    success: boolean;
    orderId?: number;
    message?: string;
  }> {
    // Mock 模式下不支持创建
    if (dataSource.isMock()) {
      return {
        success: false,
        message: 'Mock 模式下不支持创建订单',
      };
    }

    try {
      // 生成订单编号
      const orderNo = this.generateOrderNo();
      
      // 插入订单数据
      const orderInsertData: OrderDatabaseFields = {
        ...orderData,
        order_no: orderNo,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      
      const orderId = await orderRepository.insert(orderInsertData);

      if (!orderId) {
        return {
          success: false,
          message: '创建订单失败',
        };
      }

      return {
        success: true,
        orderId,
        message: '创建订单成功',
      };
    } catch (error: any) {
      console.error('[OrderService] 创建订单失败:', error);
      return {
        success: false,
        message: error.message || '创建订单失败',
      };
    }
  }

  /**
   * 更新订单状态
   */
  async updateOrderStatus(
    id: number,
    status: number
  ): Promise<{ success: boolean; message?: string }> {
    // Mock 模式下不支持更新
    if (dataSource.isMock()) {
      return {
        success: false,
        message: 'Mock 模式下不支持更新订单',
      };
    }

    try {
      const success = await orderRepository.updateOrderStatus(id, status);
      
      return {
        success,
        message: success ? '更新订单状态成功' : '更新订单状态失败',
      };
    } catch (error: any) {
      console.error('[OrderService] 更新订单状态失败:', error);
      return {
        success: false,
        message: error.message || '更新订单状态失败',
      };
    }
  }

  /**
   * 更新订单
   */
  async updateOrder(
    id: number,
    orderData: Partial<Order>
  ): Promise<{ success: boolean; message?: string }> {
    // Mock 模式下不支持更新
    if (dataSource.isMock()) {
      return {
        success: false,
        message: 'Mock 模式下不支持更新订单',
      };
    }

    try {
      const success = await orderRepository.update(id, orderData);
      
      return {
        success,
        message: success ? '更新订单成功' : '更新订单失败',
      };
    } catch (error: any) {
      console.error('[OrderService] 更新订单失败:', error);
      return {
        success: false,
        message: error.message || '更新订单失败',
      };
    }
  }

  /**
   * 删除订单
   */
  async deleteOrder(id: number): Promise<{
    success: boolean;
    message?: string;
  }> {
    // Mock 模式下不支持删除
    if (dataSource.isMock()) {
      return {
        success: false,
        message: 'Mock 模式下不支持删除订单',
      };
    }

    try {
      const success = await orderRepository.delete(id);
      
      return {
        success,
        message: success ? '删除订单成功' : '删除订单失败',
      };
    } catch (error: any) {
      console.error('[OrderService] 删除订单失败:', error);
      return {
        success: false,
        message: error.message || '删除订单失败',
      };
    }
  }

  /**
   * 根据企业ID获取订单列表
   */
  async getOrdersByEnterpriseId(
    enterpriseId: number,
    params: { page?: number; limit?: number }
  ): Promise<PaginatedResponse<Order>> {
    return await this.getOrderList({
      ...params,
      enterprise_id: enterpriseId,
    });
  }

  /**
   * 根据工人ID获取订单列表
   */
  async getOrdersByWorkerId(
    workerId: number,
    params: { page?: number; limit?: number }
  ): Promise<PaginatedResponse<Order>> {
    return await this.getOrderList({
      ...params,
      worker_id: workerId,
    });
  }

  /**
   * 生成订单编号
   */
  private generateOrderNo(): string {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const random = Math.floor(Math.random() * 100000)
      .toString()
      .padStart(5, '0');

    return `ORD${year}${month}${day}${random}`;
  }
}

// 导出单例
export const orderService = new OrderService();
export default orderService;
