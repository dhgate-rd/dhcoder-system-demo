/**
 * 报表服务层
 * 处理各种报表导出的业务逻辑
 */

import { dataSource } from '../db/dataSource';
import { dbManager } from '../db/mysql';

/**
 * 工人薪酬报表项
 */
export interface WorkerSalaryReportItem {
  worker_id: number;
  worker_name: string;
  id_card_no: string;
  phone: string;
  order_count: number;
  work_days: number;
  gross_salary: number;
  tax_amount: number;
  net_salary: number;
  cumulative_income: number;
  cumulative_tax: number;
  settlement_status: string;
}

/**
 * 工人薪酬报表
 */
export interface WorkerSalaryReport {
  month: string;
  items: WorkerSalaryReportItem[];
  summary: {
    total_workers: number;
    total_orders: number;
    total_work_days: number;
    total_gross_salary: number;
    total_tax: number;
    total_net_salary: number;
  };
  total: number;
}

/**
 * 报表服务类
 */
class ReportService {
  /**
   * 获取工人薪酬统计报表
   */
  async getWorkerSalaryReport(params: {
    month?: string;
    keyword?: string;
  }): Promise<WorkerSalaryReport> {
    return await dataSource.execute(
      // Mock 数据源
      () => this.getWorkerSalaryFromMock(params),
      // 数据库数据源
      () => this.getWorkerSalaryFromDatabase(params)
    );
  }

  /**
   * 从 Mock 数据获取工人薪酬报表
   */
  private getWorkerSalaryFromMock(params: {
    month?: string;
    keyword?: string;
  }): WorkerSalaryReport {
    const mockSalaryData: WorkerSalaryReportItem[] = [
      {
        worker_id: 2001,
        worker_name: '张三',
        id_card_no: '310101********1234',
        phone: '139****9000',
        order_count: 5,
        work_days: 15,
        gross_salary: 4500.0,
        tax_amount: 135.0,
        net_salary: 4365.0,
        cumulative_income: 18750.0,
        cumulative_tax: 562.5,
        settlement_status: '已结算',
      },
      {
        worker_id: 2002,
        worker_name: '李四',
        id_card_no: '110101********5678',
        phone: '138****8001',
        order_count: 4,
        work_days: 12,
        gross_salary: 3600.0,
        tax_amount: 108.0,
        net_salary: 3492.0,
        cumulative_income: 13500.0,
        cumulative_tax: 405.0,
        settlement_status: '已结算',
      },
      {
        worker_id: 2003,
        worker_name: '王五',
        id_card_no: '440101********9012',
        phone: '137****7002',
        order_count: 6,
        work_days: 18,
        gross_salary: 5400.0,
        tax_amount: 162.0,
        net_salary: 5238.0,
        cumulative_income: 24800.0,
        cumulative_tax: 744.0,
        settlement_status: '已结算',
      },
      {
        worker_id: 2004,
        worker_name: '赵六',
        id_card_no: '320101********3456',
        phone: '136****6003',
        order_count: 3,
        work_days: 9,
        gross_salary: 2700.0,
        tax_amount: 81.0,
        net_salary: 2619.0,
        cumulative_income: 2700.0,
        cumulative_tax: 81.0,
        settlement_status: '待结算',
      },
      {
        worker_id: 2005,
        worker_name: '钱七',
        id_card_no: '330101********7890',
        phone: '135****5004',
        order_count: 7,
        work_days: 21,
        gross_salary: 6300.0,
        tax_amount: 189.0,
        net_salary: 6111.0,
        cumulative_income: 28900.0,
        cumulative_tax: 867.0,
        settlement_status: '已结算',
      },
    ];

    // 过滤数据
    let filteredData = [...mockSalaryData];

    if (params.keyword) {
      filteredData = filteredData.filter((item) =>
        item.worker_name.includes(params.keyword!)
      );
    }

    // 计算汇总数据
    const summary = {
      total_workers: filteredData.length,
      total_orders: filteredData.reduce((sum, item) => sum + item.order_count, 0),
      total_work_days: filteredData.reduce((sum, item) => sum + item.work_days, 0),
      total_gross_salary: filteredData.reduce(
        (sum, item) => sum + item.gross_salary,
        0
      ),
      total_tax: filteredData.reduce((sum, item) => sum + item.tax_amount, 0),
      total_net_salary: filteredData.reduce((sum, item) => sum + item.net_salary, 0),
    };

    return {
      month: params.month || new Date().toISOString().slice(0, 7),
      items: filteredData,
      summary,
      total: filteredData.length,
    };
  }

  /**
   * 从数据库获取工人薪酬报表
   */
  private async getWorkerSalaryFromDatabase(params: {
    month?: string;
    keyword?: string;
  }): Promise<WorkerSalaryReport> {
    try {
      const month = params.month || new Date().toISOString().slice(0, 7);
      const [year, monthNum] = month.split('-');

      // 查询工人薪酬统计
      const sql = `
        SELECT 
          w.id as worker_id,
          w.name as worker_name,
          w.id_card_no,
          w.phone,
          COUNT(DISTINCT o.id) as order_count,
          SUM(o.actual_work_days) as work_days,
          SUM(o.order_amount) as gross_salary,
          SUM(COALESCE(t.tax_amount, 0)) as tax_amount,
          SUM(o.order_amount) - SUM(COALESCE(t.tax_amount, 0)) as net_salary,
          SUM(COALESCE(t.taxable_income, 0)) as cumulative_income,
          SUM(COALESCE(t.tax_amount, 0)) as cumulative_tax,
          CASE 
            WHEN COUNT(CASE WHEN o.status = 4 THEN 1 END) = COUNT(*) THEN '已结算'
            ELSE '待结算'
          END as settlement_status
        FROM workers w
        LEFT JOIN orders o ON w.id = o.worker_id
        LEFT JOIN tax_records t ON o.id = t.order_id
        WHERE 
          w.deleted_at IS NULL
          AND YEAR(o.created_at) = ?
          AND MONTH(o.created_at) = ?
          ${params.keyword ? 'AND w.name LIKE ?' : ''}
        GROUP BY w.id, w.name, w.id_card_no, w.phone
        ORDER BY gross_salary DESC
      `;

      const queryParams: any[] = [year, monthNum];
      if (params.keyword) {
        queryParams.push(`%${params.keyword}%`);
      }

      const result = await dbManager.query<WorkerSalaryReportItem>(sql, queryParams);

      const items = result.success && result.data ? result.data : [];

      // 计算汇总数据
      const summary = {
        total_workers: items.length,
        total_orders: items.reduce((sum, item) => sum + item.order_count, 0),
        total_work_days: items.reduce((sum, item) => sum + item.work_days, 0),
        total_gross_salary: items.reduce(
          (sum, item) => sum + item.gross_salary,
          0
        ),
        total_tax: items.reduce((sum, item) => sum + item.tax_amount, 0),
        total_net_salary: items.reduce((sum, item) => sum + item.net_salary, 0),
      };

      return {
        month,
        items,
        summary,
        total: items.length,
      };
    } catch (error: any) {
      console.error('[ReportService] 获取工人薪酬报表失败:', error);
      // 降级到 Mock 数据
      return this.getWorkerSalaryFromMock(params);
    }
  }

  /**
   * 导出工人薪酬报表
   */
  async exportWorkerSalaryReport(params: {
    month?: string;
    keyword?: string;
  }): Promise<{
    success: boolean;
    download_url?: string;
    file_name?: string;
    message?: string;
  }> {
    try {
      const month = params.month || new Date().toISOString().slice(0, 7);

      // Mock 模式下返回模拟下载链接
      if (dataSource.isMock()) {
        return {
          success: true,
          download_url: `https://example.com/exports/salary-${month}.xlsx`,
          file_name: `工人薪酬统计_${month}.xlsx`,
        };
      }

      // TODO: 实现真实的文件导出逻辑
      // 1. 获取报表数据
      const report = await this.getWorkerSalaryReport(params);

      // 2. 生成 Excel 文件
      // 3. 上传到 OSS
      // 4. 返回下载链接

      return {
        success: true,
        download_url: `https://example.com/exports/salary-${month}.xlsx`,
        file_name: `工人薪酬统计_${month}.xlsx`,
      };
    } catch (error: any) {
      console.error('[ReportService] 导出薪酬报表失败:', error);
      return {
        success: false,
        message: error.message || '导出失败',
      };
    }
  }

  /**
   * 获取需求响应统计
   */
  async getDemandResponseStatistics(params?: {
    start_date?: string;
    end_date?: string;
  }): Promise<any> {
    return await dataSource.execute(
      // Mock 数据源
      () => ({
        total_demands: 3542,
        total_responses: 15680,
        avg_responses_per_demand: 4.4,
        response_rate: 0.856,
      }),
      // 数据库数据源
      async () => {
        // TODO: 实现数据库统计查询
        return {
          total_demands: 0,
          total_responses: 0,
          avg_responses_per_demand: 0,
          response_rate: 0,
        };
      }
    );
  }
}

// 导出单例
export const reportService = new ReportService();
export default reportService;
