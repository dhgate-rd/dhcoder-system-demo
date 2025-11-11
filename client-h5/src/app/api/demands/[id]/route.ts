import { NextRequest, NextResponse } from 'next/server';

// 模拟需求详情数据
const mockDemandDetails: Record<string, any> = {
  '1': {
    id: 1,
    enterprise_id: 1001,
    enterprise_name: '示例科技有限公司',
    enterprise_published_demands: 23,
    contact_name: '张经理',
    contact_phone: '138****8000',
    title: '仓库紧急招聘装卸工10名',
    description: '主要负责仓库货物装卸、货物分类整理、配合叉车司机作业等工作。工作环境良好，团队氛围融洽。',
    requirements: '1. 年龄18-50岁\n2. 身体健康，能吃苦耐劳\n3. 有相关经验者优先\n4. 能够服从工作安排\n5. 具备团队协作精神',
    category: '装卸',
    urgency: 'high',
    is_hot: true,
    work_address: '上海市浦东新区张江高科技园区XX路100号',
    lat: 31.2047,
    lon: 121.5986,
    num_workers: 10,
    salary_amount: 300.0,
    salary_type: 'daily',
    payment_method: 'after',
    start_date: '2024-08-01',
    end_date: '2024-08-05',
    work_time: '09:00-18:00',
    status: 1,
    response_count: 3,
    created_at: '2024-07-25T10:00:00Z',
    updated_at: '2024-07-25T10:00:00Z',
  },
  '2': {
    id: 2,
    enterprise_id: 1002,
    enterprise_name: '快乐搬家公司',
    enterprise_published_demands: 15,
    contact_name: '李经理',
    contact_phone: '139****9000',
    title: '周末需要5名搬运工',
    description: '周末搬运家具，工作轻松，当天结算。主要负责家具、家电等物品的搬运工作。',
    requirements: '1. 身体健康，力气较大\n2. 工作认真负责\n3. 有搬运经验者优先\n4. 能够爱护客户物品',
    category: '搬运',
    urgency: 'medium',
    is_hot: false,
    work_address: '北京市朝阳区建国路88号',
    lat: 39.9042,
    lon: 116.4074,
    num_workers: 5,
    salary_amount: 350.0,
    salary_type: 'daily',
    payment_method: 'after',
    start_date: '2024-08-03',
    end_date: '2024-08-04',
    work_time: '08:00-18:00',
    status: 2,
    response_count: 8,
    created_at: '2024-07-24T14:30:00Z',
    updated_at: '2024-07-24T14:30:00Z',
  },
};

/**
 * 获取需求详情
 * GET /api/demands/[id]
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const demand = mockDemandDetails[id];

    if (!demand) {
      return NextResponse.json(
        {
          code: 40401,
          message: '需求不存在',
          data: null,
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      code: 0,
      message: 'Success',
      data: demand,
    });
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

/**
 * 更新需求
 * PUT /api/demands/[id]
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();

    const demand = mockDemandDetails[id];

    if (!demand) {
      return NextResponse.json(
        {
          code: 40401,
          message: '需求不存在',
          data: null,
        },
        { status: 404 }
      );
    }

    // 模拟更新
    Object.assign(demand, body, {
      updated_at: new Date().toISOString(),
    });

    return NextResponse.json({
      code: 0,
      message: '需求更新成功',
      data: demand,
    });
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

/**
 * 删除需求
 * DELETE /api/demands/[id]
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const demand = mockDemandDetails[id];

    if (!demand) {
      return NextResponse.json(
        {
          code: 40401,
          message: '需求不存在',
          data: null,
        },
        { status: 404 }
      );
    }

    // 模拟删除（软删除）
    demand.deleted_at = new Date().toISOString();

    return NextResponse.json({
      code: 0,
      message: '需求删除成功',
      data: null,
    });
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
