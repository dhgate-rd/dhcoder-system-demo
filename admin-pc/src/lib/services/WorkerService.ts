/**
 * 工人服务层
 * 整合 Mock 数据和数据库数据，统一对外提供接口
 */

import { dataSource } from '../db/dataSource';
import { workerRepository, WorkerQueryConditions } from '../repositories/WorkerRepository';
import type { WorkerDatabaseFields } from '@/types/database';
import type { PaginatedResponse } from '@/types/api';

export interface WorkerListParams {
  page?: number;
  limit?: number;
  auth_status?: number;
  status?: number;
  keyword?: string;
}

class WorkerService {
  async getWorkerList(params: WorkerListParams): Promise<PaginatedResponse<any>> {
    return await dataSource.execute(
      () => this.getWorkersFromMock(params),
      () => this.getWorkersFromDatabase(params)
    );
  }

  private getWorkersFromMock(params: WorkerListParams): PaginatedResponse<any> {
    // 生成模拟工人数据
    const mockWorkers = this.generateMockWorkers(50);

    const {
      page = 1,
      limit = 10,
      auth_status,
      status,
      keyword,
    } = params;

    // 过滤数据
    let filteredWorkers = [...mockWorkers];

    if (auth_status !== undefined && auth_status !== null) {
      filteredWorkers = filteredWorkers.filter((w) => w.authStatus === auth_status);
    }

    if (status !== undefined && status !== null) {
      filteredWorkers = filteredWorkers.filter((w) => w.status === status);
    }

    if (keyword) {
      filteredWorkers = filteredWorkers.filter(
        (w) => w.name.includes(keyword) || w.phone.includes(keyword)
      );
    }

    // 分页
    const total = filteredWorkers.length;
    const start = (page - 1) * limit;
    const end = start + limit;
    const items = filteredWorkers.slice(start, end);

    return {
      items,
      total,
      page,
      limit,
      hasMore: end < total,
    };
  }

  /**
   * 生成模拟工人数据
   */
  private generateMockWorkers(count: number): any[] {
    const surnames = ['张', '李', '王', '赵', '刘', '陈', '杨', '黄', '周', '吴'];
    const names = ['伟', '芳', '娜', '秀英', '敏', '静', '丽', '强', '磊', '军'];
    const phonePrefixes = ['139', '138', '137', '136', '135', '188', '187', '186'];

    const workers: any[] = [];

    for (let i = 1; i <= count; i++) {
      const surname = surnames[Math.floor(Math.random() * surnames.length)];
      const name = names[Math.floor(Math.random() * names.length)];
      const phonePrefix = phonePrefixes[Math.floor(Math.random() * phonePrefixes.length)];

      const authStatusRand = Math.random();
      let authStatus: 0 | 1 | 2 | 3;
      if (authStatusRand < 0.6) authStatus = 2;
      else if (authStatusRand < 0.8) authStatus = 1;
      else if (authStatusRand < 0.95) authStatus = 0;
      else authStatus = 3;

      const completedOrders = authStatus === 2 ? Math.floor(Math.random() * 50) : 0;
      const totalIncome = completedOrders * 800 + Math.random() * 200;
      const rating = completedOrders > 0 ? 4.0 + Math.random() * 1.0 : 5.0;
      const status: 1 | 2 = Math.random() < 0.05 ? 2 : 1;

      const createdAt = new Date(Date.now() - Math.random() * 180 * 24 * 60 * 60 * 1000);

      workers.push({
        id: 2000 + i,
        name: `${surname}${name}`,
        phone: `${phonePrefix}****${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`,
        idCardNo: `310101********${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`,
        authStatus,
        rating: parseFloat(rating.toFixed(1)),
        completedOrders,
        totalIncome: parseFloat(totalIncome.toFixed(2)),
        status,
        createdAt: createdAt.toISOString(),
        updatedAt: createdAt.toISOString(),
      });
    }

    return workers.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  private async getWorkersFromDatabase(params: WorkerListParams) {
    const { page = 1, limit = 10, auth_status, status, keyword } = params;
    const conditions: WorkerQueryConditions = {
      auth_status,
      status,
      keyword,
    };
    return await workerRepository.findWorkersByConditions(conditions, { page, limit });
  }

  async getWorkerDetail(id: number) {
    return await dataSource.execute(
      () => null,
      () => workerRepository.findWorkerDetailById(id)
    );
  }
}

export const workerService = new WorkerService();
export default workerService;
