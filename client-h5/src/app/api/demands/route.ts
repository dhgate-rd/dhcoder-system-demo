import { NextRequest, NextResponse } from 'next/server';

// 模拟需求数据
const mockDemands = [
  {
    id: 1,
    enterprise_id: 1001,
    enterprise_name: '示例科技有限公司',
    title: '仓库紧急招聘装卸工10名',
    description: '要求身体健康，能吃苦耐劳，有相关经验者优先',
    category: '装卸',
    urgency: 'high',
    is_hot: true,
    work_address: '上海市浦东新区张江高科技园区XX路100号',
    lat: 31.2047,
    lon: 121.5986,
    num_workers: 10,
    salary_amount: 300.0,
    salary_type: 'daily',
    start_date: '2024-08-01',
    end_date: '2024-08-05',
    status: 1, // 已发布
    response_count: 3,
    created_at: '2024-07-25T10:00:00Z',
    updated_at: '2024-07-25T10:00:00Z',
    contact_name: '张经理',
    contact_phone: '13800138001',
  },
  {
    id: 2,
    enterprise_id: 1001,
    enterprise_name: '示例科技有限公司',
    title: '周末需要5名搬运工',
    description: '搬运家具，需要体力好',
    category: '搬运',
    urgency: 'medium',
    is_hot: false,
    work_address: '北京市朝阳区建国路88号',
    lat: 39.9042,
    lon: 116.4074,
    num_workers: 5,
    salary_amount: 350.0,
    salary_type: 'daily',
    start_date: '2024-08-03',
    end_date: '2024-08-04',
    status: 2, // 进行中（有响应）
    response_count: 8,
    created_at: '2024-07-24T14:30:00Z',
    updated_at: '2024-07-24T14:30:00Z',
    contact_name: '李经理',
    contact_phone: '13800138002',
  },
  {
    id: 3,
    enterprise_id: 1001,
    enterprise_name: '示例科技有限公司',
    title: '长期招聘分拣员20名',
    description: '夜班，包吃住，月薪8000-10000',
    category: '分拣',
    urgency: 'low',
    is_hot: true,
    work_address: '广州市白云区物流园区',
    lat: 23.1291,
    lon: 113.2644,
    num_workers: 20,
    salary_amount: 9000.0,
    salary_type: 'monthly',
    start_date: '2024-07-05',
    end_date: '2024-08-05',
    status: 5, // 已完成
    response_count: 15,
    created_at: '2024-06-23T09:15:00Z',
    updated_at: '2024-08-05T18:00:00Z',
    contact_name: '王经理',
    contact_phone: '13800138003',
  },
  {
    id: 4,
    enterprise_id: 1001,
    enterprise_name: '示例科技有限公司',
    title: '工地需要小工15名',
    description: '短期工，当天结算',
    category: '小工',
    urgency: 'high',
    is_hot: false,
    work_address: '深圳市南山区科技园',
    lat: 22.5431,
    lon: 114.0579,
    num_workers: 15,
    salary_amount: 280.0,
    salary_type: 'daily',
    start_date: '2024-08-10',
    end_date: '2024-08-15',
    status: 0, // 草稿
    response_count: 0,
    created_at: '2024-07-26T15:00:00Z',
    updated_at: '2024-07-26T15:00:00Z',
    contact_name: '张经理',
    contact_phone: '13800138001',
  },
];

/**
 * 获取需求列表（工人端 + 企业端）
 * GET /api/demands?page=1&limit=10&category=搬运&status=published
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const category = searchParams.get('category');
    const keyword = searchParams.get('keyword');
    const status = searchParams.get('status'); // 企业端筛选状态

    console.log('需求列表 API 请求参数:', { page, limit, category, keyword, status });

    // 模拟筛选
    let filteredDemands = [...mockDemands];

    if (category) {
      filteredDemands = filteredDemands.filter((d) => d.category === category);
    }

    if (keyword) {
      filteredDemands = filteredDemands.filter(
        (d) =>
          d.title.includes(keyword) ||
          d.description.includes(keyword) ||
          d.enterprise_name.includes(keyword)
      );
    }

    // 企业端状态筛选
    if (status) {
      const statusMap: Record<string, number[]> = {
        draft: [0],
        published: [1],
        in_progress: [2, 3, 4], // 进行中包括：有响应、已确认、进行中
        completed: [5, 6], // 已完成和已支付
        cancelled: [7],
      };
      const statusCodes = statusMap[status];
      if (statusCodes) {
        filteredDemands = filteredDemands.filter((d) => statusCodes.includes(d.status));
      }
      console.log(`状态筛选 ${status}:`, statusCodes, '筛选后数量:', filteredDemands.length);
    }

    // 模拟分页
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedDemands = filteredDemands.slice(startIndex, endIndex);

    // 模拟计算距离（基于模拟的用户位置）
    const demandsWithDistance = paginatedDemands.map((demand) => ({
      ...demand,
      distance: `${(Math.random() * 10).toFixed(1)}km`,
    }));

    console.log('返回需求数据:', {
      total: filteredDemands.length,
      page,
      limit,
      items: demandsWithDistance.length,
    });

    return NextResponse.json({
      code: 0,
      message: 'Success',
      data: {
        items: demandsWithDistance,
        total: filteredDemands.length,
        page,
        limit,
      },
    });
  } catch (error) {
    console.error('需求列表 API 错误:', error);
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
 * 创建需求（企业端）
 * POST /api/demands
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      title,
      description,
      category,
      address,
      worker_count,
      budget,
      work_days,
      required_date,
    } = body;

    // 模拟验证
    if (!title || !description || !category || !address || !worker_count || !budget) {
      return NextResponse.json(
        {
          code: 40001,
          message: '必填字段不能为空',
          data: null,
        },
        { status: 400 }
      );
    }

    // 模拟创建需求
    const newDemand = {
      id: Math.floor(Math.random() * 10000),
      enterprise_id: 1001, // 模拟当前登录企业ID
      title,
      description,
      category,
      address,
      worker_count,
      budget,
      work_days,
      required_date,
      status: 1, // 待响应
      created_at: new Date().toISOString(),
    };

    mockDemands.push(newDemand as any);

    return NextResponse.json(
      {
        code: 0,
        message: '需求发布成功',
        data: {
          demand_id: newDemand.id,
        },
      },
      { status: 201 }
    );
  } catch (error) {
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
