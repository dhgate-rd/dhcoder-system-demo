/**
 * 需求 Repository
 * 处理需求相关的数据库操作
 */

import { BaseRepository, PaginationParams, PaginatedResult } from './BaseRepository';
import type { DemandDatabaseFields } from '@/types/database';

/**
 * 需求查询条件
 */
export interface DemandQueryConditions {
  status?: number;
  category?: string;
  keyword?: string;
  enterprise_id?: number;
  city?: string;
  start_date?: string;
  end_date?: string;
}

/**
 * 需求统计信息
 */
export interface DemandStatistics {
  total: number;
  draft: number;
  pending: number;
  responded: number;
  confirmed: number;
  inProgress: number;
  completed: number;
  cancelled: number;
}

/**
 * 需求 Repository 类
 */
export class DemandRepository extends BaseRepository<DemandDatabaseFields> {
  constructor() {
    super('demands');
  }

  /**
   * 根据条件查询需求列表（带分页）
   */
  async findDemandsByConditions(
    conditions: DemandQueryConditions,
    pagination: PaginationParams
  ): Promise<PaginatedResult<DemandDatabaseFields>> {
    const { page, limit } = pagination;
    const offset = (page - 1) * limit;

    // 构建 WHERE 子句
    const whereClauses: string[] = ['d.deleted_at IS NULL'];
    const params: any[] = [];

    if (conditions.status !== undefined) {
      whereClauses.push('d.status = ?');
      params.push(conditions.status);
    }

    if (conditions.category) {
      whereClauses.push('d.category = ?');
      params.push(conditions.category);
    }

    if (conditions.enterprise_id) {
      whereClauses.push('d.enterprise_id = ?');
      params.push(conditions.enterprise_id);
    }

    if (conditions.city) {
      whereClauses.push('d.city = ?');
      params.push(conditions.city);
    }

    if (conditions.start_date) {
      whereClauses.push('d.created_at >= ?');
      params.push(conditions.start_date);
    }

    if (conditions.end_date) {
      whereClauses.push('d.created_at <= ?');
      params.push(conditions.end_date);
    }

    if (conditions.keyword) {
      whereClauses.push('(d.title LIKE ? OR e.name LIKE ?)');
      const keywordPattern = `%${conditions.keyword}%`;
      params.push(keywordPattern, keywordPattern);
    }

    const whereClause = whereClauses.join(' AND ');

    // 查询总数
    const countSql = `
      SELECT COUNT(*) as total 
      FROM ${this.tableName} d
      LEFT JOIN enterprises e ON d.enterprise_id = e.id
      WHERE ${whereClause}
    `;
    const countResult = await this.executeQueryOne<{ total: number }>(countSql, params);
    const total = countResult?.total || 0;

    // 查询数据（关联企业信息）
    const dataSql = `
      SELECT 
        d.*,
        e.name as enterprise_name,
        e.contact_phone as enterprise_phone
      FROM ${this.tableName} d
      LEFT JOIN enterprises e ON d.enterprise_id = e.id
      WHERE ${whereClause}
      ORDER BY d.created_at DESC
      LIMIT ? OFFSET ?
    `;

    const items = await this.executeQuery<any>(dataSql, [...params, limit, offset]);

    // 组装数据
    const formattedItems = items.map((item: any) => ({
      ...item,
      enterprise: item.enterprise_name
        ? {
            id: item.enterprise_id,
            name: item.enterprise_name,
            phone: item.enterprise_phone,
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
   * 获取需求详情（包含关联信息）
   */
  async findDemandDetailById(id: number): Promise<DemandDatabaseFields | null> {
    const sql = `
      SELECT 
        d.*,
        e.name as enterprise_name,
        e.contact_phone as enterprise_phone,
        e.contact_person as enterprise_contact
      FROM ${this.tableName} d
      LEFT JOIN enterprises e ON d.enterprise_id = e.id
      WHERE d.id = ? AND d.deleted_at IS NULL
      LIMIT 1
    `;

    const result = await this.executeQueryOne<any>(sql, [id]);
    
    if (!result) return null;

    return {
      ...result,
      enterprise: result.enterprise_name
        ? {
            id: result.enterprise_id,
            name: result.enterprise_name,
            phone: result.enterprise_phone,
            contact_person: result.enterprise_contact,
          }
        : undefined,
    };
  }

  /**
   * 根据需求编号查询
   */
  async findByDemandNo(demandNo: string): Promise<DemandDatabaseFields | null> {
    const sql = `
      SELECT * FROM ${this.tableName}
      WHERE demand_no = ? AND deleted_at IS NULL
      LIMIT 1
    `;
    
    return await this.executeQueryOne<DemandDatabaseFields>(sql, [demandNo]);
  }

  /**
   * 更新需求状态
   */
  async updateStatus(id: number, status: number): Promise<boolean> {
    const fields: any = {
      status,
      updated_at: new Date().toISOString(),
    };

    if (status === 1) {
      fields.published_at = new Date().toISOString();
    }

    return await this.update(id, fields);
  }

  /**
   * 增加浏览次数
   */
  async incrementViewCount(id: number): Promise<boolean> {
    const sql = `
      UPDATE ${this.tableName}
      SET view_count = view_count + 1, updated_at = NOW()
      WHERE id = ? AND deleted_at IS NULL
    `;

    const result = await this.executeQuery(sql, [id]);
    return result !== null;
  }

  /**
   * 增加响应次数
   */
  async incrementResponseCount(id: number): Promise<boolean> {
    const sql = `
      UPDATE ${this.tableName}
      SET response_count = response_count + 1, updated_at = NOW()
      WHERE id = ? AND deleted_at IS NULL
    `;

    const result = await this.executeQuery(sql, [id]);
    return result !== null;
  }

  /**
   * 获取需求统计
   */
  async getDemandStatistics(conditions?: {
    enterprise_id?: number;
    start_date?: string;
    end_date?: string;
  }): Promise<DemandStatistics> {
    const whereClauses: string[] = ['deleted_at IS NULL'];
    const params: any[] = [];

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
        SUM(CASE WHEN status = 0 THEN 1 ELSE 0 END) as draft,
        SUM(CASE WHEN status = 1 THEN 1 ELSE 0 END) as pending,
        SUM(CASE WHEN status = 2 THEN 1 ELSE 0 END) as responded,
        SUM(CASE WHEN status = 3 THEN 1 ELSE 0 END) as confirmed,
        SUM(CASE WHEN status = 4 THEN 1 ELSE 0 END) as in_progress,
        SUM(CASE WHEN status = 5 THEN 1 ELSE 0 END) as completed,
        SUM(CASE WHEN status = 7 THEN 1 ELSE 0 END) as cancelled
      FROM ${this.tableName}
      WHERE ${whereClause}
    `;

    const result = await this.executeQueryOne<any>(sql, params);

    return {
      total: result?.total || 0,
      draft: result?.draft || 0,
      pending: result?.pending || 0,
      responded: result?.responded || 0,
      confirmed: result?.confirmed || 0,
      inProgress: result?.in_progress || 0,
      completed: result?.completed || 0,
      cancelled: result?.cancelled || 0,
    };
  }

  /**
   * 根据企业ID获取需求列表
   */
  async findByEnterpriseId(
    enterpriseId: number,
    pagination: PaginationParams
  ): Promise<PaginatedResult<DemandDatabaseFields>> {
    return await this.findDemandsByConditions(
      { enterprise_id: enterpriseId },
      pagination
    );
  }
}

// 导出单例
export const demandRepository = new DemandRepository();
export default demandRepository;
