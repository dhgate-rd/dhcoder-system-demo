/**
 * 发票 Repository
 * 处理发票相关的数据库操作
 */

import { BaseRepository, PaginationParams, PaginatedResult } from './BaseRepository';
import type { InvoiceDatabaseFields } from '@/types/database';
import type { InvoiceStatistics } from '@/types/invoice';

/**
 * 发票查询条件
 */
export interface InvoiceQueryConditions {
  status?: number;
  enterprise_id?: number;
  type?: number;
  start_date?: string;
  end_date?: string;
}

/**
 * 发票 Repository 类
 */
export class InvoiceRepository extends BaseRepository<InvoiceDatabaseFields> {
  constructor() {
    super('invoices');
  }

  /**
   * 根据条件查询发票列表（带分页）
   */
  async findInvoicesByConditions(
    conditions: InvoiceQueryConditions,
    pagination: PaginationParams
  ): Promise<PaginatedResult<InvoiceDatabaseFields>> {
    const { page, limit } = pagination;
    const offset = (page - 1) * limit;

    // 构建 WHERE 子句
    const whereClauses: string[] = ['i.deleted_at IS NULL'];
    const params: any[] = [];

    if (conditions.status !== undefined) {
      whereClauses.push('i.status = ?');
      params.push(conditions.status);
    }

    if (conditions.enterprise_id) {
      whereClauses.push('i.enterprise_id = ?');
      params.push(conditions.enterprise_id);
    }

    if (conditions.type) {
      whereClauses.push('i.type = ?');
      params.push(conditions.type);
    }

    if (conditions.start_date) {
      whereClauses.push('i.applied_at >= ?');
      params.push(conditions.start_date);
    }

    if (conditions.end_date) {
      whereClauses.push('i.applied_at <= ?');
      params.push(conditions.end_date);
    }

    const whereClause = whereClauses.join(' AND ');

    // 查询总数
    const countSql = `
      SELECT COUNT(*) as total 
      FROM ${this.tableName} i
      WHERE ${whereClause}
    `;
    const countResult = await this.executeQueryOne<{ total: number }>(countSql, params);
    const total = countResult?.total || 0;

    // 查询数据（关联企业信息）
    const dataSql = `
      SELECT 
        i.*,
        e.name as enterprise_name,
        e.contact_phone as enterprise_phone
      FROM ${this.tableName} i
      LEFT JOIN enterprises e ON i.enterprise_id = e.id
      WHERE ${whereClause}
      ORDER BY i.applied_at DESC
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
   * 根据发票号码查询
   */
  async findByInvoiceNo(invoiceNo: string): Promise<InvoiceDatabaseFields | null> {
    const sql = `
      SELECT * FROM ${this.tableName}
      WHERE invoice_no = ?
      LIMIT 1
    `;
    
    return await this.executeQueryOne<InvoiceDatabaseFields>(sql, [invoiceNo]);
  }

  /**
   * 更新发票状态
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
      fields.reviewed_at = new Date().toISOString();
    } else if (status === 2) {
      fields.issued_at = new Date().toISOString();
    } else if (status === 3) {
      fields.voided_at = new Date().toISOString();
    } else if (status === 5 && rejectReason) {
      fields.reject_reason = rejectReason;
      fields.reviewed_at = new Date().toISOString();
    }

    return await this.update(id, fields);
  }

  /**
   * 开具发票
   */
  async issueInvoice(
    id: number,
    invoiceNo: string,
    invoiceCode: string,
    pdfUrl: string
  ): Promise<boolean> {
    const fields = {
      invoice_no: invoiceNo,
      invoice_code: invoiceCode,
      pdf_url: pdfUrl,
      status: 2,
      issued_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    return await this.update(id, fields);
  }

  /**
   * 获取发票统计
   */
  async getInvoiceStatistics(conditions?: {
    enterprise_id?: number;
    start_date?: string;
    end_date?: string;
  }): Promise<InvoiceStatistics> {
    const whereClauses: string[] = [];
    const params: any[] = [];

    if (conditions?.enterprise_id) {
      whereClauses.push('enterprise_id = ?');
      params.push(conditions.enterprise_id);
    }

    if (conditions?.start_date) {
      whereClauses.push('applied_at >= ?');
      params.push(conditions.start_date);
    }

    if (conditions?.end_date) {
      whereClauses.push('applied_at <= ?');
      params.push(conditions.end_date);
    }

    const whereClause = whereClauses.length > 0 
      ? whereClauses.join(' AND ') 
      : '1=1';

    const sql = `
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 0 THEN 1 ELSE 0 END) as pending,
        SUM(CASE WHEN status = 1 THEN 1 ELSE 0 END) as approved,
        SUM(CASE WHEN status = 2 THEN 1 ELSE 0 END) as issued,
        SUM(CASE WHEN status = 5 THEN 1 ELSE 0 END) as rejected,
        SUM(amount) as total_amount
      FROM ${this.tableName}
      WHERE ${whereClause}
    `;

    const result = await this.executeQueryOne<any>(sql, params);

    return {
      total: result?.total || 0,
      pending: result?.pending || 0,
      approved: result?.approved || 0,
      issued: result?.issued || 0,
      rejected: result?.rejected || 0,
      total_amount: parseFloat(result?.total_amount || '0'),
    };
  }

  /**
   * 根据企业ID获取发票列表
   */
  async findByEnterpriseId(
    enterpriseId: number,
    pagination: PaginationParams
  ): Promise<PaginatedResult<InvoiceDatabaseFields>> {
    return await this.findInvoicesByConditions(
      { enterprise_id: enterpriseId },
      pagination
    );
  }

  /**
   * 批量审核发票
   */
  async batchReview(ids: number[], status: number): Promise<boolean> {
    if (ids.length === 0) return true;

    const placeholders = ids.map(() => '?').join(', ');
    const sql = `
      UPDATE ${this.tableName}
      SET 
        status = ?,
        reviewed_at = NOW(),
        updated_at = NOW()
      WHERE id IN (${placeholders})
    `;

    const result = await this.executeQuery(sql, [status, ...ids]);
    return result !== null;
  }
}

// 导出单例
export const invoiceRepository = new InvoiceRepository();
export default invoiceRepository;
