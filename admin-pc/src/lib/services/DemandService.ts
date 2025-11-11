/**
 * 需求服务层
 * 整合 Mock 数据和数据库数据，统一对外提供接口
 */

import { dataSource } from '../db/dataSource';
import { demandRepository, DemandQueryConditions } from '../repositories/DemandRepository';
import type { DemandDatabaseFields } from '@/types/database';
import type { PaginatedResponse } from '@/types/api';

export interface DemandListParams {
  page?: number;
  limit?: number;
  status?: number;
  category?: string;
  keyword?: string;
  startDate?: string;
  endDate?: string;
}

class DemandService {
  async getDemandList(params: DemandListParams): Promise<PaginatedResponse<any>> {
    return await dataSource.execute(
      () => this.getDemandsFromMock(params),
      () => this.getDemandsFromDatabase(params)
    );
  }

  private getDemandsFromMock(params: DemandListParams): PaginatedResponse<any> {
    // 生成模拟需求数据
    const mockDemands = this.generateMockDemands(100);

    const {
      page = 1,
      limit = 10,
      status,
      category,
      keyword,
      startDate,
      endDate,
    } = params;

    // 过滤数据
    let filteredDemands = [...mockDemands];

    if (keyword) {
      filteredDemands = filteredDemands.filter(
        (item) =>
          item.title.includes(keyword) || item.enterpriseName.includes(keyword)
      );
    }

    if (status !== undefined && status !== null) {
      filteredDemands = filteredDemands.filter((item) => item.status === status);
    }

    if (category) {
      filteredDemands = filteredDemands.filter((item) => item.category === category);
    }

    if (startDate && endDate) {
      filteredDemands = filteredDemands.filter(
        (item) =>
          new Date(item.createdAt) >= new Date(startDate) &&
          new Date(item.createdAt) <= new Date(endDate)
      );
    }

    // 分页
    const total = filteredDemands.length;
    const start = (page - 1) * limit;
    const end = start + limit;
    const items = filteredDemands.slice(start, end);

    return {
      items,
      total,
      page,
      limit,
      hasMore: end < total,
    };
  }

  /**
   * 生成模拟需求数据
   */
  private generateMockDemands(count: number): any[] {
    const categories = ['搬运', '装卸', '包装', '仓储', '清洁', '维修', '其他'];
    const cities = ['上海', '北京', '深圳', '广州', '杭州', '成都', '武汉'];
    const statuses = [1, 2, 3, 4, 5, 6, 7];
    const statusWeights = [0.15, 0.2, 0.15, 0.2, 0.15, 0.1, 0.05];

    const enterprises = [
      '顺丰速运有限公司',
      '京东物流集团',
      '菜鸟网络科技有限公司',
      '德邦物流股份有限公司',
      '中通快递股份有限公司',
    ];

    const demands = [];

    for (let i = 1; i <= count; i++) {
      const category = categories[Math.floor(Math.random() * categories.length)];
      const city = cities[Math.floor(Math.random() * cities.length)];
      const enterprise = enterprises[Math.floor(Math.random() * enterprises.length)];

      // 按权重随机选择状态
      let status = 1;
      const rand = Math.random();
      let cumWeight = 0;
      for (let j = 0; j < statuses.length; j++) {
        cumWeight += statusWeights[j];
        if (rand <= cumWeight) {
          status = statuses[j];
          break;
        }
      }

      const workerCount = Math.floor(Math.random() * 20) + 1;
      const budget = Math.floor(Math.random() * 200) + 200;
      const workDays = Math.floor(Math.random() * 20) + 1;
      const responseCount = status >= 2 ? Math.floor(Math.random() * 30) : 0;

      const createdAt = new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000);
      const requiredDate = new Date(createdAt.getTime() + Math.random() * 15 * 24 * 60 * 60 * 1000);

      demands.push({
        id: i,
        enterpriseId: Math.floor(Math.random() * 100) + 1,
        enterpriseName: enterprise,
        title: `${city}${category}工人${workerCount}名`,
        description: `<p>需要${workerCount}名${category}工人，工作${workDays}天。</p>`,
        category,
        address: `${city}市某某区某某街道123号`,
        lat: 31.23 + Math.random() * 0.1,
        lon: 121.47 + Math.random() * 0.1,
        workerCount,
        budget,
        workDays,
        requiredDate: requiredDate.toISOString(),
        status,
        responseCount,
        createdAt: createdAt.toISOString(),
        updatedAt: createdAt.toISOString(),
      });
    }

    return demands.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  private async getDemandsFromDatabase(params: DemandListParams) {
    const { page = 1, limit = 10, status, category, keyword, startDate, endDate } = params;
    const conditions: DemandQueryConditions = {
      status,
      category,
      keyword,
      start_date: startDate,
      end_date: endDate,
    };
    return await demandRepository.findDemandsByConditions(conditions, { page, limit });
  }

  async getDemandDetail(id: number) {
    return await dataSource.execute(
      () => null,
      () => demandRepository.findDemandDetailById(id)
    );
  }
}

export const demandService = new DemandService();
export default demandService;
