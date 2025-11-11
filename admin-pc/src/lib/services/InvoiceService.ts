/**
 * 发票服务层
 * 整合 Mock 数据和数据库数据，统一对外提供接口
 */

import { dataSource } from '../db/dataSource';
import { invoiceRepository, InvoiceQueryConditions } from '../repositories/InvoiceRepository';
import { mockInvoices, mockInvoiceStatistics } from '../mock/invoices';
import type { InvoiceDatabaseFields } from '@/types/database';
import type { PaginatedResponse } from '@/types/api';
import type { Invoice, InvoiceStatistics } from '@/types/invoice';

/**
 * 发票查询参数
 */
export interface InvoiceListParams {
  page?: number;
  limit?: number;
  status?: number;
  enterprise_id?: number;
  type?: number;
  start_date?: string;
  end_date?: string;
}

/**
 * 发票服务类
 */
class InvoiceService {
  /**
   * 获取发票列表
   */
  async getInvoiceList(params: InvoiceListParams): Promise<PaginatedResponse<any>> {
    const page = params.page || 1;
    const limit = params.limit || 20;

    return await dataSource.execute(
      // Mock 数据源
      () => this.getInvoicesFromMock(params),
      // 数据库数据源
      () => this.getInvoicesFromDatabase(params)
    );
  }

  /**
   * 从 Mock 数据获取发票列表
   */
  private getInvoicesFromMock(params: InvoiceListParams): PaginatedResponse<any> {
    const {
      page = 1,
      limit = 20,
      status,
      enterprise_id,
      type,
      start_date,
      end_date,
    } = params;

    // 过滤数据
    let filteredInvoices = [...mockInvoices];

    if (status !== undefined) {
      filteredInvoices = filteredInvoices.filter((i) => i.status === status);
    }

    if (enterprise_id) {
      filteredInvoices = filteredInvoices.filter((i) => i.enterprise_id === enterprise_id);
    }

    if (type) {
      filteredInvoices = filteredInvoices.filter((i) => i.type === type);
    }

    if (start_date) {
      filteredInvoices = filteredInvoices.filter(
        (i) => new Date(i.created_at) >= new Date(start_date)
      );
    }

    if (end_date) {
      filteredInvoices = filteredInvoices.filter(
        (i) => new Date(i.created_at) <= new Date(end_date)
      );
    }

    // 分页
    const total = filteredInvoices.length;
    const start = (page - 1) * limit;
    const end = start + limit;
    const items = filteredInvoices.slice(start, end);

    return {
      items,
      total,
      page,
      limit,
      hasMore: end < total,
    };
  }

  /**
   * 从数据库获取发票列表
   */
  private async getInvoicesFromDatabase(
    params: InvoiceListParams
  ): Promise<PaginatedResponse<any>> {
    const {
      page = 1,
      limit = 20,
      status,
      enterprise_id,
      type,
      start_date,
      end_date,
    } = params;

    const conditions: InvoiceQueryConditions = {
      status,
      enterprise_id,
      type,
      start_date,
      end_date,
    };

    return await invoiceRepository.findInvoicesByConditions(conditions, {
      page,
      limit,
    });
  }

  /**
   * 获取发票详情
   */
  async getInvoiceDetail(id: number): Promise<Invoice | null> {
    return await dataSource.execute<Invoice | null>(
      // Mock 数据源
      () => {
        const invoice = mockInvoices.find((i) => i.id === id);
        return invoice || null;
      },
      // 数据库数据源
      async () => {
        const result = await invoiceRepository.findById(id);
        return result as Invoice | null;
      }
    );
  }

  /**
   * 获取发票统计
   */
  async getInvoiceStatistics(conditions?: {
    enterprise_id?: number;
    start_date?: string;
    end_date?: string;
  }): Promise<InvoiceStatistics> {
    return await dataSource.execute<InvoiceStatistics>(
      // Mock 数据源
      () => mockInvoiceStatistics,
      // 数据库数据源
      () => invoiceRepository.getInvoiceStatistics(conditions)
    );
  }

  /**
   * 创建发票申请
   */
  async createInvoice(data: Partial<InvoiceDatabaseFields>): Promise<{
    success: boolean;
    invoiceId?: number;
    message?: string;
  }> {
    if (dataSource.isMock()) {
      return {
        success: false,
        message: 'Mock 模式下不支持创建发票',
      };
    }

    try {
      const insertData: InvoiceDatabaseFields = {
        ...data,
        applied_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const invoiceId = await invoiceRepository.insert(insertData);

      if (!invoiceId) {
        return {
          success: false,
          message: '创建发票申请失败',
        };
      }

      return {
        success: true,
        invoiceId,
        message: '创建发票申请成功',
      };
    } catch (error: any) {
      console.error('[InvoiceService] 创建发票申请失败:', error);
      return {
        success: false,
        message: error.message || '创建发票申请失败',
      };
    }
  }

  /**
   * 审核发票
   */
  async reviewInvoice(
    id: number,
    status: number,
    rejectReason?: string
  ): Promise<{ success: boolean; message?: string }> {
    if (dataSource.isMock()) {
      return {
        success: false,
        message: 'Mock 模式下不支持审核发票',
      };
    }

    try {
      const success = await invoiceRepository.updateStatus(id, status, rejectReason);

      return {
        success,
        message: success ? '审核发票成功' : '审核发票失败',
      };
    } catch (error: any) {
      console.error('[InvoiceService] 审核发票失败:', error);
      return {
        success: false,
        message: error.message || '审核发票失败',
      };
    }
  }

  /**
   * 开具发票
   */
  async issueInvoice(
    id: number,
    invoiceNo: string,
    invoiceCode: string,
    pdfUrl: string
  ): Promise<{ success: boolean; message?: string }> {
    if (dataSource.isMock()) {
      return {
        success: false,
        message: 'Mock 模式下不支持开具发票',
      };
    }

    try {
      const success = await invoiceRepository.issueInvoice(id, invoiceNo, invoiceCode, pdfUrl);

      return {
        success,
        message: success ? '开具发票成功' : '开具发票失败',
      };
    } catch (error: any) {
      console.error('[InvoiceService] 开具发票失败:', error);
      return {
        success: false,
        message: error.message || '开具发票失败',
      };
    }
  }

  /**
   * 作废发票
   */
  async voidInvoice(id: number): Promise<{
    success: boolean;
    message?: string;
  }> {
    if (dataSource.isMock()) {
      return {
        success: false,
        message: 'Mock 模式下不支持作废发票',
      };
    }

    try {
      const success = await invoiceRepository.updateStatus(id, 3);

      return {
        success,
        message: success ? '作废发票成功' : '作废发票失败',
      };
    } catch (error: any) {
      console.error('[InvoiceService] 作废发票失败:', error);
      return {
        success: false,
        message: error.message || '作废发票失败',
      };
    }
  }

  /**
   * 批量审核发票
   */
  async batchReviewInvoices(
    ids: number[],
    status: number
  ): Promise<{ success: boolean; message?: string }> {
    if (dataSource.isMock()) {
      return {
        success: false,
        message: 'Mock 模式下不支持批量审核发票',
      };
    }

    try {
      const success = await invoiceRepository.batchReview(ids, status);

      return {
        success,
        message: success ? '批量审核发票成功' : '批量审核发票失败',
      };
    } catch (error: any) {
      console.error('[InvoiceService] 批量审核发票失败:', error);
      return {
        success: false,
        message: error.message || '批量审核发票失败',
      };
    }
  }
}

// 导出单例
export const invoiceService = new InvoiceService();
export default invoiceService;
