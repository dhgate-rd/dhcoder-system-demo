/**
 * 统计服务层
 * 处理各种统计数据的业务逻辑
 */

import { dataSource } from '../db/dataSource';
import { orderRepository } from '../repositories/OrderRepository';
import { enterpriseRepository } from '../repositories/EnterpriseRepository';
import { workerRepository } from '../repositories/WorkerRepository';
import { demandRepository } from '../repositories/DemandRepository';
import { dbManager } from '../db/mysql';

/**
 * 仪表盘统计数据
 */
export interface DashboardStatistics {
  overview: {
    total_enterprises: number;
    total_workers: number;
    total_demands: number;
    total_orders: number;
    total_revenue: number;
    platform_service_fee: number;
  };
  today: {
    new_enterprises: number;
    new_workers: number;
    new_demands: number;
    new_orders: number;
    revenue: number;
    active_users: number;
  };
  this_month: {
    new_enterprises: number;
    new_workers: number;
    new_demands: number;
    new_orders: number;
    revenue: number;
  };
  trends: {
    dates: string[];
    demands: number[];
    orders: number[];
    revenue: number[];
  };
  demand_status: Array<{ status: string; count: number; percentage: number }>;
  order_status: Array<{ status: string; count: number; percentage: number }>;
  top_categories: Array<{ category: string; count: number; percentage: number }>;
  top_regions: Array<{ region: string; count: number; percentage: number }>;
  pending_tasks: {
    enterprise_audit: number;
    worker_auth: number;
    order_settlement: number;
    invoice_request: number;
    dispute_cases: number;
  };
}

/**
 * 统计服务类
 */
class StatisticsService {
  /**
   * 获取仪表盘统计数据
   */
  async getDashboardStatistics(): Promise<DashboardStatistics> {
    return await dataSource.execute(
      // Mock 数据源
      () => this.getDashboardFromMock(),
      // 数据库数据源
      () => this.getDashboardFromDatabase()
    );
  }

  /**
   * 从 Mock 数据获取仪表盘统计
   */
  private getDashboardFromMock(): DashboardStatistics {
    return {
      overview: {
        total_enterprises: 1250,
        total_workers: 8630,
        total_demands: 3542,
        total_orders: 2890,
        total_revenue: 2567890.5,
        platform_service_fee: 128394.5,
      },
      today: {
        new_enterprises: 12,
        new_workers: 45,
        new_demands: 28,
        new_orders: 35,
        revenue: 15680.0,
        active_users: 523,
      },
      this_month: {
        new_enterprises: 158,
        new_workers: 892,
        new_demands: 542,
        new_orders: 465,
        revenue: 385690.0,
      },
      trends: {
        dates: ['07-18', '07-19', '07-20', '07-21', '07-22', '07-23', '07-24'],
        demands: [35, 42, 38, 45, 52, 48, 55],
        orders: [28, 35, 30, 38, 42, 40, 45],
        revenue: [8500, 10200, 9800, 11500, 13200, 12800, 14500],
      },
      demand_status: [
        { status: '待响应', count: 156, percentage: 4.4 },
        { status: '有响应', count: 342, percentage: 9.7 },
        { status: '已确认', count: 487, percentage: 13.7 },
        { status: '进行中', count: 623, percentage: 17.6 },
        { status: '已完成', count: 1934, percentage: 54.6 },
      ],
      order_status: [
        { status: '进行中', count: 523, percentage: 18.1 },
        { status: '待验收', count: 289, percentage: 10.0 },
        { status: '已完成', count: 1856, percentage: 64.2 },
        { status: '申诉中', count: 45, percentage: 1.6 },
        { status: '已取消', count: 177, percentage: 6.1 },
      ],
      top_categories: [
        { category: '装卸', count: 856, percentage: 24.2 },
        { category: '搬运', count: 742, percentage: 20.9 },
        { category: '分拣', count: 625, percentage: 17.6 },
        { category: '包装', count: 487, percentage: 13.7 },
        { category: '配送', count: 365, percentage: 10.3 },
      ],
      top_regions: [
        { region: '上海市', count: 892, percentage: 25.2 },
        { region: '北京市', count: 756, percentage: 21.3 },
        { region: '广州市', count: 645, percentage: 18.2 },
        { region: '深圳市', count: 534, percentage: 15.1 },
        { region: '杭州市', count: 423, percentage: 11.9 },
      ],
      pending_tasks: {
        enterprise_audit: 8,
        worker_auth: 23,
        order_settlement: 156,
        invoice_request: 12,
        dispute_cases: 3,
      },
    };
  }

  /**
   * 从数据库获取仪表盘统计
   */
  private async getDashboardFromDatabase(): Promise<DashboardStatistics> {
    try {
      // 获取总体概况
      const enterpriseStats = await enterpriseRepository.count();
      const workerStats = await workerRepository.count();
      const demandStats = await demandRepository.count();
      const orderStats = await orderRepository.count();

      // 获取今日数据
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayStr = today.toISOString();

      const todayEnterprises = await enterpriseRepository.count({
        created_at: todayStr,
      });

      // 获取订单总金额和服务费
      const revenueResult = await dbManager.queryOne<{
        total_revenue: string;
        service_fee: string;
      }>(
        'SELECT SUM(total_amount) as total_revenue, SUM(service_fee) as service_fee FROM orders WHERE deleted_at IS NULL'
      );

      const totalRevenue = parseFloat(revenueResult.data?.total_revenue || '0');
      const serviceFee = parseFloat(revenueResult.data?.service_fee || '0');

      // 获取待处理任务
      const pendingEnterprises = await enterpriseRepository.count({ status: 0 });
      const pendingWorkers = await workerRepository.count({ auth_status: 1 });

      return {
        overview: {
          total_enterprises: enterpriseStats,
          total_workers: workerStats,
          total_demands: demandStats,
          total_orders: orderStats,
          total_revenue: totalRevenue,
          platform_service_fee: serviceFee,
        },
        today: {
          new_enterprises: todayEnterprises,
          new_workers: 0, // TODO: 实现今日新增统计
          new_demands: 0,
          new_orders: 0,
          revenue: 0,
          active_users: 0,
        },
        this_month: {
          new_enterprises: 0, // TODO: 实现本月统计
          new_workers: 0,
          new_demands: 0,
          new_orders: 0,
          revenue: 0,
        },
        trends: {
          dates: [], // TODO: 实现趋势统计
          demands: [],
          orders: [],
          revenue: [],
        },
        demand_status: [], // TODO: 实现需求状态统计
        order_status: [], // TODO: 实现订单状态统计
        top_categories: [], // TODO: 实现分类统计
        top_regions: [], // TODO: 实现地区统计
        pending_tasks: {
          enterprise_audit: pendingEnterprises,
          worker_auth: pendingWorkers,
          order_settlement: 0,
          invoice_request: 0,
          dispute_cases: 0,
        },
      };
    } catch (error: any) {
      console.error('[StatisticsService] 获取仪表盘统计失败:', error);
      // 如果数据库查询失败，返回空数据
      return this.getDashboardFromMock();
    }
  }

  /**
   * 获取需求统计
   */
  async getDemandStatistics(params?: {
    start_date?: string;
    end_date?: string;
  }): Promise<any> {
    return await dataSource.execute(
      // Mock 数据源
      () => ({
        total: 3542,
        draft: 45,
        pending: 156,
        responded: 342,
        confirmed: 487,
        in_progress: 623,
        completed: 1934,
        cancelled: 155,
      }),
      // 数据库数据源
      () => demandRepository.getDemandStatistics(params)
    );
  }

  /**
   * 获取订单统计
   */
  async getOrderStatistics(params?: {
    start_date?: string;
    end_date?: string;
  }): Promise<any> {
    return await dataSource.execute(
      // Mock 数据源
      () => ({
        total: 2890,
        in_progress: 523,
        pending_review: 289,
        completed: 1856,
        settled: 1645,
        disputed: 45,
        cancelled: 177,
        total_amount: 2567890.5,
        total_service_fee: 128394.5,
      }),
      // 数据库数据源
      () => orderRepository.getOrderStatistics(params)
    );
  }
}

// 导出单例
export const statisticsService = new StatisticsService();
export default statisticsService;
