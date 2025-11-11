import { NextRequest, NextResponse } from 'next/server';
import type { Worker } from '@/types';

/**
 * 生成模拟工人数据（与列表接口保持一致）
 */
function generateMockWorkers(): Worker[] {
  const surnames = ['张', '李', '王', '赵', '刘', '陈', '杨', '黄', '周', '吴', '徐', '孙', '马', '朱', '胡', '郭', '何', '林', '罗', '高'];
  const names = ['伟', '芳', '娜', '秀英', '敏', '静', '丽', '强', '磊', '军', '洋', '勇', '艳', '杰', '娟', '涛', '明', '超', '秀兰', '霞'];
  const phonePrefixes = ['139', '138', '137', '136', '135', '134', '159', '158', '157', '150', '151', '152', '188', '187', '182', '183', '184', '178'];
  const idCardPrefixes = ['310101', '110101', '440101', '320101', '330101', '420101', '510101', '500101', '610101', '370101'];
  
  const workers: Worker[] = [];
  
  for (let i = 1; i <= 50; i++) {
    const surname = surnames[Math.floor(Math.random() * surnames.length)];
    const name = names[Math.floor(Math.random() * names.length)];
    const phonePrefix = phonePrefixes[Math.floor(Math.random() * phonePrefixes.length)];
    const idCardPrefix = idCardPrefixes[Math.floor(Math.random() * idCardPrefixes.length)];
    
    // 随机认证状态，权重：已认证60%，认证中20%，未认证15%，认证失败5%
    const authStatusRand = Math.random();
    let authStatus: 0 | 1 | 2 | 3;
    if (authStatusRand < 0.6) authStatus = 2;
    else if (authStatusRand < 0.8) authStatus = 1;
    else if (authStatusRand < 0.95) authStatus = 0;
    else authStatus = 3;
    
    // 已认证的工人才有订单和收入
    const completedOrders = authStatus === 2 ? Math.floor(Math.random() * 50) : 0;
    const avgOrderIncome = 800; // 平均每单800元
    const totalIncome = completedOrders * avgOrderIncome + Math.random() * 200;
    
    // 评分基于完成订单数
    let rating = 5.0;
    if (completedOrders > 0) {
      rating = 4.0 + Math.random() * 1.0;
    }
    
    // 5%的工人账号被冻结
    const status: 1 | 2 = Math.random() < 0.05 ? 2 : 1;
    
    // 注册时间在过去6个月内
    const createdAt = new Date(Date.now() - Math.random() * 180 * 24 * 60 * 60 * 1000);
    const updatedAt = new Date(createdAt.getTime() + Math.random() * (Date.now() - createdAt.getTime()));
    
    workers.push({
      id: 2000 + i,
      name: `${surname}${name}`,
      phone: `${phonePrefix}****${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`,
      idCardNo: `${idCardPrefix}********${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`,
      authStatus,
      rating: parseFloat(rating.toFixed(1)),
      completedOrders,
      totalIncome: parseFloat(totalIncome.toFixed(2)),
      status,
      createdAt: createdAt.toISOString(),
      updatedAt: updatedAt.toISOString(),
    });
  }
  
  return workers;
}

const mockWorkers = generateMockWorkers();

/**
 * 获取工人详情
 * GET /api/workers/[id]
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id);
    
    // 查找工人
    const worker = mockWorkers.find((w) => w.id === id);
    
    if (!worker) {
      return NextResponse.json(
        {
          code: 40400,
          message: '工人不存在',
          data: null,
        },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      code: 0,
      message: 'Success',
      data: worker,
    });
  } catch (error) {
    console.error('获取工人详情失败:', error);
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
 * 更新工人信息
 * PUT /api/workers/[id]
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id);
    const body = await request.json();
    
    // 查找工人
    const workerIndex = mockWorkers.findIndex((w) => w.id === id);
    
    if (workerIndex === -1) {
      return NextResponse.json(
        {
          code: 40400,
          message: '工人不存在',
          data: null,
        },
        { status: 404 }
      );
    }
    
    // 更新工人信息
    mockWorkers[workerIndex] = {
      ...mockWorkers[workerIndex],
      ...body,
      updatedAt: new Date().toISOString(),
    };
    
    return NextResponse.json({
      code: 0,
      message: '更新成功',
      data: mockWorkers[workerIndex],
    });
  } catch (error) {
    console.error('更新工人信息失败:', error);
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
