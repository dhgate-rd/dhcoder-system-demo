/**
 * 工人 Repository
 * 处理工人相关的数据库操作
 */

import { BaseRepository, PaginationParams, PaginatedResult } from './BaseRepository';
import type { WorkerDatabaseFields } from '@/types/database';

/**
 * 工人查询条件
 */
export interface WorkerQueryConditions {
  auth_status?: number;
  status?: number;
  keyword?: string;
  city?: string;
  min_rating?: number;
}

/**
 * 工人统计信息
 */
export interface WorkerStatistics {
  total: number;
  unverified: number;
  verifying: number;
  verified: number;
  rejected: number;
  active: number;
  frozen: number;
}

/**
 * 工人 Repository 类
 */
export class WorkerRepository extends BaseRepository<WorkerDatabaseFields> {
  constructor() {
    super('workers');
  }

  /**
   * 根据条件查询工人列表（带分页）
   */
  async findWorkersByConditions(
    conditions: WorkerQueryConditions,
    pagination: PaginationParams
  ): Promise<PaginatedResult<WorkerDatabaseFields>> {
    const { page, limit } = pagination;
    const offset = (page - 1) * limit;

    // 构建 WHERE 子句
    const whereClauses: string[] = ['deleted_at IS NULL'];
    const params: any[] = [];

    if (conditions.auth_status !== undefined) {
      whereClauses.push('auth_status = ?');
      params.push(conditions.auth_status);
    }

    if (conditions.status !== undefined) {
      whereClauses.push('status = ?');
      params.push(conditions.status);
    }

    if (conditions.city) {
      whereClauses.push('city = ?');
      params.push(conditions.city);
    }

    if (conditions.min_rating) {
      whereClauses.push('rating >= ?');
      params.push(conditions.min_rating);
    }

    if (conditions.keyword) {
      whereClauses.push('(name LIKE ? OR phone LIKE ?)');
      const keywordPattern = `%${conditions.keyword}%`;
      params.push(keywordPattern, keywordPattern);
    }

    const whereClause = whereClauses.join(' AND ');

    // 查询总数
    const countSql = `SELECT COUNT(*) as total FROM ${this.tableName} WHERE ${whereClause}`;
    const countResult = await this.executeQueryOne<{ total: number }>(countSql, params);
    const total = countResult?.total || 0;

    // 查询数据
    const dataSql = `
      SELECT 
        id, name, phone, 
        LEFT(id_card_no, 6) as id_card_no_prefix,
        auth_status, rating, completed_orders, total_income,
        status, city, province, 
        created_at, updated_at
      FROM ${this.tableName}
      WHERE ${whereClause}
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?
    `;

    const items = await this.executeQuery<WorkerDatabaseFields>(dataSql, [...params, limit, offset]);

    return {
      items,
      total,
      page,
      limit,
      hasMore: offset + items.length < total,
    };
  }

  /**
   * 根据手机号查询工人
   */
  async findByPhone(phone: string): Promise<WorkerDatabaseFields | null> {
    const sql = `
      SELECT * FROM ${this.tableName}
      WHERE phone = ? AND deleted_at IS NULL
      LIMIT 1
    `;
    
    return await this.executeQueryOne<WorkerDatabaseFields>(sql, [phone]);
  }

  /**
   * 更新认证状态
   */
  async updateAuthStatus(
    id: number,
    authStatus: number,
    rejectReason?: string
  ): Promise<boolean> {
    const fields: any = {
      auth_status: authStatus,
      updated_at: new Date().toISOString(),
    };

    if (rejectReason) {
      fields.auth_reject_reason = rejectReason;
    }

    return await this.update(id, fields);
  }

  /**
   * 更新工人评分和订单统计
   */
  async updateStats(
    id: number,
    completedOrders: number,
    totalIncome: number,
    rating: number
  ): Promise<boolean> {
    const sql = `
      UPDATE ${this.tableName}
      SET 
        completed_orders = ?,
        total_income = ?,
        rating = ?,
        updated_at = NOW()
      WHERE id = ? AND deleted_at IS NULL
    `;

    const result = await this.executeQuery(sql, [completedOrders, totalIncome, rating, id]);
    return result !== null;
  }

  /**
   * 获取工人统计
   */
  async getWorkerStatistics(): Promise<WorkerStatistics> {
    const sql = `
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN auth_status = 0 THEN 1 ELSE 0 END) as unverified,
        SUM(CASE WHEN auth_status = 1 THEN 1 ELSE 0 END) as verifying,
        SUM(CASE WHEN auth_status = 2 THEN 1 ELSE 0 END) as verified,
        SUM(CASE WHEN auth_status = 3 THEN 1 ELSE 0 END) as rejected,
        SUM(CASE WHEN status = 1 THEN 1 ELSE 0 END) as active,
        SUM(CASE WHEN status = 2 THEN 1 ELSE 0 END) as frozen
      FROM ${this.tableName}
      WHERE deleted_at IS NULL
    `;

    const result = await this.executeQueryOne<any>(sql);

    return {
      total: result?.total || 0,
      unverified: result?.unverified || 0,
      verifying: result?.verifying || 0,
      verified: result?.verified || 0,
      rejected: result?.rejected || 0,
      active: result?.active || 0,
      frozen: result?.frozen || 0,
    };
  }

  /**
   * 获取工人详细信息（包含敏感信息）
   */
  async findWorkerDetailById(id: number): Promise<WorkerDatabaseFields | null> {
    const sql = `
      SELECT * FROM ${this.tableName}
      WHERE id = ? AND deleted_at IS NULL
      LIMIT 1
    `;
    
    return await this.executeQueryOne<WorkerDatabaseFields>(sql, [id]);
  }
}

// 导出单例
export const workerRepository = new WorkerRepository();
export default workerRepository;
