import { NextRequest, NextResponse } from 'next/server';

// 模拟订单详情数据
const mockOrderDetails: Record<string, any> = {
  '1001': {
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
    work_location: {
      lat: 31.2047,
      lon: 121.5986,
    },
    start_date: '2024-08-01',
    end_date: '2024-08-05',
    work_time: '09:00-18:00',
    description: '主要负责仓库货物装卸、货物分类整理、配合叉车司机作业等工作。工作环境良好，团队氛围融洽。',
    requirements: '1. 年龄18-50岁\n2. 身体健康，能吃苦耐劳\n3. 有相关经验者优先\n4. 能够服从工作安排\n5. 具备团队协作精神',
    work_start_time: '2024-08-01T09:00:00Z',
    work_end_time: null,
    actual_work_days: null,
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
  '1002': {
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
    work_location: {
      lat: 39.9042,
      lon: 116.4074,
    },
    start_date: '2024-08-03',
    end_date: '2024-08-04',
    work_time: '08:00-18:00',
    description: '周末搬运家具，工作轻松，当天结算。主要负责家具、家电等物品的搬运工作。',
    requirements: '1. 身体健康，力气较大\n2. 工作认真负责\n3. 有搬运经验者优先\n4. 能够爱护客户物品',
    work_start_time: '2024-08-03T08:00:00Z',
    work_end_time: '2024-08-03T18:00:00Z',
    actual_work_days: 2,
    completion_remark: '工作已完成，客户满意。所有家具已安全搬运到位，没有损坏。',
    completion_attachments: [
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=400',
      'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=400',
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
  '1003': {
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
    work_location: {
      lat: 31.2047,
      lon: 121.5986,
    },
    start_date: '2024-07-10',
    end_date: '2024-07-30',
    work_time: '09:00-18:00',
    description: '主要负责产品组装、质量检查等工作。',
    requirements: '1. 年龄18-50岁\n2. 身体健康，能吃苦耐劳\n3. 有相关经验者优先',
    work_start_time: '2024-07-10T09:00:00Z',
    work_end_time: '2024-07-30T18:00:00Z',
    actual_work_days: 20,
    completion_remark: '工作完成，质量优秀。验收合格。',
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
};

/**
 * 获取订单详情
 * GET /api/orders/[id]
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const order = mockOrderDetails[id];

    if (!order) {
      return NextResponse.json(
        { error: '订单不存在' },
        { status: 404 }
      );
    }

    return NextResponse.json(order);
  } catch (error) {
    return NextResponse.json(
      { error: '加载订单详情失败' },
      { status: 500 }
    );
  }
}

/**
 * 更新订单（工人提交完成情况）
 * PUT /api/orders/[id]
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();
    const { work_end_time, actual_work_days, completion_remark, completion_attachments } =
      body;

    const order = mockOrderDetails[id];

    if (!order) {
      return NextResponse.json(
        { error: '订单不存在' },
        { status: 404 }
      );
    }

    // 模拟验证
    if (!work_end_time || !actual_work_days || !completion_remark) {
      return NextResponse.json(
        { error: '完成时间、工作天数和工作说明不能为空' },
        { status: 400 }
      );
    }

    // 模拟更新订单
    Object.assign(order, {
      work_end_time,
      actual_work_days,
      completion_remark,
      completion_attachments,
      status: 'submitted',
      is_submitted: true,
      can_verify: true,
      updated_at: new Date().toISOString(),
    });

    return NextResponse.json({
      message: '完成情况提交成功，等待企业验收',
      data: order,
    });
  } catch (error) {
    return NextResponse.json(
      { error: '提交失败，请重试' },
      { status: 500 }
    );
  }
}
