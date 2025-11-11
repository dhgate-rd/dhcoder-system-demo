/**
 * 结算服务层
 * 整合 Mock 数据和数据库数据，统一对外提供接口
 */

import { dataSource } from '../db/dataSource';
import { settlementRepository, SettlementQueryConditions } from '../repositories/SettlementRepository';
import { mockSettlements, mockSettlementStatistics, generateMockSettlementDetail } from '../mock/settlements';
import type { SettlementDatabaseFields } from '@/types/database';
import type { PaginatedResponse } from '@/types/api';
import type { Settlement, SettlementDetail, SettlementStatistics } from '@/types/settlement';

/**
 * 结算查询参数
 */
export interface SettlementListParams {
  page?: number;
  limit?: number;
  status?: number;
  worker_id?: number;
  enterprise_id?: number;
  order_id?: number;
  start_date?: string;
  end_date?: string;
}

/**
 * 结算服务类
 */
class SettlementService {
  /**
   * 获取结算列表
   */
  async getSettlementList(params: SettlementListParams): Promise<PaginatedResponse<any>> {
    const page = params.page || 1;
    const limit = params.limit || 20;

    return await dataSource.execute(
      // Mock 数据源
      () => this.getSettlementsFromMock(params),
      // 数据库数据源
      () => this.getSettlementsFromDatabase(params)
    );
  }

  /**
   * 从 Mock 数据获取结算列表
   */
  private getSettlementsFromMock(params: SettlementListParams): PaginatedResponse<any> {
    const {
      page = 1,
      limit = 20,
      status,
      worker_id,
      order_id,
      start_date,
      end_date,
    } = params;

    // 过滤数据
    let filteredSettlements = [...mockSettlements];

    if (status !== undefined) {
      filteredSettlements = filteredSettlements.filter((s) => s.status === status);
    }

    if (worker_id) {
      filteredSettlements = filteredSettlements.filter((s) => s.worker_id === worker_id);
    }

    if (order_id) {
      filteredSettlements = filteredSettlements.filter((s) => s.order_id === order_id);
    }

    if (start_date) {
      filteredSettlements = filteredSettlements.filter(
        (s) => new Date(s.created_at) >= new Date(start_date)
      );
    }

    if (end_date) {
      filteredSettlements = filteredSettlements.filter(
        (s) => new Date(s.created_at) <= new Date(end_date)
      );
    }

    // 分页
    const total = filteredSettlements.length;
    const start = (page - 1) * limit;
    const end = start + limit;
    const items = filteredSettlements.slice(start, end);

    return {
      items,
      total,
      page,
      limit,
      hasMore: end < total,
    };
  }

  /**
   * 从数据库获取结算列表
   */
  private async getSettlementsFromDatabase(
    params: SettlementListParams
  ): Promise<PaginatedResponse<any>> {
    const {
      page = 1,
      limit = 20,
      status,
      worker_id,
      enterprise_id,
      order_id,
      start_date,
      end_date,
    } = params;

    const conditions: SettlementQueryConditions = {
      status,
      worker_id,
      enterprise_id,
      order_id,
      start_date,
      end_date,
    };

    return await settlementRepository.findSettlementsByConditions(conditions, {
      page,
      limit,
    });
  }

  /**
   * 获取结算详情
   */
  async getSettlementDetail(id: number): Promise<SettlementDetail | Settlement | null> {
    return await dataSource.execute<SettlementDetail | Settlement | null>(
      // Mock 数据源
      () => generateMockSettlementDetail(id),
      // 数据库数据源
      async () => {
        const result = await settlementRepository.findById(id);
        return result as Settlement | null;
      }
    );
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
    return await dataSource.execute<SettlementStatistics>(
      // Mock 数据源
      () => mockSettlementStatistics,
      // 数据库数据源
      () => settlementRepository.getSettlementStatistics(conditions)
    );
  }

  /**
   * 创建结算记录
   */
  async createSettlement(data: Partial<SettlementDatabaseFields>): Promise<{
    success: boolean;
    settlementId?: number;
    message?: string;
  }> {
    if (dataSource.isMock()) {
      return {
        success: false,
        message: 'Mock 模式下不支持创建结算',
      };
    }

    try {
      const settlementNo = this.generateSettlementNo();

      const insertData: SettlementDatabaseFields = {
        ...data,
        settlement_no: settlementNo,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const settlementId = await settlementRepository.insert(insertData);

      if (!settlementId) {
        return {
          success: false,
          message: '创建结算失败',
        };
      }

      return {
        success: true,
        settlementId,
        message: '创建结算成功',
      };
    } catch (error: any) {
      console.error('[SettlementService] 创建结算失败:', error);
      return {
        success: false,
        message: error.message || '创建结算失败',
      };
    }
  }

  /**
   * 批量创建结算
   */
  async batchCreateSettlements(
    settlements: Partial<SettlementDatabaseFields>[]
  ): Promise<{ success: boolean; message?: string }> {
    if (dataSource.isMock()) {
      return {
        success: false,
        message: 'Mock 模式下不支持批量创建结算',
      };
    }

    try {
      const settlementsWithNo = settlements.map((s) => ({
        ...s,
        settlement_no: this.generateSettlementNo(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }));

      const success = await settlementRepository.batchCreate(settlementsWithNo);

      return {
        success,
        message: success ? '批量创建结算成功' : '批量创建结算失败',
      };
    } catch (error: any) {
      console.error('[SettlementService] 批量创建结算失败:', error);
      return {
        success: false,
        message: error.message || '批量创建结算失败',
      };
    }
  }

  /**
   * 更新结算状态
   */
  async updateSettlementStatus(
    id: number,
    status: number
  ): Promise<{ success: boolean; message?: string }> {
    if (dataSource.isMock()) {
      return {
        success: false,
        message: 'Mock 模式下不支持更新结算',
      };
    }

    try {
      const success = await settlementRepository.updateStatus(id, status);

      return {
        success,
        message: success ? '更新结算状态成功' : '更新结算状态失败',
      };
    } catch (error: any) {
      console.error('[SettlementService] 更新结算状态失败:', error);
      return {
        success: false,
        message: error.message || '更新结算状态失败',
      };
    }
  }

  /**
   * 生成结算编号
   */
  private generateSettlementNo(): string {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const random = Math.floor(Math.random() * 100000)
      .toString()
      .padStart(5, '0');

    return `STL${year}${month}${day}${random}`;
  }
}

// 导出单例
export const settlementService = new SettlementService();
export default settlementService;
