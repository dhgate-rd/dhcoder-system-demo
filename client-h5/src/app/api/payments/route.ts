import { NextRequest, NextResponse } from 'next/server';

// 模拟支付记录数据
const mockPayments = [
  {
    id: '10001',
    order_id: '1002',
    demand_title: '周末需要5名搬运工',
    user_id: 2001,
    user_type: 2, // 工人
    payment_no: 'PAY202408031830001',
    third_party_no: 'ALI202408031830001',
    flow_type: 4, // 4-结算
    type: 'income',
    amount: 735.0,
    tax: 22.05, // 3%
    actual_amount: 712.95,
    payment_method: 3, // 余额
    status: 'completed',
    paid_at: '2024-08-03T19:00:00Z',
    completed_at: '2024-08-03T19:00:00Z',
    created_at: '2024-08-03T18:35:00Z',
    updated_at: '2024-08-03T19:00:00Z',
  },
  {
    id: '10002',
    order_id: null,
    demand_title: '',
    user_id: 2001,
    user_type: 2,
    payment_no: 'PAY202407280001',
    third_party_no: null,
    flow_type: 5, // 5-提现
    type: 'withdraw',
    amount: 500.0,
    tax: 0,
    actual_amount: 500.0,
    payment_method: 2, // 银行卡
    status: 'pending',
    paid_at: null,
    completed_at: null,
    created_at: '2024-07-28T14:20:00Z',
    updated_at: '2024-07-28T14:20:00Z',
  },
  {
    id: '10003',
    order_id: '1001',
    demand_title: '仓库紧急招聘装卸工10名',
    user_id: 2001,
    user_type: 2,
    payment_no: 'PAY202408011830001',
    third_party_no: 'ALI202408011830001',
    flow_type: 4, // 4-结算
    type: 'income',
    amount: 1500.0,
    tax: 45.0,
    actual_amount: 1455.0,
    payment_method: 3,
    status: 'completed',
    paid_at: '2024-08-01T19:00:00Z',
    completed_at: '2024-08-01T19:00:00Z',
    created_at: '2024-08-01T18:35:00Z',
    updated_at: '2024-08-01T19:00:00Z',
  },
  {
    id: '10004',
    order_id: null,
    demand_title: '',
    user_id: 1001,
    user_type: 1, // 企业
    payment_no: 'PAY202407261000001',
    third_party_no: 'WX202407261000001',
    flow_type: 1, // 充值
    type: 'income',
    amount: 10000.0,
    tax: 0,
    actual_amount: 10000.0,
    payment_method: 1, // 在线支付
    status: 'completed',
    paid_at: '2024-07-26T10:05:00Z',
    completed_at: '2024-07-26T10:05:00Z',
    created_at: '2024-07-26T10:00:00Z',
    updated_at: '2024-07-26T10:05:00Z',
  },
];

/**
 * 获取支付记录列表
 * GET /api/payments?user_type=worker&flow_type=4
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const user_type = searchParams.get('user_type'); // worker | enterprise
    const flow_type = searchParams.get('flow_type'); // 1-充值, 2-支付, 3-退款, 4-结算, 5-提现
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');

    // 模拟筛选
    let filteredPayments = [...mockPayments];

    if (user_type === 'worker') {
      const workerId = 2001; // 模拟当前登录工人ID
      filteredPayments = filteredPayments.filter(
        (p) => p.user_id === workerId && p.user_type === 2
      );
    } else if (user_type === 'enterprise') {
      const enterpriseId = 1001; // 模拟当前登录企业ID
      filteredPayments = filteredPayments.filter(
        (p) => p.user_id === enterpriseId && p.user_type === 1
      );
    }

    if (flow_type) {
      filteredPayments = filteredPayments.filter((p) => p.flow_type === parseInt(flow_type));
    }

    // 模拟分页
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedPayments = filteredPayments.slice(startIndex, endIndex);

    // 转换数据格式以匹配前端期望
    const formattedPayments = paginatedPayments.map(payment => ({
      id: payment.id,
      order_id: payment.order_id,
      demand_title: payment.demand_title || '提现',
      type: payment.type,
      amount: payment.actual_amount,
      status: payment.status,
      created_at: payment.created_at,
      completed_at: payment.completed_at || undefined,
    }));

    return NextResponse.json({
      code: 0,
      message: 'Success',
      data: {
        items: formattedPayments,
        total: filteredPayments.length,
        page,
        limit,
      },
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
 * 创建支付（企业充值/支付订单）
 * POST /api/payments
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { order_id, amount, payment_method, flow_type } = body;

    // 模拟验证
    if (!amount || !payment_method || !flow_type) {
      return NextResponse.json(
        {
          code: 40001,
          message: '必填字段不能为空',
          data: null,
        },
        { status: 400 }
      );
    }

    // 模拟创建支付记录
    const newPayment = {
      id: Math.floor(Math.random() * 100000),
      order_id: order_id || null,
      user_id: 1001, // 模拟当前登录用户ID
      user_type: 1, // 企业
      payment_no: `PAY${Date.now()}`,
      third_party_no: null,
      flow_type,
      amount,
      tax: 0,
      actual_amount: amount,
      payment_method,
      status: 0, // 处理中
      paid_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    // 模拟支付跳转信息
    let payment_url = null;
    if (payment_method === 1) {
      // 在线支付
      payment_url = `https://pay.example.com/pay?no=${newPayment.payment_no}&amount=${amount}`;
    }

    return NextResponse.json(
      {
        code: 0,
        message: '支付创建成功',
        data: {
          payment_id: newPayment.id,
          payment_no: newPayment.payment_no,
          payment_url, // 支付跳转URL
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
