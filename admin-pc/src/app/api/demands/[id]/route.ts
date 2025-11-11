import { NextRequest, NextResponse } from 'next/server';

/**
 * 获取需求详情
 * GET /api/demands/[id]
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id);

    // 模拟数据库查询
    const mockDemand = {
      id,
      enterpriseId: 10,
      enterpriseName: '顺丰速运有限公司',
      title: '上海仓库急招装卸工20名',
      description: `
        <h3>工作内容</h3>
        <p>1. 负责货物的装卸、搬运工作</p>
        <p>2. 按要求对货物进行分类、整理</p>
        <p>3. 保持仓库环境整洁</p>
        <h3>任职要求</h3>
        <p>1. 年龄18-50周岁，身体健康</p>
        <p>2. 能吃苦耐劳，服从管理</p>
        <p>3. 有相关工作经验者优先</p>
        <h3>福利待遇</h3>
        <p>1. 工资日结，当天结算</p>
        <p>2. 提供工作餐</p>
        <p>3. 购买意外保险</p>
      `,
      category: '装卸',
      address: '上海市浦东新区张江高科技园区某某路100号',
      lat: 31.2094,
      lon: 121.6011,
      workerCount: 20,
      budget: 350,
      workDays: 10,
      requiredDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
      status: 2, // 有响应
      responseCount: 15,
      confirmedCount: 8,
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      // 额外信息
      contactPerson: '张经理',
      contactPhone: '138****8888',
      remark: '请提前联系确认',
    };

    if (!mockDemand) {
      return NextResponse.json(
        {
          code: 40400,
          message: '需求不存在',
          data: null,
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        code: 0,
        message: 'Success',
        data: mockDemand,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('获取需求详情失败:', error);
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
 * 更新需求状态
 * PUT /api/demands/[id]
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id);
    const body = await request.json();
    const { status, remark } = body;

    // 模拟数据库更新
    console.log(`更新需求 ${id} 状态为 ${status}，备注：${remark}`);

    return NextResponse.json(
      {
        code: 0,
        message: '更新成功',
        data: {
          id,
          status,
          updatedAt: new Date().toISOString(),
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('更新需求失败:', error);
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
