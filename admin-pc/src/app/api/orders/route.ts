import { NextRequest, NextResponse } from 'next/server';
import { orderService } from '@/lib/services/OrderService';
import type { Order } from '@/types/order';
import type { ApiResponse, PaginatedResponse } from '@/types/api';

/**
 * GET /api/orders - 获取订单列表
 * 自动根据环境切换 Mock 数据或数据库数据
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const status = searchParams.get('status');
    const enterprise_name = searchParams.get('enterprise_name');
    const worker_name = searchParams.get('worker_name');
    const start_date = searchParams.get('start_date');
    const end_date = searchParams.get('end_date');

    // 使用服务层获取数据（自动切换数据源）
    const data = await orderService.getOrderList({
      page,
      limit,
      status: status ? parseInt(status) : undefined,
      enterprise_name,
      worker_name,
      start_date,
      end_date,
    });

    const response: ApiResponse<PaginatedResponse<Order>> = {
      code: 0,
      message: 'Success',
      data,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('获取订单列表失败:', error);
    return NextResponse.json(
      {
        code: 500,
        message: '获取订单列表失败',
        data: null,
      },
      { status: 500 }
    );
  }
}
