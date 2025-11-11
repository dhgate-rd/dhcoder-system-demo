import { NextRequest, NextResponse } from 'next/server';

/**
 * POST /api/demands/[id]/responses/[responseId]/accept
 * 接受工人响应，创建订单
 */
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string; responseId: string } }
) {
  try {
    const { id: demandId, responseId } = params;

    console.log(`接受响应 ${responseId}，需求 ${demandId}`);

    // 模拟延迟
    await new Promise((resolve) => setTimeout(resolve, 500));

    // 模拟创建订单
    const orderId = `order_${Date.now()}`;

    return NextResponse.json({
      message: '已接受，订单已创建',
      order_id: orderId,
    });
  } catch (error) {
    console.error('接受响应失败:', error);
    return NextResponse.json(
      {
        message: '操作失败',
      },
      { status: 500 }
    );
  }
}
