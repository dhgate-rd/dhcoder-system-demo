import { NextRequest, NextResponse } from 'next/server';
import { statisticsService } from '@/lib/services/StatisticsService';

/**
 * 获取仪表盘统计数据
 * GET /api/statistics/dashboard
 */
export async function GET(request: NextRequest) {
  try {
    // 使用服务层获取数据（自动切换数据源）
    const dashboardData = await statisticsService.getDashboardStatistics();

    return NextResponse.json({
      code: 0,
      message: 'Success',
      data: dashboardData,
    });
  } catch (error) {
    console.error('获取仪表盘统计失败:', error);
    return NextResponse.json(
      {
        code: 50000,
        message: '服务器错误',
        data: null,
      },
      { status: 500 }
    );
  }
}

// 保留以下代码以便参考，实际已不再使用
/*
function getMockDashboardData() {
  return {
    // Mock 数据已移动到 StatisticsService

  };
}
*/
