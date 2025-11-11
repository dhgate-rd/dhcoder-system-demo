import { NextRequest, NextResponse } from 'next/server';

/**
 * GET /api/enterprise/reports
 * 企业统计报表接口（Mock 数据）
 */
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const type = searchParams.get('type') || 'monthly';
  const startDate = searchParams.get('start_date');
  const endDate = searchParams.get('end_date');

  console.log('报表请求参数:', { type, startDate, endDate });

  // 根据不同的报表类型返回不同的数据
  const mockData = generateMockData(type);

  // 模拟延迟
  await new Promise((resolve) => setTimeout(resolve, 500));

  return NextResponse.json(mockData);
}

/**
 * 生成 Mock 数据
 */
function generateMockData(type: string) {
  const baseData = {
    demand_stats: {
      total: 25,
      published: 3,
      in_progress: 8,
      completed: 12,
      cancelled: 2,
      completion_rate: 0.48,
    },
    worker_stats: {
      total_workers: 45,
      by_category: {
        '普工': 20,
        '技工': 15,
        '管理': 10,
      },
      by_region: {
        '北京': 15,
        '上海': 18,
        '广州': 12,
      },
      repeat_rate: 0.35,
    },
    expense_stats: {
      total_expense: 156800,
      worker_payments: 125000,
      service_fees: 25000,
      tax_amount: 6800,
      monthly_trend: [] as Array<{ month: string; amount: number }>,
      by_category: {
        '普工': 50000,
        '技工': 45000,
        '管理': 30000,
      },
    },
  };

  // 根据报表类型生成不同的趋势数据
  switch (type) {
    case 'daily':
      // 日报：显示最近7天的数据
      baseData.expense_stats.monthly_trend = [
        { month: '周一', amount: 3500 },
        { month: '周二', amount: 4200 },
        { month: '周三', amount: 3800 },
        { month: '周四', amount: 4500 },
        { month: '周五', amount: 5000 },
        { month: '周六', amount: 2800 },
        { month: '周日', amount: 2200 },
      ];
      baseData.demand_stats.total = 8;
      baseData.demand_stats.published = 1;
      baseData.demand_stats.in_progress = 3;
      baseData.demand_stats.completed = 3;
      baseData.demand_stats.cancelled = 1;
      break;

    case 'weekly':
      // 周报：显示最近4周的数据
      baseData.expense_stats.monthly_trend = [
        { month: '第1周', amount: 18000 },
        { month: '第2周', amount: 22000 },
        { month: '第3周', amount: 25000 },
        { month: '第4周', amount: 28000 },
      ];
      baseData.demand_stats.total = 15;
      baseData.demand_stats.published = 2;
      baseData.demand_stats.in_progress = 5;
      baseData.demand_stats.completed = 7;
      baseData.demand_stats.cancelled = 1;
      break;

    case 'yearly':
      // 年报：显示12个月的数据
      baseData.expense_stats.monthly_trend = [
        { month: '1月', amount: 15000 },
        { month: '2月', amount: 18000 },
        { month: '3月', amount: 22000 },
        { month: '4月', amount: 20000 },
        { month: '5月', amount: 25000 },
        { month: '6月', amount: 28000 },
        { month: '7月', amount: 30000 },
        { month: '8月', amount: 32000 },
        { month: '9月', amount: 28000 },
        { month: '10月', amount: 35000 },
        { month: '11月', amount: 38000 },
        { month: '12月', amount: 40000 },
      ];
      baseData.demand_stats.total = 156;
      baseData.demand_stats.published = 15;
      baseData.demand_stats.in_progress = 45;
      baseData.demand_stats.completed = 85;
      baseData.demand_stats.cancelled = 11;
      baseData.expense_stats.total_expense = 331000;
      baseData.worker_stats.total_workers = 280;
      break;

    case 'monthly':
    default:
      // 月报：显示最近6个月的数据
      baseData.expense_stats.monthly_trend = [
        { month: '1月', amount: 15000 },
        { month: '2月', amount: 18000 },
        { month: '3月', amount: 22000 },
        { month: '4月', amount: 20000 },
        { month: '5月', amount: 25000 },
        { month: '6月', amount: 28000 },
      ];
      break;
  }

  // 计算完成率
  baseData.demand_stats.completion_rate =
    baseData.demand_stats.total > 0
      ? baseData.demand_stats.completed / baseData.demand_stats.total
      : 0;

  return baseData;
}
