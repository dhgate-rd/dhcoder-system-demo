/**
 * 结算 Repository
 * 处理结算相关的数据库操作
 */

import { BaseRepository, PaginationParams, PaginatedResult } from './BaseRepository';
import type { SettlementDatabaseFields } from '@/types/database';
import type { SettlementStatistics } from '@/types/settlement';

/**
 * 结算查询条件
 */
export interface SettlementQueryConditions {
  status?: number;
  worker_id?: number;
  enterprise_id?: number;
  order_id?: number;
  start_date?: string;
  end_date?: string;
}

/**
 * 结算 Repository 类
 */
export class SettlementRepository extends BaseRepository<SettlementDatabaseFields> {
  constructor() {
    super('settlements');
  }

  /**
   * 根据条件查询结算列表（带分页）
   */
  async findSettlementsByConditions(
    conditions: SettlementQueryConditions,
    pagination: PaginationParams
  ): Promise<PaginatedResult<SettlementDatabaseFields>> {
    const { page, limit } = pagination;
    const offset = (page - 1) * limit;

    // 构建 WHERE 子句
    const whereClauses: string[] = ['s.deleted_at IS NULL'];
    const params: any[] = [];

    if (conditions.status !== undefined) {
      whereClauses.push('s.status = ?');
      params.push(conditions.status);
    }

    if (conditions.worker_id) {
      whereClauses.push('s.worker_id = ?');
      params.push(conditions.worker_id);
    }

    if (conditions.enterprise_id) {
      whereClauses.push('s.enterprise_id = ?');
      params.push(conditions.enterprise_id);
    }

    if (conditions.order_id) {
      whereClauses.push('s.order_id = ?');
      params.push(conditions.order_id);
    }

    if (conditions.start_date) {
      whereClauses.push('s.created_at >= ?');
      params.push(conditions.start_date);
    }

    if (conditions.end_date) {
      whereClauses.push('s.created_at <= ?');
      params.push(conditions.end_date);
    }

    const whereClause = whereClauses.join(' AND ');

    // 查询总数
    const countSql = `
      SELECT COUNT(*) as total 
      FROM ${this.tableName} s
      WHERE ${whereClause}
    `;
    const countResult = await this.executeQueryOne<{ total: number }>(countSql, params);
    const total = countResult?.total || 0;

    // 查询数据（关联工人和企业信息）
    const dataSql = `
      SELECT 
        s.*,
        w.name as worker_name,
        w.phone as worker_phone,
        e.name as enterprise_name,
        o.order_no as order_no
      FROM ${this.tableName} s
      LEFT JOIN workers w ON s.worker_id = w.id
      LEFT JOIN enterprises e ON s.enterprise_id = e.id
      LEFT JOIN orders o ON s.order_id = o.id
      WHERE ${whereClause}
      ORDER BY s.created_at DESC
      LIMIT ? OFFSET ?
    `;

    const items = await this.executeQuery<any>(dataSql, [...params, limit, offset]);

    // 组装数据
    const formattedItems = items.map((item: any) => ({
      ...item,
      worker: item.worker_name
        ? {
            id: item.worker_id,
            name: item.worker_name,
            phone: item.worker_phone,
          }
        : undefined,
      enterprise: item.enterprise_name
        ? {
            id: item.enterprise_id,
            name: item.enterprise_name,
          }
        : undefined,
      order: item.order_no
        ? {
            id: item.order_id,
            order_no: item.order_no,
          }
        : undefined,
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
   * 根据结算编号查询
   */
  async findBySettlementNo(settlementNo: string): Promise<SettlementDatabaseFields | null> {
    const sql = `
      SELECT * FROM ${this.tableName}
      WHERE settlement_no = ? AND deleted_at IS NULL
      LIMIT 1
    `;
    
    return await this.executeQueryOne<SettlementDatabaseFields>(sql, [settlementNo]);
  }

  /**
   * 更新结算状态
   */
  async updateStatus(id: number, status: number): Promise<boolean> {
    const fields: any = {
      status,
      updated_at: new Date().toISOString(),
    };

    if (status === 2) {
      fields.settlement_time = new Date().toISOString();
    }

    return await this.update(id, fields);
  }

  /**
   * 根据订单ID查询结算记录
   */
  async findByOrderId(orderId: number): Promise<SettlementDatabaseFields | null> {
    const sql = `
      SELECT * FROM ${this.tableName}
      WHERE order_id = ? AND deleted_at IS NULL
      LIMIT 1
    `;
    
    return await this.executeQueryOne<SettlementDatabaseFields>(sql, [orderId]);
  }

  /**
   * 获取结算统计
   */
  async getSettlementStatistics(conditions?: {
    worker_id?: number;
    enterprise_id?: number;
    start_date?: string;
    end_date?: string;
  }): Promise<SettlementStatistics> {
    const whereClauses: string[] = ['deleted_at IS NULL'];
    const params: any[] = [];

    if (conditions?.worker_id) {
      whereClauses.push('worker_id = ?');
      params.push(conditions.worker_id);
    }

    if (conditions?.enterprise_id) {
      whereClauses.push('enterprise_id = ?');
      params.push(conditions.enterprise_id);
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
        SUM(CASE WHEN status = 0 THEN 1 ELSE 0 END) as pending,
        SUM(CASE WHEN status = 1 THEN 1 ELSE 0 END) as processing,
        SUM(CASE WHEN status = 2 THEN 1 ELSE 0 END) as success,
        SUM(CASE WHEN status = 3 THEN 1 ELSE 0 END) as failed,
        SUM(settlement_amount) as total_gross_amount,
        SUM(tax_amount) as total_tax_amount,
        SUM(actual_amount) as total_net_amount
      FROM ${this.tableName}
      WHERE ${whereClause}
    `;

    const result = await this.executeQueryOne<any>(sql, params);

    return {
      total: result?.total || 0,
      pending: result?.pending || 0,
      processing: result?.processing || 0,
      success: result?.success || 0,
      failed: result?.failed || 0,
      total_gross_amount: parseFloat(result?.total_gross_amount || '0'),
      total_tax_amount: parseFloat(result?.total_tax_amount || '0'),
      total_net_amount: parseFloat(result?.total_net_amount || '0'),
    };
  }

  /**
   * 批量创建结算记录
   */
  async batchCreate(settlements: Partial<SettlementDatabaseFields>[]): Promise<boolean> {
    if (settlements.length === 0) return true;

    return await this.batchInsert(settlements);
  }
}

// 导出单例
export const settlementRepository = new SettlementRepository();
export default settlementRepository;
