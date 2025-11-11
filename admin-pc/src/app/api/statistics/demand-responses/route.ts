import { NextRequest, NextResponse } from 'next/server';

/**
 * 获取需求与工人响应统计
 * GET /api/statistics/demand-responses
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const status = searchParams.get('status');

    // 模拟统计数据
    const statistics = {
      // 总体统计
      summary: {
        totalDemands: 1250, // 需求总数
        totalResponses: 3850, // 响应总数
        avgResponsesPerDemand: 3.08, // 平均每个需求的响应数
        responseRate: 92.5, // 响应率（有响应的需求占比）
        confirmationRate: 68.3, // 确认率（确认的响应占比）
        avgResponseTime: 2.3, // 平均响应时间（小时）
      },

      // 响应趋势
      responseTrends: generateResponseTrends(),

      // 响应转化漏斗
      conversionFunnel: [
        { stage: '已发布需求', count: 1250, rate: 100 },
        { stage: '收到响应', count: 1156, rate: 92.5 },
        { stage: '已确认工人', count: 892, rate: 71.4 },
        { stage: '工作完成', count: 735, rate: 58.8 },
        { stage: '已支付', count: 710, rate: 56.8 },
      ],

      // 响应活跃度分析
      responseActivity: {
        highActivity: {
          // 高活跃（5个以上响应）
          count: 320,
          percentage: 25.6,
          avgResponses: 8.2,
        },
        mediumActivity: {
          // 中等活跃（2-4个响应）
          count: 580,
          percentage: 46.4,
          avgResponses: 3.1,
        },
        lowActivity: {
          // 低活跃（1个响应）
          count: 256,
          percentage: 20.5,
        },
        noActivity: {
          // 无响应
          count: 94,
          percentage: 7.5,
        },
      },

      // Top热门需求（按响应数排名）
      topDemands: [
        {
          id: 101,
          title: '上海浦东仓库急招装卸工30名',
          enterpriseName: '顺丰速运有限公司',
          category: '装卸',
          budget: 350,
          responseCount: 45,
          confirmedCount: 28,
          status: 4,
          createdAt: '2024-01-15T08:30:00Z',
        },
        {
          id: 102,
          title: '北京大兴物流园搬运工20名',
          enterpriseName: '京东物流集团',
          category: '搬运',
          budget: 320,
          responseCount: 38,
          confirmedCount: 20,
          status: 5,
          createdAt: '2024-01-14T10:00:00Z',
        },
        {
          id: 103,
          title: '深圳龙华包装工人15名',
          enterpriseName: '菜鸟网络科技有限公司',
          category: '包装',
          budget: 280,
          responseCount: 32,
          confirmedCount: 15,
          status: 6,
          createdAt: '2024-01-13T14:20:00Z',
        },
        {
          id: 104,
          title: '广州白云仓储管理员10名',
          enterpriseName: '德邦物流股份有限公司',
          category: '仓储',
          budget: 300,
          responseCount: 28,
          confirmedCount: 10,
          status: 5,
          createdAt: '2024-01-12T09:15:00Z',
        },
        {
          id: 105,
          title: '杭州滨江装卸工25名',
          enterpriseName: '中通快递股份有限公司',
          category: '装卸',
          budget: 310,
          responseCount: 25,
          confirmedCount: 22,
          status: 4,
          createdAt: '2024-01-11T11:30:00Z',
        },
      ],

      // 工人响应活跃度Top10
      topActiveWorkers: [
        {
          workerId: 1001,
          workerName: '张三',
          responseCount: 28,
          confirmedCount: 18,
          completedCount: 16,
          confirmationRate: 64.3,
          rating: 4.8,
        },
        {
          workerId: 1002,
          workerName: '李四',
          responseCount: 25,
          confirmedCount: 16,
          completedCount: 15,
          confirmationRate: 64.0,
          rating: 4.7,
        },
        {
          workerId: 1003,
          workerName: '王五',
          responseCount: 23,
          confirmedCount: 14,
          completedCount: 13,
          confirmationRate: 60.9,
          rating: 4.6,
        },
        {
          workerId: 1004,
          workerName: '赵六',
          responseCount: 22,
          confirmedCount: 15,
          completedCount: 14,
          confirmationRate: 68.2,
          rating: 4.9,
        },
        {
          workerId: 1005,
          workerName: '钱七',
          responseCount: 21,
          confirmedCount: 13,
          completedCount: 12,
          confirmationRate: 61.9,
          rating: 4.5,
        },
        {
          workerId: 1006,
          workerName: '孙八',
          responseCount: 20,
          confirmedCount: 12,
          completedCount: 11,
          confirmationRate: 60.0,
          rating: 4.6,
        },
        {
          workerId: 1007,
          workerName: '周九',
          responseCount: 19,
          confirmedCount: 11,
          completedCount: 10,
          confirmationRate: 57.9,
          rating: 4.4,
        },
        {
          workerId: 1008,
          workerName: '吴十',
          responseCount: 18,
          confirmedCount: 10,
          completedCount: 9,
          confirmationRate: 55.6,
          rating: 4.3,
        },
        {
          workerId: 1009,
          workerName: '郑十一',
          responseCount: 17,
          confirmedCount: 12,
          completedCount: 11,
          confirmationRate: 70.6,
          rating: 4.8,
        },
        {
          workerId: 1010,
          workerName: '冯十二',
          responseCount: 16,
          confirmedCount: 9,
          completedCount: 8,
          confirmationRate: 56.3,
          rating: 4.2,
        },
      ],

      // 响应时间分布
      responseTimeDistribution: [
        { range: '1小时内', count: 890, percentage: 23.1 },
        { range: '1-3小时', count: 1250, percentage: 32.5 },
        { range: '3-6小时', count: 980, percentage: 25.5 },
        { range: '6-12小时', count: 520, percentage: 13.5 },
        { range: '12-24小时', count: 165, percentage: 4.3 },
        { range: '24小时以上', count: 45, percentage: 1.1 },
      ],

      // 异常情况统计
      abnormalCases: {
        noResponse: 94, // 无响应需求
        lowResponse: 256, // 低响应需求（只有1个响应）
        overResponse: 85, // 过度响应需求（超过20个响应）
        cancelledAfterConfirm: 28, // 确认后取消
        disputeCases: 12, // 纠纷案例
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
    console.error('获取需求响应统计失败:', error);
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
 * 生成响应趋势数据
 */
function generateResponseTrends() {
  const data = [];
  const days = 30;

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const label = `${date.getMonth() + 1}/${date.getDate()}`;

    // 生成随机数据
    const newDemands = Math.floor(40 + Math.random() * 15);
    const responses = Math.floor(newDemands * (2.5 + Math.random() * 1.5));
    const confirmed = Math.floor(responses * (0.65 + Math.random() * 0.1));

    data.push({
      date: label,
      newDemands,
      totalResponses: responses,
      confirmedResponses: confirmed,
      avgResponsesPerDemand: (responses / newDemands).toFixed(2),
    });
  }

  return data;
}
