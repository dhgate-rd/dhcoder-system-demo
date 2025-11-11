/**
 * 企业服务层
 * 整合 Mock 数据和数据库数据，统一对外提供接口
 */

import { dataSource } from '../db/dataSource';
import { enterpriseRepository, EnterpriseQueryConditions } from '../repositories/EnterpriseRepository';
import type { EnterpriseDatabaseFields } from '@/types/database';
import type { PaginatedResponse } from '@/types/api';

/**
 * 企业查询参数
 */
export interface EnterpriseListParams {
  page?: number;
  limit?: number;
  status?: number;
  keyword?: string;
  city?: string;
  industry?: string;
}

/**
 * 企业服务类
 */
class EnterpriseService {
  /**
   * 获取企业列表
   */
  async getEnterpriseList(params: EnterpriseListParams): Promise<PaginatedResponse<any>> {
    const page = params.page || 1;
    const limit = params.limit || 10;

    return await dataSource.execute(
      // Mock 数据源
      () => this.getEnterpriseListFromMock(params),
      // 数据库数据源
      () => this.getEnterpriseListFromDatabase(params)
    );
  }

  /**
   * 从 Mock 数据获取企业列表
   */
  private getEnterpriseListFromMock(params: EnterpriseListParams): PaginatedResponse<any> {
    // 模拟企业数据
    const mockEnterprises = [
      {
        id: 1001,
        name: '示例科技有限公司',
        tax_number: '91310115MA1K3B0B3G',
        address: '上海市浦东新区张江高科技园区',
        contact_person: '张经理',
        contact_phone: '138****8000',
        status: 1,
        demand_count: 35,
        order_count: 28,
        total_payment: 156780.5,
        created_at: '2024-01-15T10:00:00Z',
        updated_at: '2024-07-26T15:30:00Z',
      },
      {
        id: 1002,
        name: '快乐搬家公司',
        tax_number: '91110108MA01K3B0B4H',
        address: '北京市朝阳区建国路88号',
        contact_person: '李经理',
        contact_phone: '139****9001',
        status: 1,
        demand_count: 28,
        order_count: 25,
        total_payment: 98450.0,
        created_at: '2024-02-20T14:20:00Z',
        updated_at: '2024-07-25T11:15:00Z',
      },
      {
        id: 1003,
        name: '物流配送中心',
        tax_number: '91440101MA5UL6D23P',
        address: '广州市白云区物流园区',
        contact_person: '王总',
        contact_phone: '137****7002',
        status: 0,
        demand_count: 0,
        order_count: 0,
        total_payment: 0,
        created_at: '2024-07-26T09:30:00Z',
        updated_at: '2024-07-26T09:30:00Z',
      },
    ];

    const {
      page = 1,
      limit = 10,
      status,
      keyword,
    } = params;

    // 过滤数据
    let filteredEnterprises = [...mockEnterprises];

    if (status !== undefined && status !== null) {
      filteredEnterprises = filteredEnterprises.filter((e) => e.status === status);
    }

    if (keyword) {
      filteredEnterprises = filteredEnterprises.filter(
        (e) =>
          e.name.includes(keyword) ||
          e.tax_number.includes(keyword) ||
          e.contact_person.includes(keyword)
      );
    }

    // 分页
    const total = filteredEnterprises.length;
    const start = (page - 1) * limit;
    const end = start + limit;
    const items = filteredEnterprises.slice(start, end);

    return {
      items,
      total,
      page,
      limit,
      hasMore: end < total,
    };
  }

  /**
   * 从数据库获取企业列表
   */
  private async getEnterpriseListFromDatabase(
    params: EnterpriseListParams
  ): Promise<PaginatedResponse<any>> {
    const {
      page = 1,
      limit = 10,
      status,
      keyword,
      city,
      industry,
    } = params;

    const conditions: EnterpriseQueryConditions = {
      status,
      keyword,
      city,
      industry,
    };

    return await enterpriseRepository.findEnterprisesByConditions(conditions, {
      page,
      limit,
    });
  }

  /**
   * 获取企业详情
   */
  async getEnterpriseDetail(id: number): Promise<EnterpriseDatabaseFields | null> {
    return await dataSource.execute(
      // Mock 数据源
      () => null,
      // 数据库数据源
      () => enterpriseRepository.findById(id)
    );
  }

  /**
   * 创建企业
   */
  async createEnterprise(data: Partial<EnterpriseDatabaseFields>): Promise<{
    success: boolean;
    enterpriseId?: number;
    message?: string;
  }> {
    if (dataSource.isMock()) {
      return {
        success: false,
        message: 'Mock 模式下不支持创建企业',
      };
    }

    try {
      const insertData: EnterpriseDatabaseFields = {
        ...data,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const enterpriseId = await enterpriseRepository.insert(insertData);

      if (!enterpriseId) {
        return {
          success: false,
          message: '创建企业失败',
        };
      }

      return {
        success: true,
        enterpriseId,
        message: '创建企业成功',
      };
    } catch (error: any) {
      console.error('[EnterpriseService] 创建企业失败:', error);
      return {
        success: false,
        message: error.message || '创建企业失败',
      };
    }
  }

  /**
   * 更新企业状态
   */
  async updateEnterpriseStatus(
    id: number,
    status: number,
    rejectReason?: string
  ): Promise<{ success: boolean; message?: string }> {
    if (dataSource.isMock()) {
      return {
        success: false,
        message: 'Mock 模式下不支持更新企业',
      };
    }

    try {
      const success = await enterpriseRepository.updateStatus(id, status, rejectReason);

      return {
        success,
        message: success ? '更新企业状态成功' : '更新企业状态失败',
      };
    } catch (error: any) {
      console.error('[EnterpriseService] 更新企业状态失败:', error);
      return {
        success: false,
        message: error.message || '更新企业状态失败',
      };
    }
  }

  /**
   * 更新企业信息
   */
  async updateEnterprise(
    id: number,
    data: Partial<EnterpriseDatabaseFields>
  ): Promise<{ success: boolean; message?: string }> {
    if (dataSource.isMock()) {
      return {
        success: false,
        message: 'Mock 模式下不支持更新企业',
      };
    }

    try {
      const success = await enterpriseRepository.update(id, data);

      return {
        success,
        message: success ? '更新企业成功' : '更新企业失败',
      };
    } catch (error: any) {
      console.error('[EnterpriseService] 更新企业失败:', error);
      return {
        success: false,
        message: error.message || '更新企业失败',
      };
    }
  }

  /**
   * 删除企业
   */
  async deleteEnterprise(id: number): Promise<{
    success: boolean;
    message?: string;
  }> {
    if (dataSource.isMock()) {
      return {
        success: false,
        message: 'Mock 模式下不支持删除企业',
      };
    }

    try {
      const success = await enterpriseRepository.delete(id);

      return {
        success,
        message: success ? '删除企业成功' : '删除企业失败',
      };
    } catch (error: any) {
      console.error('[EnterpriseService] 删除企业失败:', error);
      return {
        success: false,
        message: error.message || '删除企业失败',
      };
    }
  }
}

// 导出单例
export const enterpriseService = new EnterpriseService();
export default enterpriseService;
