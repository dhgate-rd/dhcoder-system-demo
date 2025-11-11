import { NextRequest, NextResponse } from 'next/server';
import { demandService } from '@/lib/services/DemandService';

/**
 * 获取需求列表
 * GET /api/demands
 * 自动根据环境切换 Mock 数据或数据库数据
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const keyword = searchParams.get('keyword') || '';
    const status = searchParams.get('status');
    const category = searchParams.get('category');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    // 使用服务层获取数据（自动切换数据源）
    const data = await demandService.getDemandList({
      page,
      limit,
      keyword: keyword || undefined,
      status: status ? parseInt(status) : undefined,
      category: category || undefined,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
    });

    return NextResponse.json(
      {
        code: 0,
        message: 'Success',
        data,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('获取需求列表失败:', error);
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

function generateMockDemands(count: number) {
  const categories = ['搬运', '装卸', '包装', '仓储', '清洁', '维修', '其他'];
  const cities = ['上海', '北京', '深圳', '广州', '杭州', '成都', '武汉'];
  const statuses = [1, 2, 3, 4, 5, 6, 7];
  const statusWeights = [0.15, 0.2, 0.15, 0.2, 0.15, 0.1, 0.05]; // 各状态的权重

  const enterprises = [
    '顺丰速运有限公司',
    '京东物流集团',
    '菜鸟网络科技有限公司',
    '德邦物流股份有限公司',
    '中通快递股份有限公司',
    '圆通速递有限公司',
    '韵达快递有限公司',
    '申通快递有限公司',
    '百世物流科技有限公司',
    '安能物流有限公司',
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
    const budget = Math.floor(Math.random() * 200) + 200; // 200-400元/天
    const workDays = Math.floor(Math.random() * 20) + 1;
    const responseCount = status >= 2 ? Math.floor(Math.random() * 30) : 0;

    // 生成随机日期（过去30天内）
    const createdAt = new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000);
    const requiredDate = new Date(createdAt.getTime() + Math.random() * 15 * 24 * 60 * 60 * 1000);

    demands.push({
      id: i,
      enterpriseId: Math.floor(Math.random() * 100) + 1,
      enterpriseName: enterprise,
      title: `${city}${category}工人${workerCount}名`,
      description: `<p>需要${workerCount}名${category}工人，工作${workDays}天。</p><p>要求：身体健康，能吃苦耐劳，有相关工作经验者优先。</p>`,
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

  // 按创建时间倒序排列
  return demands.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}
*/
