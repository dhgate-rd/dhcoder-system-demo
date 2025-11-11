import { NextRequest, NextResponse } from 'next/server';

// 模拟订单数据
const mockOrders = [
  {
    id: '1001',
    demand_id: '1',
    demand_title: '仓库紧急招聘装卸工10名',
    worker_id: 2001,
    worker_name: '张三',
    worker_phone: '139****9000',
    enterprise_id: 1001,
    enterprise_name: '示例科技有限公司',
    enterprise_contact: '张经理',
    enterprise_phone: '138****8000',
    salary_amount: 300.0,
    salary_type: 'daily',
    payment_method: 'after',
    order_amount: 1500.0,
    service_fee: 75.0,
    total_amount: 1575.0,
    status: 'in_progress',
    work_address: '上海市浦东新区张江高科技园区XX路100号',
    start_date: '2024-08-01',
    end_date: '2024-08-05',
    work_time: '09:00-18:00',
    description: '主要负责仓库货物装卸、货物分类整理、配合叉车司机作业等工作。',
    requirements: '1. 年龄18-50岁\n2. 身体健康，能吃苦耐劳\n3. 有相关经验者优先',
    work_start_time: '2024-08-01T09:00:00Z',
    work_end_time: null,
    completion_remark: null,
    completion_attachments: null,
    created_at: '2024-07-26T10:00:00Z',
    confirmed_at: '2024-07-26T11:00:00Z',
    started_at: '2024-08-01T09:00:00Z',
    completed_at: null,
    updated_at: '2024-08-01T09:00:00Z',
    is_submitted: false,
    can_verify: false,
    can_submit: true,
    can_cancel: false,
  },
  {
    id: '1002',
    demand_id: '2',
    demand_title: '周末需要5名搬运工',
    worker_id: 2002,
    worker_name: '李四',
    worker_phone: '138****8001',
    enterprise_id: 1001,
    enterprise_name: '示例科技有限公司',
    enterprise_contact: '张经理',
    enterprise_phone: '138****8000',
    salary_amount: 350.0,
    salary_type: 'daily',
    payment_method: 'after',
    order_amount: 700.0,
    service_fee: 35.0,
    total_amount: 735.0,
    status: 'submitted',
    work_address: '北京市朝阳区建国路88号',
    start_date: '2024-08-03',
    end_date: '2024-08-04',
    work_time: '08:00-18:00',
    description: '周末搬运家具，工作轻松，当天结算。',
    requirements: '1. 身体健康，力气较大\n2. 工作认真负责\n3. 有搬运经验者优先',
    work_start_time: '2024-08-03T08:00:00Z',
    work_end_time: '2024-08-03T18:00:00Z',
    completion_remark: '工作已完成，客户满意',
    completion_attachments: [
      'https://example.com/images/completion1.jpg',
      'https://example.com/images/completion2.jpg',
    ],
    created_at: '2024-07-24T16:00:00Z',
    confirmed_at: '2024-07-24T17:00:00Z',
    started_at: '2024-08-03T08:00:00Z',
    completed_at: null,
    updated_at: '2024-08-03T18:30:00Z',
    is_submitted: true,
    can_verify: true,
    can_submit: false,
    can_cancel: false,
  },
  {
    id: '1003',
    demand_id: '3',
    demand_title: '工厂流水线工人',
    worker_id: 2003,
    worker_name: '王五',
    worker_phone: '137****7002',
    enterprise_id: 1001,
    enterprise_name: '示例科技有限公司',
    enterprise_contact: '张经理',
    enterprise_phone: '138****8000',
    salary_amount: 280.0,
    salary_type: 'daily',
    payment_method: 'after',
    order_amount: 5600.0,
    service_fee: 280.0,
    total_amount: 5880.0,
    status: 'completed',
    work_address: '上海市浦东新区张江高科技园区XX路100号',
    start_date: '2024-07-10',
    end_date: '2024-07-30',
    work_time: '09:00-18:00',
    description: '主要负责产品组装、质量检查等工作。',
    requirements: '1. 年龄18-50岁\n2. 身体健康，能吃苦耐劳\n3. 有相关经验者优先',
    work_start_time: '2024-07-10T09:00:00Z',
    work_end_time: '2024-07-30T18:00:00Z',
    completion_remark: '工作完成，质量优秀',
    completion_attachments: [],
    created_at: '2024-07-08T10:00:00Z',
    confirmed_at: '2024-07-08T11:00:00Z',
    started_at: '2024-07-10T09:00:00Z',
    completed_at: '2024-07-30T18:30:00Z',
    updated_at: '2024-07-30T18:30:00Z',
    is_submitted: true,
    can_verify: false,
    can_submit: false,
    can_cancel: false,
  },
];

/**
 * 获取订单列表
 * GET /api/orders?status=all&page=1&page_size=20
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get('status') || 'all'; // all | in_progress | submitted | completed
    const page = parseInt(searchParams.get('page') || '1');
    const page_size = parseInt(searchParams.get('page_size') || '20');

    // 模拟筛选
    let filteredOrders = [...mockOrders];

    // 根据状态筛选
    if (status !== 'all') {
      filteredOrders = filteredOrders.filter((o) => o.status === status);
    }

    // 模拟获取当前企业ID（实际应该从session或token中获取）
    const enterpriseId = 1001;
    filteredOrders = filteredOrders.filter((o) => o.enterprise_id === enterpriseId);

    // 按创建时间倒序排序
    filteredOrders.sort((a, b) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

    // 模拟分页
    const startIndex = (page - 1) * page_size;
    const endIndex = startIndex + page_size;
    const paginatedOrders = filteredOrders.slice(startIndex, endIndex);

    // 格式化返回数据，匹配前端接口定义
    const formattedOrders = paginatedOrders.map(order => ({
      id: order.id,
      demand_id: order.demand_id,
      demand_title: order.demand_title,
      worker_name: order.worker_name,
      worker_phone: order.worker_phone,
      status: order.status,
      salary_amount: order.salary_amount,
      salary_type: order.salary_type,
      work_address: order.work_address,
      start_date: order.start_date,
      end_date: order.end_date,
      created_at: order.created_at,
      is_submitted: order.is_submitted,
      can_verify: order.can_verify,
    }));

    return NextResponse.json(formattedOrders);
  } catch (error) {
    console.error('Orders API Error:', error);
    return NextResponse.json(
      { error: '加载订单失败' },
      { status: 500 }
    );
  }
}

/**
 * 创建订单（企业确认工人后）
 * POST /api/orders
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { demand_id, worker_id, order_amount } = body;

    // 模拟验证
    if (!demand_id || !worker_id || !order_amount) {
      return NextResponse.json(
        {
          code: 40001,
          message: '必填字段不能为空',
          data: null,
        },
        { status: 400 }
      );
    }

    // 模拟计算费用
    const service_fee = order_amount * 0.05; // 5%平台服务费
    const total_amount = order_amount + service_fee;

    // 模拟创建订单
    const newOrder = {
      id: Math.floor(Math.random() * 10000),
      demand_id,
      worker_id,
      enterprise_id: 1001, // 模拟当前登录企业ID
      order_amount,
      service_fee,
      total_amount,
      status: 1, // 进行中
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    mockOrders.push(newOrder as any);

    return NextResponse.json(
      {
        code: 0,
        message: '订单创建成功',
        data: {
          order_id: newOrder.id,
          total_amount: newOrder.total_amount,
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
