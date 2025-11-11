/**
 * 企业 Repository
 * 处理企业相关的数据库操作
 */

import { BaseRepository, PaginationParams, PaginatedResult } from './BaseRepository';
import type { EnterpriseDatabaseFields } from '@/types/database';

/**
 * 企业查询条件
 */
export interface EnterpriseQueryConditions {
  status?: number;
  keyword?: string;
  city?: string;
  industry?: string;
}

/**
 * 企业统计信息
 */
export interface EnterpriseStatistics {
  total: number;
  pending: number;
  active: number;
  frozen: number;
  rejected: number;
}

/**
 * 企业 Repository 类
 */
export class EnterpriseRepository extends BaseRepository<EnterpriseDatabaseFields> {
  constructor() {
    super('enterprises');
  }

  /**
   * 根据条件查询企业列表（带分页）
   */
  async findEnterprisesByConditions(
    conditions: EnterpriseQueryConditions,
    pagination: PaginationParams
  ): Promise<PaginatedResult<EnterpriseDatabaseFields>> {
    const { page, limit } = pagination;
    const offset = (page - 1) * limit;

    // 构建 WHERE 子句
    const whereClauses: string[] = ['deleted_at IS NULL'];
    const params: any[] = [];

    if (conditions.status !== undefined) {
      whereClauses.push('status = ?');
      params.push(conditions.status);
    }

    if (conditions.city) {
      whereClauses.push('city = ?');
      params.push(conditions.city);
    }

    if (conditions.industry) {
      whereClauses.push('industry = ?');
      params.push(conditions.industry);
    }

    if (conditions.keyword) {
      whereClauses.push('(name LIKE ? OR tax_number LIKE ? OR contact_person LIKE ?)');
      const keywordPattern = `%${conditions.keyword}%`;
      params.push(keywordPattern, keywordPattern, keywordPattern);
    }

    const whereClause = whereClauses.join(' AND ');

    // 查询总数
    const countSql = `SELECT COUNT(*) as total FROM ${this.tableName} WHERE ${whereClause}`;
    const countResult = await this.executeQueryOne<{ total: number }>(countSql, params);
    const total = countResult?.total || 0;

    // 查询数据
    const dataSql = `
      SELECT *
      FROM ${this.tableName}
      WHERE ${whereClause}
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?
    `;

    const items = await this.executeQuery<EnterpriseDatabaseFields>(dataSql, [...params, limit, offset]);

    return {
      items,
      total,
      page,
      limit,
      hasMore: offset + items.length < total,
    };
  }

  /**
   * 根据税号查询企业
   */
  async findByTaxNumber(taxNumber: string): Promise<EnterpriseDatabaseFields | null> {
    const sql = `
      SELECT * FROM ${this.tableName}
      WHERE tax_number = ? AND deleted_at IS NULL
      LIMIT 1
    `;
    
    return await this.executeQueryOne<EnterpriseDatabaseFields>(sql, [taxNumber]);
  }

  /**
   * 更新企业状态
   */
  async updateStatus(
    id: number,
    status: number,
    rejectReason?: string
  ): Promise<boolean> {
    const fields: any = {
      status,
      updated_at: new Date().toISOString(),
    };

    if (status === 1) {
      fields.verified_at = new Date().toISOString();
    }

    if (rejectReason) {
      fields.reject_reason = rejectReason;
    }

    return await this.update(id, fields);
  }

  /**
   * 获取企业统计
   */
  async getEnterpriseStatistics(): Promise<EnterpriseStatistics> {
    const sql = `
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 0 THEN 1 ELSE 0 END) as pending,
        SUM(CASE WHEN status = 1 THEN 1 ELSE 0 END) as active,
        SUM(CASE WHEN status = 2 THEN 1 ELSE 0 END) as frozen,
        SUM(CASE WHEN status = 3 THEN 1 ELSE 0 END) as rejected
      FROM ${this.tableName}
      WHERE deleted_at IS NULL
    `;

    const result = await this.executeQueryOne<any>(sql);

    return {
      total: result?.total || 0,
      pending: result?.pending || 0,
      active: result?.active || 0,
      frozen: result?.frozen || 0,
      rejected: result?.rejected || 0,
    };
  }
}

// 导出单例
export const enterpriseRepository = new EnterpriseRepository();
export default enterpriseRepository;
