import { NextRequest, NextResponse } from 'next/server';

// 模拟账户数据
const mockAccounts: Record<string, any> = {
  'enterprise_1001': {
    id: 1,
    user_id: 1001,
    user_type: 1, // 企业
    balance: 8425.0,
    frozen_balance: 1575.0,
    credit_limit: 50000.0,
    created_at: '2024-07-01T00:00:00Z',
    updated_at: '2024-07-26T10:05:00Z',
  },
  'worker_2001': {
    id: 2,
    user_id: 2001,
    user_type: 2, // 工人
    balance: 712.95,
    frozen_balance: 0,
    credit_limit: 0,
    created_at: '2024-07-01T00:00:00Z',
    updated_at: '2024-08-03T19:00:00Z',
  },
};

// 企业账户概览数据
const mockEnterpriseAccountSummary = {
  balance: 85600.50,           // 账户余额
  frozen_balance: 12500.00,    // 冻结金额
  total_spent: 345200.80,      // 累计支出
  this_month_spent: 45800.00,  // 本月支出
};

/**
 * 获取账户信息
 * GET /api/accounts?user_type=worker - 获取工人账户
 * GET /api/accounts - 获取企业账户概览（默认）
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const user_type = searchParams.get('user_type'); // worker | enterprise

    // 模拟延迟
    await new Promise((resolve) => setTimeout(resolve, 300));

    // 如果没有指定 user_type 或是 enterprise，返回企业账户概览
    if (!user_type || user_type === 'enterprise') {
      return NextResponse.json(mockEnterpriseAccountSummary);
    }

    // 工人账户
    if (user_type === 'worker') {
      const account = mockAccounts['worker_2001'];
      return NextResponse.json({
        code: 0,
        message: 'Success',
        data: account,
      });
    }

    return NextResponse.json(
      {
        code: 40001,
        message: '用户类型参数错误',
        data: null,
      },
      { status: 400 }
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
