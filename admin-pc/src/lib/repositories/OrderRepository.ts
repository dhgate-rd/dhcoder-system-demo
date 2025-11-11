/**
 * 订单 Repository
 * 处理订单相关的数据库操作
 */

import { BaseRepository, PaginationParams, PaginatedResult } from './BaseRepository';
import type { Order, OrderStatistics } from '@/types/order';

/**
 * 订单查询条件
 */
export interface OrderQueryConditions {
  status?: number;
  enterprise_id?: number;
  worker_id?: number;
  demand_id?: number;
  start_date?: string;
  end_date?: string;
}

/**
 * 订单 Repository 类
 */
export class OrderRepository extends BaseRepository<Order> {
  constructor() {
    super('orders');
  }

  /**
   * 根据条件查询订单列表（带分页）
   */
  async findOrdersByConditions(
    conditions: OrderQueryConditions,
    pagination: PaginationParams
  ): Promise<PaginatedResult<Order>> {
    const { page, limit } = pagination;
    const offset = (page - 1) * limit;

    // 构建 WHERE 子句
    const whereClauses: string[] = ['deleted_at IS NULL'];
    const params: any[] = [];

    if (conditions.status !== undefined) {
      whereClauses.push('status = ?');
      params.push(conditions.status);
    }

    if (conditions.enterprise_id) {
      whereClauses.push('enterprise_id = ?');
      params.push(conditions.enterprise_id);
    }

    if (conditions.worker_id) {
      whereClauses.push('worker_id = ?');
      params.push(conditions.worker_id);
    }

    if (conditions.demand_id) {
      whereClauses.push('demand_id = ?');
      params.push(conditions.demand_id);
    }

    if (conditions.start_date) {
      whereClauses.push('created_at >= ?');
      params.push(conditions.start_date);
    }

    if (conditions.end_date) {
      whereClauses.push('created_at <= ?');
      params.push(conditions.end_date);
    }

    const whereClause = whereClauses.join(' AND ');

    // 查询总数
    const countSql = `SELECT COUNT(*) as total FROM ${this.tableName} WHERE ${whereClause}`;
    const countResult = await this.executeQueryOne<{ total: number }>(countSql, params);
    const total = countResult?.total || 0;

    // 查询数据（关联查询）
    const dataSql = `
      SELECT 
        o.*,
        e.name as enterprise_name,
        e.contact_phone as enterprise_phone,
        w.name as worker_name,
        w.phone as worker_phone,
        d.title as demand_title,
        d.category as demand_category
      FROM ${this.tableName} o
      LEFT JOIN enterprises e ON o.enterprise_id = e.id
      LEFT JOIN workers w ON o.worker_id = w.id
      LEFT JOIN demands d ON o.demand_id = d.id
      WHERE ${whereClause}
      ORDER BY o.created_at DESC
      LIMIT ? OFFSET ?
    `;

    const items = await this.executeQuery<Order>(dataSql, [...params, limit, offset]);

    // 构造返回对象，将关联数据组装到对应字段
    const formattedItems = items.map((item: any) => ({
      ...item,
      enterprise: {
        id: item.enterprise_id,
        name: item.enterprise_name,
        phone: item.enterprise_phone,
      },
      worker: {
        id: item.worker_id,
        name: item.worker_name,
        phone: item.worker_phone,
      },
      demand: {
        id: item.demand_id,
        title: item.demand_title,
        category: item.demand_category,
      },
    }));

    return {
      items: formattedItems,
      total,
      page,
      limit,
      hasMore: offset + items.length < total,
    };
  }

  /**
   * 获取订单详情（包含关联信息）
   */
  async findOrderDetailById(id: number): Promise<Order | null> {
    const sql = `
      SELECT 
        o.*,
        e.name as enterprise_name,
        e.contact_phone as enterprise_phone,
        e.contact_person as enterprise_contact,
        w.name as worker_name,
        w.phone as worker_phone,
        w.rating as worker_rating,
        d.title as demand_title,
        d.category as demand_category,
        d.address as demand_address
      FROM ${this.tableName} o
      LEFT JOIN enterprises e ON o.enterprise_id = e.id
      LEFT JOIN workers w ON o.worker_id = w.id
      LEFT JOIN demands d ON o.demand_id = d.id
      WHERE o.id = ? AND o.deleted_at IS NULL
      LIMIT 1
    `;

    const result = await this.executeQueryOne<any>(sql, [id]);
    
    if (!result) return null;

    return {
      ...result,
      enterprise: {
        id: result.enterprise_id,
        name: result.enterprise_name,
        phone: result.enterprise_phone,
        contact_person: result.enterprise_contact,
      },
      worker: {
        id: result.worker_id,
        name: result.worker_name,
        phone: result.worker_phone,
        rating: result.worker_rating,
      },
      demand: {
        id: result.demand_id,
        title: result.demand_title,
        category: result.demand_category,
        address: result.demand_address,
      },
    };
  }

  /**
   * 更新订单状态
   */
  async updateOrderStatus(id: number, status: number): Promise<boolean> {
    const sql = `
      UPDATE ${this.tableName}
      SET status = ?, updated_at = NOW()
      WHERE id = ? AND deleted_at IS NULL
    `;
    
    const result = await this.executeQuery(sql, [status, id]);
    return result !== null;
  }

  /**
   * 获取订单统计数据
   */
  async getOrderStatistics(conditions?: {
    enterprise_id?: number;
    worker_id?: number;
    start_date?: string;
    end_date?: string;
  }): Promise<OrderStatistics> {
    const whereClauses: string[] = ['deleted_at IS NULL'];
    const params: any[] = [];

    if (conditions?.enterprise_id) {
      whereClauses.push('enterprise_id = ?');
      params.push(conditions.enterprise_id);
    }

    if (conditions?.worker_id) {
      whereClauses.push('worker_id = ?');
      params.push(conditions.worker_id);
    }

    if (conditions?.start_date) {
      whereClauses.push('created_at >= ?');
      params.push(conditions.start_date);
    }

    if (conditions?.end_date) {
      whereClauses.push('created_at <= ?');
      params.push(conditions.end_date);
    }

    const whereClause = whereClauses.join(' AND ');

    const sql = `
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 1 THEN 1 ELSE 0 END) as in_progress,
        SUM(CASE WHEN status = 2 THEN 1 ELSE 0 END) as pending_review,
        SUM(CASE WHEN status = 3 THEN 1 ELSE 0 END) as completed,
        SUM(CASE WHEN status = 4 THEN 1 ELSE 0 END) as settled,
        SUM(CASE WHEN status = 5 THEN 1 ELSE 0 END) as disputed,
        SUM(CASE WHEN status = 6 THEN 1 ELSE 0 END) as cancelled,
        SUM(total_amount) as total_amount,
        SUM(service_fee) as total_service_fee
      FROM ${this.tableName}
      WHERE ${whereClause}
    `;

    const result = await this.executeQueryOne<any>(sql, params);

    return {
      total: result?.total || 0,
      in_progress: result?.in_progress || 0,
      pending_review: result?.pending_review || 0,
      completed: result?.completed || 0,
      settled: result?.settled || 0,
      disputed: result?.disputed || 0,
      cancelled: result?.cancelled || 0,
      total_amount: parseFloat(result?.total_amount || '0'),
      total_service_fee: parseFloat(result?.total_service_fee || '0'),
    };
  }

  /**
   * 根据企业ID获取订单列表
   */
  async findByEnterpriseId(
    enterpriseId: number,
    pagination: PaginationParams
  ): Promise<PaginatedResult<Order>> {
    return await this.findOrdersByConditions(
      { enterprise_id: enterpriseId },
      pagination
    );
  }

  /**
   * 根据工人ID获取订单列表
   */
  async findByWorkerId(
    workerId: number,
    pagination: PaginationParams
  ): Promise<PaginatedResult<Order>> {
    return await this.findOrdersByConditions(
      { worker_id: workerId },
      pagination
    );
  }

  /**
   * 根据需求ID获取订单列表
   */
  async findByDemandId(demandId: number): Promise<Order[]> {
    const sql = `
      SELECT * FROM ${this.tableName}
      WHERE demand_id = ? AND deleted_at IS NULL
      ORDER BY created_at DESC
    `;
    
    return await this.executeQuery<Order>(sql, [demandId]);
  }
}

// 导出单例
export const orderRepository = new OrderRepository();
export default orderRepository;
