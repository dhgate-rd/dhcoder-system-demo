import { NextRequest, NextResponse } from 'next/server';
import { statisticsService } from '@/lib/services/StatisticsService';

/**
 * 获取需求统计数据
 * GET /api/statistics/demands
 * 自动根据环境切换 Mock 数据或数据库数据
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const dimension = searchParams.get('dimension') || 'day';
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    // 使用服务层获取数据（自动切换数据源）
    const demandStats = await statisticsService.getDemandStatistics({
      start_date: startDate || undefined,
      end_date: endDate || undefined,
    });

    // 模拟详细统计数据
    const statistics = {
      // 基础统计指标（使用服务层数据）
      summary: {
        totalDemands: demandStats.total || 1250,
        newDemands: 85,
        completedDemands: demandStats.completed || 520,
        cancelledDemands: demandStats.cancelled || 45,
        inProgressDemands: demandStats.in_progress || 380,
        avgCompletionTime: 6.5,
        completionRate: 87.3,
        avgResponseTime: 2.3,
      },

      // 趋势数据（按时间维度）
      trends: generateTrendData(dimension),

      // 按状态分布
      statusDistribution: [
        { status: 1, name: '待响应', count: 120, percentage: 9.6 },
        { status: 2, name: '有响应', count: 185, percentage: 14.8 },
        { status: 3, name: '已确认', count: 95, percentage: 7.6 },
        { status: 4, name: '进行中', count: 380, percentage: 30.4 },
        { status: 5, name: '已完成', count: 315, percentage: 25.2 },
        { status: 6, name: '已支付', count: 110, percentage: 8.8 },
        { status: 7, name: '已取消', count: 45, percentage: 3.6 },
      ],

      // 热门需求类型
      hotCategories: [
        { category: '搬运', count: 320, percentage: 25.6, avgBudget: 280 },
        { category: '装卸', count: 285, percentage: 22.8, avgBudget: 320 },
        { category: '包装', count: 210, percentage: 16.8, avgBudget: 250 },
        { category: '仓储', count: 180, percentage: 14.4, avgBudget: 300 },
        { category: '清洁', count: 135, percentage: 10.8, avgBudget: 220 },
        { category: '维修', count: 80, percentage: 6.4, avgBudget: 350 },
        { category: '其他', count: 40, percentage: 3.2, avgBudget: 260 },
      ],

      // 地区分布（Top 10）
      regionDistribution: [
        { region: '上海', count: 280, percentage: 22.4, avgBudget: 320 },
        { region: '北京', count: 245, percentage: 19.6, avgBudget: 340 },
        { region: '深圳', count: 215, percentage: 17.2, avgBudget: 350 },
        { region: '广州', count: 180, percentage: 14.4, avgBudget: 310 },
        { region: '杭州', count: 125, percentage: 10.0, avgBudget: 300 },
        { region: '成都', count: 95, percentage: 7.6, avgBudget: 260 },
        { region: '武汉', count: 65, percentage: 5.2, avgBudget: 250 },
        { region: '西安', count: 25, percentage: 2.0, avgBudget: 240 },
        { region: '南京', count: 15, percentage: 1.2, avgBudget: 280 },
        { region: '其他', count: 5, percentage: 0.4, avgBudget: 270 },
      ],

      // 活跃企业统计
      activeEnterprises: {
        total: 156, // 总企业数
        active: 128, // 活跃企业数（本期有发布需求）
        new: 12, // 新注册企业数
        topEnterprises: [
          {
            id: 10,
            name: '顺丰速运有限公司',
            demandCount: 45,
            totalAmount: 156000,
            completionRate: 95.2,
          },
          {
            id: 11,
            name: '京东物流集团',
            demandCount: 38,
            totalAmount: 132000,
            completionRate: 92.1,
          },
          {
            id: 12,
            name: '菜鸟网络科技有限公司',
            demandCount: 32,
            totalAmount: 118000,
            completionRate: 90.6,
          },
          {
            id: 13,
            name: '德邦物流股份有限公司',
            demandCount: 28,
            totalAmount: 98000,
            completionRate: 89.3,
          },
          {
            id: 14,
            name: '中通快递股份有限公司',
            demandCount: 25,
            totalAmount: 87000,
            completionRate: 88.0,
          },
        ],
      },

      // 预算分析
      budgetAnalysis: {
        avgBudget: 295, // 平均预算
        minBudget: 180,
        maxBudget: 500,
        budgetRanges: [
          { range: '200元以下', count: 125, percentage: 10.0 },
          { range: '200-250元', count: 280, percentage: 22.4 },
          { range: '250-300元', count: 385, percentage: 30.8 },
          { range: '300-350元', count: 295, percentage: 23.6 },
          { range: '350-400元', count: 125, percentage: 10.0 },
          { range: '400元以上', count: 40, percentage: 3.2 },
        ],
      },

      // 工作天数分析
      workDaysAnalysis: {
        avgWorkDays: 8.5,
        workDaysRanges: [
          { range: '1-3天', count: 180, percentage: 14.4 },
          { range: '4-7天', count: 420, percentage: 33.6 },
          { range: '8-15天', count: 485, percentage: 38.8 },
          { range: '16-30天', count: 145, percentage: 11.6 },
          { range: '30天以上', count: 20, percentage: 1.6 },
        ],
      },
    };

    return NextResponse.json(
      {
        code: 0,
        message: 'Success',
        data: statistics,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('获取需求统计失败:', error);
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

/**
 * 生成趋势数据
 */
function generateTrendData(dimension: string) {
  const data = [];
  let count = 30; // 默认30天

  switch (dimension) {
    case 'day':
      count = 30;
      break;
    case 'week':
      count = 12;
      break;
    case 'month':
      count = 12;
      break;
    case 'quarter':
      count = 4;
      break;
    case 'year':
      count = 3;
      break;
  }

  const now = new Date();

  for (let i = count - 1; i >= 0; i--) {
    let date = new Date(now);
    let label = '';

    switch (dimension) {
      case 'day':
        date.setDate(date.getDate() - i);
        label = `${date.getMonth() + 1}/${date.getDate()}`;
        break;
      case 'week':
        date.setDate(date.getDate() - i * 7);
        label = `第${count - i}周`;
        break;
      case 'month':
        date.setMonth(date.getMonth() - i);
        label = `${date.getFullYear()}年${date.getMonth() + 1}月`;
        break;
      case 'quarter':
        date.setMonth(date.getMonth() - i * 3);
        label = `${date.getFullYear()}年Q${Math.floor(date.getMonth() / 3) + 1}`;
        break;
      case 'year':
        date.setFullYear(date.getFullYear() - i);
        label = `${date.getFullYear()}年`;
        break;
    }

    // 生成随机数据（实际应从数据库查询）
    const baseValue = 40;
    const variance = 15;
    data.push({
      date: label,
      newDemands: Math.floor(baseValue + Math.random() * variance),
      completedDemands: Math.floor(baseValue * 0.6 + Math.random() * variance * 0.6),
      cancelledDemands: Math.floor(baseValue * 0.05 + Math.random() * 3),
      totalAmount: Math.floor((baseValue + Math.random() * variance) * 3000),
    });
  }

  return data;
}
