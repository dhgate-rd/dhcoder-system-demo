import { NextRequest, NextResponse } from 'next/server';
import { generateMockOrderDetail } from '@/lib/mock/orders';
import type { ApiResponse } from '@/types/api';
import type { OrderDetail } from '@/types/order';

/**
 * GET /api/orders/[id] - 获取订单详情
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id);
    const orderDetail = generateMockOrderDetail(id);

    const response: ApiResponse<OrderDetail> = {
      code: 0,
      message: 'Success',
      data: orderDetail,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('获取订单详情失败:', error);
    return NextResponse.json(
      {
        code: 500,
        message: '获取订单详情失败',
        data: null,
      },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/orders/[id]/status - 更新订单状态
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id);
    const body = await request.json();
    const { status } = body;

    console.log(`更新订单 ${id} 状态为 ${status}`);

    const response: ApiResponse<null> = {
      code: 0,
      message: '更新成功',
      data: null,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('更新订单状态失败:', error);
    return NextResponse.json(
      {
        code: 500,
        message: '更新订单状态失败',
        data: null,
      },
      { status: 500 }
    );
  }
}
