import { NextRequest, NextResponse } from 'next/server';

/**
 * 交易类型
 */
type TransactionType = 'recharge' | 'payment' | 'refund' | 'freeze' | 'unfreeze';

/**
 * 交易记录接口
 */
interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  balance_after: number;
  related_order_id?: string;
  description: string;
  created_at: string;
}

/**
 * 生成 Mock 交易记录
 */
function generateMockTransactions(): Transaction[] {
  const now = new Date();
  
  return [
    {
      id: 'tx_001',
      type: 'recharge',
      amount: 50000.00,
      balance_after: 85600.50,
      description: '账户充值',
      created_at: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'tx_002',
      type: 'freeze',
      amount: 8500.00,
      balance_after: 77100.50,
      related_order_id: 'order_12345',
      description: '订单冻结 - 普工招聘需求',
      created_at: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'tx_003',
      type: 'payment',
      amount: 8500.00,
      balance_after: 68600.50,
      related_order_id: 'order_12345',
      description: '订单支付 - 普工招聘需求',
      created_at: new Date(now.getTime() - 20 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'tx_004',
      type: 'freeze',
      amount: 4000.00,
      balance_after: 64600.50,
      related_order_id: 'order_12346',
      description: '订单冻结 - 技工招聘需求',
      created_at: new Date(now.getTime() - 18 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'tx_005',
      type: 'recharge',
      amount: 20000.00,
      balance_after: 84600.50,
      description: '账户充值',
      created_at: new Date(now.getTime() - 15 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'tx_006',
      type: 'unfreeze',
      amount: 4000.00,
      balance_after: 88600.50,
      related_order_id: 'order_12346',
      description: '订单取消 - 技工招聘需求',
      created_at: new Date(now.getTime() - 12 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'tx_007',
      type: 'payment',
      amount: 6500.00,
      balance_after: 82100.50,
      related_order_id: 'order_12347',
      description: '订单支付 - 仓库管理员',
      created_at: new Date(now.getTime() - 10 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'tx_008',
      type: 'freeze',
      amount: 5500.00,
      balance_after: 76600.50,
      related_order_id: 'order_12348',
      description: '订单冻结 - 搬运工招聘',
      created_at: new Date(now.getTime() - 8 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'tx_009',
      type: 'refund',
      amount: 2000.00,
      balance_after: 78600.50,
      related_order_id: 'order_12340',
      description: '订单退款 - 工人违约赔偿',
      created_at: new Date(now.getTime() - 6 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'tx_010',
      type: 'payment',
      amount: 7500.00,
      balance_after: 71100.50,
      related_order_id: 'order_12349',
      description: '订单支付 - 电工招聘',
      created_at: new Date(now.getTime() - 4 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'tx_011',
      type: 'recharge',
      amount: 30000.00,
      balance_after: 101100.50,
      description: '账户充值',
      created_at: new Date(now.getTime() - 3 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'tx_012',
      type: 'freeze',
      amount: 9000.00,
      balance_after: 92100.50,
      related_order_id: 'order_12350',
      description: '订单冻结 - 厨师招聘',
      created_at: new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'tx_013',
      type: 'payment',
      amount: 6500.00,
      balance_after: 85600.50,
      related_order_id: 'order_12351',
      description: '订单支付 - 保安招聘',
      created_at: new Date(now.getTime() - 1 * 60 * 60 * 1000).toISOString(),
    },
  ];
}

/**
 * GET /api/accounts/transactions
 * 获取交易记录列表（Mock 数据）
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('page_size') || '20');

    // 模拟延迟
    await new Promise((resolve) => setTimeout(resolve, 400));

    const allTransactions = generateMockTransactions();

    // 简单分页
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    const transactions = allTransactions.slice(start, end);

    // 格式化日期
    const formattedTransactions = transactions.map((tx) => ({
      ...tx,
      created_at: new Date(tx.created_at).toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }),
    }));

    return NextResponse.json(formattedTransactions);
  } catch (error) {
    console.error('获取交易记录失败:', error);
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
