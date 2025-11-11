import { NextResponse } from 'next/server';
import { statisticsService } from '@/lib/services/StatisticsService';
import type { ApiResponse } from '@/types/api';
import type { OrderStatistics } from '@/types/order';

/**
 * GET /api/orders/statistics - 获取订单统计
 * 自动根据环境切换 Mock 数据或数据库数据
 */
export async function GET() {
  try {
    // 使用服务层获取数据（自动切换数据源）
    const orderStats = await statisticsService.getOrderStatistics();

    const response: ApiResponse<OrderStatistics> = {
      code: 0,
      message: 'Success',
      data: orderStats,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('获取订单统计失败:', error);
    return NextResponse.json(
      {
        code: 500,
        message: '获取订单统计失败',
        data: null,
      },
      { status: 500 }
    );
  }
}
